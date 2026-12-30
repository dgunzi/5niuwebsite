"""Render the default share card (og-default.png, 1200x630) for WeChat / QQ / Twitter previews.

Usage:
  python tools/make-og.py

Same paper-and-vermilion look as the site: seal mark + studio name, the hero line, one sub-line.
PNG (not WebP) on purpose — several crawlers still only accept PNG/JPEG for share images.
"""
import os
import pathlib

from PIL import Image, ImageDraw, ImageFont

HERE = pathlib.Path(__file__).resolve().parent.parent
OUT = HERE / "src" / "assets" / "img" / "og-default.png"
W, H = 1200, 630
PAPER, INK, INK_SOFT, SEAL, RULE = "#f8f4ec", "#2b2521", "#5a5049", "#c6441f", "#c9bda9"
TITLE, SUB = "点一下，就会读。", "DK 英语词典点读应用 · Windows / 安卓 · 完全离线"
STUDIO_ZH, STUDIO_EN = "吾牛工作室", "WUNIU STUDIO"
FONT_CANDIDATES = [
    pathlib.Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft" / "Windows" / "Fonts" / "SourceHanSerifCN-Bold.ttf",
    pathlib.Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts" / "NotoSerifSC-VF.ttf",
    pathlib.Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts" / "simsun.ttc",
]


def find_font() -> pathlib.Path:
    for p in FONT_CANDIDATES:
        if p.is_file():
            return p
    raise SystemExit("没有找到可用的衬线中文字体（Source Han Serif / Noto Serif SC / SimSun）")


def main() -> None:
    font_path = str(find_font())
    im = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(im)
    margin = 96

    # 左上：印章 + 工作室名
    seal = 56
    d.rounded_rectangle((margin, 72, margin + seal, 72 + seal), radius=12, fill=SEAL)
    f_seal = ImageFont.truetype(font_path, 38)
    left, top, right, bottom = d.textbbox((0, 0), "牛", font=f_seal)
    d.text((margin + (seal - (right - left)) / 2 - left, 72 + (seal - (bottom - top)) / 2 - top), "牛", font=f_seal, fill=PAPER)
    f_zh = ImageFont.truetype(font_path, 26)
    d.text((margin + seal + 18, 76), STUDIO_ZH, font=f_zh, fill=INK)
    f_en = ImageFont.truetype(font_path, 18)
    d.text((margin + seal + 18, 110), STUDIO_EN, font=f_en, fill=INK_SOFT)

    # 主标题：一行，放不下就缩
    size = 118
    while size > 60:
        f = ImageFont.truetype(font_path, size)
        if d.textlength(TITLE, font=f) <= W - 2 * margin:
            break
        size -= 4
    d.text((margin, 232), TITLE, font=f, fill=INK)

    # 细线 + 副题
    y = 232 + size + 44
    d.rectangle((margin, y, margin + 72, y + 3), fill=SEAL)
    d.text((margin, y + 28), SUB, font=ImageFont.truetype(font_path, 34), fill=INK_SOFT)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    im.save(OUT, optimize=True)
    print(f"{OUT.name} 已生成（{W}x{H}，{OUT.stat().st_size // 1024} KB）")


if __name__ == "__main__":
    main()
