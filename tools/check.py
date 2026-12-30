"""Site checks against the local preview (start `node serve.mjs` first).

Usage:
    python tools/check.py

For every page in dist/ it checks:
  * console errors and failed / 4xx requests
  * internal links and anchors that point at something that exists
  * images that actually decode, duplicate ids
  * clicking a video cover swaps in the Bilibili player
  * clicking an album cover / a track swaps in the NetEase player (album / song)
  * product download buttons point at the netdisk share whose pwd matches the code shown,
    and the "copy code" button really copies it
  * SEO: canonical / og tags match site.url, JSON-LD parses, sitemap entries exist,
    the 404 page is noindex (SEO tags are only generated once site.url is filled in)
  * with JavaScript off, every scroll-reveal block is still visible
  * text contrast of the main text styles against their background (WCAG AA 4.5:1)
"""
import pathlib
import re
import sys
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
BASE = "http://localhost:4173/"
# 搜索引擎验证文件（google….html）不是页面：没有标题/字体，也不该有 canonical，跳过
VERIFICATION_FILES = re.compile(r"^(google[a-z0-9]+|[a-z0-9]+-verification[a-z0-9]*)\.html$", re.I)
PAGES = sorted(p.relative_to(DIST).as_posix() for p in DIST.rglob("*.html") if not VERIFICATION_FILES.match(p.name))
problems: list[str] = []


def rel_target(page: str, href: str) -> pathlib.Path | None:
    """Map an internal href to a file under dist/ (ignoring the fragment)."""
    path = unquote(urlsplit(href).path)
    if not path:
        return None
    target = (DIST / page).parent / path if not path.startswith("/") else DIST / path.lstrip("/")
    if target.is_dir():
        target = target / "index.html"
    return target


def check_links() -> None:
    for page in PAGES:
        html = (DIST / page).read_text(encoding="utf-8")
        ids = re.findall(r'\sid="([^"]+)"', html)
        dupes = {i for i in ids if ids.count(i) > 1}
        if dupes:
            problems.append(f"{page}: 重复的 id {sorted(dupes)}")
        for href in re.findall(r'(?:href|src)="([^"]+)"', html):
            if href.startswith(("http:", "https:", "mailto:", "data:")):
                continue
            target = rel_target(page, href)
            if target is None:  # pure fragment
                frag = href.lstrip("#")
                if frag and frag not in ids:
                    problems.append(f"{page}: 锚点 #{frag} 不存在")
                continue
            if not target.exists():
                problems.append(f"{page}: 链接 {href} 指向不存在的文件")
                continue
            frag = urlsplit(href).fragment
            if frag and target.suffix == ".html" and f'id="{frag}"' not in target.read_text(encoding="utf-8"):
                problems.append(f"{page}: {href} 的锚点在目标页里不存在")


def check_seo() -> None:
    """canonical / OG / JSON-LD / sitemap / robots。site.url 没填时只验证「该空的都空」。"""
    import json

    site = (ROOT / "src" / "data" / "site.js").read_text(encoding="utf-8")
    m = re.search(r"^\s*url:\s*'([^']*)'", site, re.M)
    base = (m.group(1) if m and m.group(1) else "").rstrip("/")

    for page in PAGES:
        html = (DIST / page).read_text(encoding="utf-8")
        canonical = re.search(r'<link rel="canonical" href="([^"]+)"', html)
        og_url = re.search(r'<meta property="og:url" content="([^"]+)"', html)
        noindex = 'noindex' in html
        if base:
            if page == "404.html":
                if not noindex:
                    problems.append("404.html: 没有 noindex，会被搜索引擎收录")
                if canonical:
                    problems.append("404.html: 不应该有 canonical")
                continue
            if not canonical:
                problems.append(f"{page}: site.url 已填但没有 canonical")
            elif canonical.group(1) != og_url and og_url and canonical.group(1) != og_url.group(1):
                problems.append(f"{page}: canonical 与 og:url 不一致")
        else:
            if canonical or og_url:
                problems.append(f"{page}: site.url 没填却输出了 canonical/og:url")
        for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
            try:
                json.loads(block)
            except ValueError as e:
                problems.append(f"{page}: JSON-LD 解析失败（{e}）")

    sitemap = DIST / "sitemap.xml"
    if base:
        if not sitemap.exists() or not (DIST / "robots.txt").exists():
            problems.append("site.url 已填但 dist/ 里没有 sitemap.xml 或 robots.txt")
        else:
            for loc in re.findall(r"<loc>([^<]+)</loc>", sitemap.read_text(encoding="utf-8")):
                if not loc.startswith(base + "/"):
                    problems.append(f"sitemap.xml: {loc} 不在 {base} 下")
                    continue
                target = DIST / loc[len(base) + 1:].lstrip("/")
                if not (target / "index.html").exists() if loc.endswith("/") else not target.exists():
                    problems.append(f"sitemap.xml: {loc} 指向的页面不存在")
    elif sitemap.exists() or (DIST / "robots.txt").exists():
        problems.append("site.url 没填却生成了 sitemap.xml / robots.txt")


