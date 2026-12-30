"""Full-page screenshots at desktop and phone widths, with real device emulation.

Usage:
    python tools/shoot.py <out-dir> [path ...]          e.g. python tools/shoot.py .shots "" dk10000/ videos/ music/

Uses the installed Google Chrome through Playwright (pip install playwright).
Runs with reduced motion so every scroll-reveal block is visible in the capture,
and prints [scrollWidth, viewport] so horizontal overflow is easy to spot.
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

BASE = "http://localhost:4173/"
VIEWPORTS = {
    "desktop": dict(viewport={"width": 1440, "height": 900}),
    "tablet": dict(viewport={"width": 834, "height": 1112}),
    "mobile": dict(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True),
}


def main() -> None:
    out_dir = pathlib.Path(sys.argv[1])
    out_dir.mkdir(parents=True, exist_ok=True)
    paths = sys.argv[2:] or ["", "dk10000/", "videos/", "music/"]

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        for name, opts in VIEWPORTS.items():
            ctx = browser.new_context(reduced_motion="reduce", **opts)
            page = ctx.new_page()
            for path in paths:
                page.goto(BASE + path, wait_until="networkidle")
                # 先滚一遍，让 loading="lazy" 的图片都加载，再整页截图
                page.evaluate(
                    """async () => {
                        for (let y = 0; y < document.body.scrollHeight; y += 500) {
                            window.scrollTo(0, y);
                            await new Promise((r) => setTimeout(r, 60));
                        }
                        window.scrollTo(0, 0);
                    }"""
                )
                page.wait_for_timeout(400)
                slug = path.strip("/").replace("/", "-") or "home"
                out = out_dir / f"{slug}-{name}.png"
                page.screenshot(path=str(out), full_page=True)
                widths = page.evaluate("[document.documentElement.scrollWidth, window.innerWidth]")
                flag = "" if widths[0] <= widths[1] else "  <-- 横向溢出！"
                print(f"{out.name:32} scrollWidth={widths[0]} viewport={widths[1]}{flag}")
            ctx.close()
        browser.close()


if __name__ == "__main__":
    main()
