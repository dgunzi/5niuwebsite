"""Convert an image to a lean WebP for the website.

Usage:
  python tools/optimize-image.py <input> <output.webp> [max-width] [quality]

Used for product icons (pass 192 for a small square icon) and screenshots
(pass 1280). Keeps transparency, strips metadata, never upscales.
"""
import sys
from pathlib import Path

from PIL import Image


def main() -> None:
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    max_width = int(sys.argv[3]) if len(sys.argv) > 3 else 1280
    quality = int(sys.argv[4]) if len(sys.argv) > 4 else 82

    im = Image.open(src)
    if im.mode not in ("RGB", "RGBA"):
        im = im.convert("RGBA" if "A" in im.mode else "RGB")
    if im.width > max_width:
        height = round(im.height * max_width / im.width)
        im = im.resize((max_width, height), Image.LANCZOS)

    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, "WEBP", quality=quality, method=6)
    print(f"{dst.name}: {im.width}x{im.height} -> {dst.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
