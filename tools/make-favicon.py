"""Render the 「牛」 seal into apple-touch-icon.png and favicon.ico.

Usage:
  python tools/make-favicon.py

Draws the same mark as src/assets/favicon.svg (a vermilion rounded square with 牛)
using a local serif font, so the PNG / ICO fallbacks are crisp without an SVG renderer.
"""
import os
import pathlib

from PIL import Image, ImageDraw, ImageFont

HERE = pathlib.Path(__file__).resolve().parent.parent
OUT = HERE / "src" / "assets"
PAPER, SEAL = "#f8f4ec", "#c6441f"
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


def render(size: int, font_path: pathlib.Path) -> Image.Image:
    scale = 4  # supersample, then shrink, for clean edges
    s = size * scale
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, s - 1, s - 1), radius=s * 14 // 64, fill=SEAL)
    font = ImageFont.truetype(str(font_path), int(s * 0.66))
    left, top, right, bottom = d.textbbox((0, 0), "牛", font=font)
    w, h = right - left, bottom - top
    d.text(((s - w) / 2 - left, (s - h) / 2 - top), "牛", font=font, fill=PAPER)
    return im.resize((size, size), Image.LANCZOS)


def main() -> None:
    font_path = find_font()
    render(180, font_path).save(OUT / "apple-touch-icon.png", optimize=True)
    render(64, font_path).save(
        OUT / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)]
    )
    print("apple-touch-icon.png (180) 和 favicon.ico (16/32/48) 已生成")


if __name__ == "__main__":
    main()
