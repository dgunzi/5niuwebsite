"""Subset Source Han Serif (思源宋体) to the characters the site's headings use.

Called by build.mjs:
    python tools/subset-fonts.py <out-dir>        (charset arrives on stdin)

Writes wn-serif-500.woff2 and wn-serif-700.woff2 into <out-dir>.
Source fonts are looked up in this order:
  1. %LOCALAPPDATA%\\Microsoft\\Windows\\Fonts\\SourceHanSerifCN-{Medium,Bold}.ttf
  2. C:\\Windows\\Fonts\\NotoSerifSC-VF.ttf (variable font, instanced at 500 / 700)
Override with the WNIU_SERIF_DIR environment variable pointing at a folder that holds
either the static SourceHanSerifCN-*.ttf files or NotoSerifSC-VF.ttf.

Requires: pip install fonttools brotli
"""
import os
import pathlib
import sys

try:
    from fontTools import subset
    from fontTools.ttLib import TTFont
except ImportError:  # pragma: no cover
    sys.exit("fontTools 未安装：pip install fonttools brotli")

WEIGHTS = {"500": "Medium", "700": "Bold"}
# 标题里会出现的 ASCII、数字与中英文标点
BASE = "".join(chr(c) for c in range(0x20, 0x7F)) + "·—…「」『』《》〈〉、，。：；！？（）【】“”‘’–¥→↓↗×／"


def candidates(weight: str) -> list[pathlib.Path]:
    """Static Source Han Serif first, then the Noto Serif SC variable font."""
    name = WEIGHTS[weight]
    local = os.environ.get("LOCALAPPDATA", "")
    custom = os.environ.get("WNIU_SERIF_DIR")
    windir = pathlib.Path(os.environ.get("WINDIR", r"C:\Windows"))
    static = [pathlib.Path(custom) / f"SourceHanSerifCN-{name}.ttf"] if custom else []
    if local:
        static.append(pathlib.Path(local) / "Microsoft" / "Windows" / "Fonts" / f"SourceHanSerifCN-{name}.ttf")
    vfs = [pathlib.Path(custom) / "NotoSerifSC-VF.ttf"] if custom else []
    vfs.append(windir / "Fonts" / "NotoSerifSC-VF.ttf")
    return [p for p in static if p.is_file()] + [p for p in vfs if p.is_file()]


def load(weight: str):
    found = candidates(weight)
    if not found:
        return None
    src = found[0]
    font = TTFont(src)
    if "fvar" in font:  # variable font: pin the weight axis
        from fontTools.varLib import instancer

        font = instancer.instantiateVariableFont(font, {"wght": int(weight)})
    return font


def main() -> None:
    out_dir = pathlib.Path(sys.argv[1])
    out_dir.mkdir(parents=True, exist_ok=True)
    text = "".join(sorted(set(sys.stdin.read()) | set(BASE)))

    for weight in WEIGHTS:
        font = load(weight)
        if font is None:
            print(f"skip {weight}: 没找到 Source Han Serif / Noto Serif SC 字体文件")
            continue
        opts = subset.Options()
        opts.flavor = "woff2"
        opts.layout_features = ["*"]
        opts.name_IDs = ["*"]
        opts.notdef_outline = True
        subsetter = subset.Subsetter(opts)
        subsetter.populate(text=text)
        subsetter.subset(font)
        font.flavor = "woff2"
        dst = out_dir / f"wn-serif-{weight}.woff2"
        font.save(dst)
        print(f"{dst.name}: {dst.stat().st_size // 1024} KB, {len(text)} 个字符")


if __name__ == "__main__":
    main()