def luminance(rgb: tuple[int, int, int]) -> float:
    def ch(c: float) -> float:
        c /= 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4

    r, g, b = (ch(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a: str, b: str) -> float:
    def parse(c: str) -> tuple[int, int, int]:
        m = re.search(r"rgba?\(([^)]+)\)", c)
        if not m:
            return (255, 255, 255)
        r, g, bl = (float(x) for x in m.group(1).split(",")[:3])
        return (round(r), round(g), round(bl))

    la, lb = luminance(parse(a)), luminance(parse(b))
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def run() -> None:
    check_links()
    check_seo()
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        # 产品页要真的验证「复制提取码」，所以给剪贴板权限
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, permissions=["clipboard-read", "clipboard-write"])

        for slug in PAGES:
            url = BASE + slug.replace("index.html", "")
            errors: list[str] = []
            early_players: list[str] = []  # 点击之前就请求的第三方播放器地址（应为空）
            page = ctx.new_page()
            # 只管本站资源：第三方播放器（B 站 / 网易云）在翻页时被中止是正常的
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "localhost" in m.location.get("url", "") else None)
            page.on("requestfailed", lambda r: errors.append(f"请求失败 {r.url}") if r.url.startswith(BASE) else None)
            page.on("response", lambda r: errors.append(f"HTTP {r.status} {r.url}") if r.status >= 400 and r.url.startswith(BASE) else None)
            page.on("request", lambda r: early_players.append(r.url) if ("player.bilibili.com" in r.url or "outchain" in r.url) else None)
            page.goto(url, wait_until="networkidle")
            # 触发懒加载
            page.evaluate(
                "async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } }"
            )
            page.wait_for_timeout(300)
            # 等所有（含懒加载的）图片加载完成
            try:
                page.wait_for_function("() => [...document.images].every(i => i.complete)", timeout=10000)
            except Exception:
                pass
            broken = page.evaluate(
                "[...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src'))"
            )
            for src in broken:
                problems.append(f"{slug}: 图片没有加载 {src}")
            for e in errors:
                problems.append(f"{slug}: {e}")
            for u in early_players:
                problems.append(f"{slug}: 点击之前就请求了第三方播放器 {u}")

            # 字体是否真的用上了
            fonts = page.evaluate("[...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight)")
            if "WNSerif 700" not in fonts:
                problems.append(f"{slug}: 标题字体 WNSerif 700 没有加载（{fonts}）")

            # 关键文字样式的对比度（颜色在浏览器里用 canvas 解析成 sRGB，oklch 也能算）
            samples = page.evaluate(
                """() => {
                  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
                  const cx = cv.getContext('2d', { willReadFrequently: true });
                  const srgb = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return `rgb(${d[0]}, ${d[1]}, ${d[2]})`; };
                  const alpha = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return cx.getImageData(0, 0, 1, 1).data[3]; };
                  const pick = (sel) => [...document.querySelectorAll(sel)].slice(0, 3);
                  const bg = (el) => { let n = el; while (n && n !== document.documentElement) { const c = getComputedStyle(n).backgroundColor; if (c && alpha(c) === 255) return srgb(c); n = n.parentElement; } return srgb(getComputedStyle(document.body).backgroundColor); };
                  const out = [];
                  for (const sel of ['p', '.row-tag', '.row-meta', '.eyebrow', '.btn', '.btn--ghost', '.stat-value', '.stat-label', '.footer-col a', '.footer-statement', '.pkg-req', '.pkg-file-detail', '.sec-note', '.crumbs', '.feature p', '.faq dd', '.get-note dd', '.get-note dt', '.wcard-meta', '.wcard-name', '.video-sub', '.video-meta', '.video-meta a', '.p-latin', '.p-numeral-label', '.catalog-more', '.footer-bottom', '.work-meta', '.work-meta a', '.row-no', '.row-suffix', '.feature-no', '.p-suffix', '.music-intro', '.release-meta', '.release-title', '.album-desc', '.album-desc p', '.player-hint', '.track-no', '.track-title', '.track-len', '.track-link', '.track-tag', '.artist-quote p', '.artist-quote cite', '.album-link', '.music-more p', '.sec-note a', '.pkg-share-label', '.pkg-share-text', '.pkg-code', '.pkg-copy', '.pkg-file-label', '.pkg-file-detail', '.get-note dd a']) {
                    for (const el of pick(sel)) {
                      if (!el.textContent.trim()) continue;
                      const cs = getComputedStyle(el);
                      // 自己有实色背景（按钮）就按它算，透明的（幽灵按钮）往上找
                      const own = alpha(cs.backgroundColor) === 255;
                      out.push({ sel, fg: srgb(cs.color), bg: own ? srgb(cs.backgroundColor) : bg(el) });
                    }
                  }
                  return out;
                }"""
            )
            for s in samples:
                ratio = contrast(s["fg"], s["bg"])
                if ratio < 4.5:
                    problems.append(f"{slug}: 对比度不足 {ratio:.1f}:1  {s['sel']}  {s['fg']} on {s['bg']}")

            # 点封面应换入 B 站播放器；音乐页点封面 / 点曲目应换入网易云播放器
            if page.locator(".video-cover > .facade").count():
                page.locator(".video-cover > .facade").first.scroll_into_view_if_needed()
                page.locator(".video-cover > .facade").first.click()
                page.wait_for_timeout(500)
                src = page.evaluate("document.querySelector('.video-frame')?.src || ''")
                if "player.bilibili.com" not in src:
                    problems.append(f"{slug}: 点击视频封面后没有加载播放器（{src}）")
            if page.locator("[data-player]").count():
                slot = page.locator("[data-player]").first
                page.locator(".sleeve .facade").first.scroll_into_view_if_needed()
                page.locator(".sleeve .facade").first.click()
                page.wait_for_timeout(400)
                src = slot.locator("iframe").get_attribute("src") or ""
                if "music.163.com/outchain" not in src or "auto=0&type=1" not in src:
                    problems.append(f"{slug}: 点封面后没有整张连播（{src}）——专辑播放器必须 auto=0，带 auto=1 列表不渲染")
                page.locator(".track-btn").nth(1).scroll_into_view_if_needed()
                page.locator(".track-btn").nth(1).click()
                page.wait_for_timeout(400)
                src = slot.locator("iframe").get_attribute("src") or ""
                active = page.locator(".track.is-active").count()
                if "auto=1&type=2" not in src or active != 1:
                    problems.append(f"{slug}: 点曲目后没有换单曲播放器（{src}，高亮 {active} 行）")
                allow = slot.locator("iframe").get_attribute("allow") or ""
                if "encrypted-media" not in allow:
                    problems.append(f"{slug}: 播放器 iframe 没有放行 encrypted-media（{allow}）")

            # 产品页：下载按钮指向网盘分享，链接里的 pwd 与页面明示的提取码一致；复制按钮要真的复制
            if page.locator(".pkg-share").count():
                code = page.locator(".pkg-code").first.inner_text().strip()
                hrefs = page.locator(".pkg-file").evaluate_all("els => els.map(e => e.getAttribute('href'))")
                if not hrefs:
                    problems.append(f"{slug}: 有网盘分享行但没有下载按钮")
                for h in hrefs:
                    if not h.startswith("https://"):
                        problems.append(f"{slug}: 下载按钮不是 https 链接 {h}")
                    m = re.search(r"[?&]pwd=([^&]+)", h)
                    if m and unquote(m.group(1)) != code:
                        problems.append(f"{slug}: 下载链接的 pwd 与页面显示的提取码不一致 {h} vs {code}")
                targets = set(page.locator(".pkg-file").evaluate_all("els => els.map(e => e.getAttribute('target'))"))
                if targets != {"_blank"}:
                    problems.append(f"{slug}: 网盘链接没有全部在新标签打开 {targets}")
                if page.locator(".get-hint").count():
                    problems.append(f"{slug}: 已有网盘链接却仍显示「链接尚未公布」提示")
                btn = page.locator(".pkg-copy").first
                btn.scroll_into_view_if_needed()
                btn.click()
                page.wait_for_timeout(250)
                if "已复制" not in btn.inner_text():
                    problems.append(f"{slug}: 点复制后按钮没有变成已复制（{btn.inner_text()}）")
                clip = page.evaluate("navigator.clipboard.readText()")
                if clip != code:
                    problems.append(f"{slug}: 剪贴板里是 {clip!r}，不是提取码 {code}")

            # 产品页：获取信息框里有「购买激活码」的站外入口，且在新标签打开
            if page.locator(".get-note").count():
                buys = page.locator(".get-note a").evaluate_all("els => els.map(e => [e.getAttribute('href'), e.getAttribute('target')])")
                if not buys:
                    problems.append(f"{slug}: 获取信息框里没有购买激活码的入口")
                for href, target in buys:
                    if not (href or "").startswith("https://") or target != "_blank":
                        problems.append(f"{slug}: 购买入口不是 https 外链或没有新标签打开（{href} {target}）")

            # 视频号链接：首页与作品页都要有，且都是新标签打开的 https 短链
            wx = page.locator("a[href*='weixin.qq.com/']").evaluate_all("els => els.map(e => [e.getAttribute('href'), e.getAttribute('target')])")
            for href, target in wx:
                if not (href or "").startswith("https://weixin.qq.com/") or target != "_blank":
                    problems.append(f"{slug}: 视频号链接不是 https 短链或没有新标签打开（{href} {target}）")
            if slug in ("index.html", "videos/index.html") and not wx:
                problems.append(f"{slug}: 没有视频号观看链接")
            print(f"检查 {slug}  字体={len(fonts)}  对比度样本={len(samples)}")
            page.close()

        # 无 JS：所有内容必须直接可见
        nojs = browser.new_context(java_script_enabled=False, viewport={"width": 1440, "height": 900})
        np_ = nojs.new_page()
        for slug in ["index.html", "dk10000/index.html", "videos/index.html", "music/index.html"]:
            np_.goto(BASE + slug.replace("index.html", ""), wait_until="load")
            hidden = np_.evaluate(
                "[...document.querySelectorAll('[data-reveal]')].filter(e => getComputedStyle(e).opacity !== '1').length"
            )
            if hidden:
                problems.append(f"{slug}: 关闭 JS 时有 {hidden} 个内容块不可见")
            if "js" in (np_.evaluate("document.documentElement.className") or ""):
                problems.append(f"{slug}: 关闭 JS 时 html 仍带 js 类")
            # 复制提取码的按钮没 JS 就没用，必须藏起来（提取码本身仍然显示）
            shown = np_.evaluate(
                "[...document.querySelectorAll('.pkg-copy')].filter(b => getComputedStyle(b).display !== 'none').length"
            )
            if shown:
                problems.append(f"{slug}: 关闭 JS 时复制按钮仍然可见（{shown} 个）")
        browser.close()

    if problems:
        print(f"\n发现 {len(problems)} 个问题：")
        for pr in problems:
            print("  -", pr)
        sys.exit(1)
    print("\n全部通过：链接、资源、图片、播放器、无 JS 降级、对比度均正常。")


if __name__ == "__main__":
    run()
