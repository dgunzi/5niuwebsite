#!/usr/bin/env node
// 把 src/ 里的数据和模板生成为纯静态站点到 dist/。
//
//   node build.mjs          生成一次
//   node serve.mjs          本地预览（改动 src/ 后自动重新生成）
//
// 零依赖，只需要 Node 18+。生成标题字体子集时可选需要 Python + fontTools，
// 没有也不影响生成，只是标题会回退到系统宋体。
import { rm, mkdir, writeFile, readdir, copyFile } from 'node:fs/promises';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, 'src');
const DIST = path.join(here, 'dist');
const FONT_DIR = path.join(SRC, 'assets', 'fonts');
const FONT_TOOL = path.join(here, 'tools', 'subset-fonts.py');

/** 每次都带上时间戳重新 import：预览服务是常驻进程，否则改了数据和模板不会生效 */
async function loadSources() {
  const v = Date.now();
  const [site, products, videos, music, layout, pages, seo] = await Promise.all([
    import(`./src/data/site.js?v=${v}`),
    import(`./src/data/products.js?v=${v}`),
    import(`./src/data/videos.js?v=${v}`),
    import(`./src/data/music.js?v=${v}`),
    import(`./src/templates/layout.mjs?v=${v}`),
    import(`./src/templates/pages.mjs?v=${v}`),
    import(`./src/templates/seo.mjs?v=${v}`),
  ]);
  return {
    site: site.default,
    products: products.default,
    videos: videos.default,
    music: music.default,
    layout: layout.layout,
    pages,
    seo,
  };
}

async function copyDir(from, to) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) await copyDir(src, dst);
    else await copyFile(src, dst);
  }
}

/* 标题字体只 subset 页面上真正用衬线体显示的字：
   标题标签，以及 class 里带 display / eyebrow / numeral / btn 等的元素。 */
const DISPLAY_CLASS =
  /class="[^"]*\b(display|wordmark-zh|eyebrow|btn|seal|wcard-(no|num|name)|row-(title|suffix|no)|feature-no|pkg-os|pkg-file-label|stat-(value|label)|video-title|p-(title|suffix|latin)|work-credits|nf-num|hero-title)\b/;

const VOID_TAGS = new Set(['br', 'img', 'meta', 'link', 'input', 'hr', 'source', 'wbr', 'base', 'col', 'embed', 'param', 'track']);

/** 把 HTML 拆成「标签 / 文本」两种片段，线性扫描，不会回溯 */
export function displayCharset(htmls) {
  const chars = new Set();
  for (const html of htmls) {
    const stack = []; // 未闭合的元素：{ tag, display, text }
    for (const tok of html.match(/<[^>]+>|[^<]+/g) || []) {
      if (tok[0] === '<') {
        const m = /^<(\/?)([a-z0-9]+)([^>]*?)(\/?)>$/i.exec(tok);
        if (!m) continue; // doctype、注释
        const [, close, tag, attrs, selfClose] = m;
        const name = tag.toLowerCase();
        if (close) {
          const i = stack.findLastIndex((e) => e.tag === name);
          if (i >= 0) for (const e of stack.splice(i)) if (e.display) for (const ch of e.text) chars.add(ch);
        } else if (!VOID_TAGS.has(name) && !selfClose) {
          stack.push({ tag: name, display: /^h[1-4]$/.test(name) || DISPLAY_CLASS.test(attrs), text: '' });
        }
      } else {
        for (const e of stack) if (e.display) e.text += tok;
      }
    }
    for (const e of stack) if (e.display) for (const ch of e.text) chars.add(ch);
  }
  return [...chars].join('');
}

const FONT_CSS = `/* 由 build.mjs 生成：思源宋体子集，只包含站内标题用到的字 */
@font-face{font-family:"WNSerif";font-style:normal;font-weight:500;font-display:swap;src:url("../fonts/wn-serif-500.woff2") format("woff2")}
@font-face{font-family:"WNSerif";font-style:normal;font-weight:700;font-display:swap;src:url("../fonts/wn-serif-700.woff2") format("woff2")}
`;

/**
 * 标题字体子集放在 src/assets/fonts/，用字集合没变就直接复用（.charset 记着上次的集合）。
 * 返回 true 表示字体可用。
 */
function ensureFonts(htmls) {
  const ready = () =>
    existsSync(path.join(FONT_DIR, 'wn-serif-700.woff2')) && existsSync(path.join(FONT_DIR, 'wn-serif-500.woff2'));
  const charset = displayCharset(htmls);
  // 标记里带上算法版本与工具源码：提取逻辑或 subset 工具变了，缓存自然失效
  const hash = createHash('sha1')
    .update('charset-v2\n')
    .update(readFileSync(FONT_TOOL))
    .update('\n')
    .update(charset)
    .digest('hex');
  const stampFile = path.join(FONT_DIR, '.charset');
  const stamp = existsSync(stampFile) ? readFileSync(stampFile, 'utf8').trim() : '';
  const dbg = process.env.BUILD_DEBUG ? (label) => console.error(`  [fonts] ${label}`) : () => {};
  dbg(`hash ${hash.slice(0, 8)} stamp ${stamp.slice(0, 8)} ready=${ready()} chars=${charset.length}`);
  if (ready() && stamp === hash) return true;

  const py = process.env.PYTHON || 'python';
  const r = spawnSync(py, [FONT_TOOL, FONT_DIR], { input: charset, encoding: 'utf8' });
  dbg(`python status=${r.status} ${r.error ? r.error.message : ''} stderr=${(r.stderr || '').trim().slice(-300)}`);
  if (r.status === 0 && ready()) {
    writeFileSync(stampFile, hash);
    console.log(r.stdout.trim());
    return true;
  }
  const why = r.error ? r.error.message : (r.stderr || '').trim().split('\n').pop();
  if (ready()) {
    console.warn(`[fonts] 重新生成失败（${why}），沿用已有的字体子集（新标题可能回退到系统宋体）。`);
    return true;
  }
  console.warn(`[fonts] 跳过标题字体子集（${why}），标题将回退到系统宋体。`);
  return false;
}

/* 多次调用会排队执行，避免预览服务的自动重建与手动构建同时删写 dist/ */
let chain = Promise.resolve();
export function build(opts) {
  const run = chain.then(() => buildOnce(opts), () => buildOnce(opts));
  chain = run.catch(() => {});
  return run;
}

async function buildOnce({ quiet = false } = {}) {
  const t0 = performance.now();
  const dbg = process.env.BUILD_DEBUG ? (label) => console.error(`  [build] ${label} ${Math.round(performance.now() - t0)} ms`) : () => {};
  const { site, products, videos, music, layout, pages, seo } = await loadSources();
  dbg('loadSources');

  // 1. 先在内存里渲染全部页面
  const ctx = { site, products, videos, music };
  const added = [];
  const add = (file, html) => added.push({ file, html });
  /** 正式页面：带上路径（→ canonical）与结构化数据；404 这类不收录的页面不传 page */
  const render = (file, o) => {
    const path = file.replace(/index\.html$/, '');
    const jsonld = o.page ? seo.jsonld(ctx, { ...o.page, path }) : '';
    add(file, layout(ctx, { ...o, path: o.page ? path : undefined, image: o.page ? undefined : '', jsonld }));
  };

  render('index.html', { root: '', title: site.title, description: site.description, active: '', body: pages.home(ctx), page: { type: 'home' } });
  for (const p of products) {
    const name = p.suffix ? `${p.name} ${p.suffix}` : p.name;
    render(`${p.slug}/index.html`, {
      root: '../',
      title: `${name} · ${site.name}`,
      description: p.tagline,
      active: 'products',
      body: pages.product(ctx, p),
      page: { type: 'product', product: p },
    });
  }
  render('videos/index.html', {
    root: '../',
    title: `作品 · ${site.name}`,
    description: `${site.name}的原创歌曲与 MV。`,
    active: 'videos',
    body: pages.videosPage(ctx),
    page: { type: 'videos' },
  });
  const artist = music.artist;
  render('music/index.html', {
    root: '../',
    title: `${artist.name} · 音乐 · ${site.name}`,
    description: `${artist.name}是${site.name}的${artist.tag}。${music.releases.map((r) => `《${r.title}》`).join('')}等 ${music.releases.reduce((n, r) => n + r.tracks.length, 0)} 首歌，均在网易云音乐。`,
    active: 'music',
    body: pages.musicPage(ctx),
    page: { type: 'music' },
  });
  // 404 页会在任意深度的路径上被托管服务返回，所以它用根相对路径；它不该被搜索引擎收录
  add('404.html', layout(ctx, { root: '/', title: `页面不存在 · ${site.name}`, description: '页面不存在。', body: pages.notFound(), noindex: true }));

  // 2. 标题字体子集（有缓存时瞬间完成）
  const hasFonts = ensureFonts(added.map((p) => p.html));
  // 站点地图与 robots：只在填了正式地址后生成（收录的页面 = 上面所有正式页面）
  if (site.url) {
    const today = new Date().toISOString().slice(0, 10);
    const listed = added.filter((p) => p.file.endsWith('index.html')).map((p) => p.file.replace(/index\.html$/, ''));
    add('sitemap.xml', seo.sitemapXml(site, listed, today));
    add('robots.txt', seo.robotsTxt(site));
  }
  dbg('ensureFonts');

  // 3. 最后才清空并写入 dist/，空窗期越短越好
  await rm(DIST, { recursive: true, force: true });
  dbg('rm dist');
  await mkdir(DIST, { recursive: true });
  await copyDir(path.join(SRC, 'assets'), path.join(DIST, 'assets'));
  // src/static/ 里的文件原样拷到站点根：搜索引擎的验证文件（google…html 等）放这里
  if (existsSync(path.join(SRC, 'static'))) await copyDir(path.join(SRC, 'static'), DIST);
  dbg('copy assets');
  for (const { file, html } of added) {
    const out = path.join(DIST, file);
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, html);
  }
  await writeFile(path.join(DIST, 'assets', 'css', 'fonts.css'), hasFonts ? FONT_CSS : '');
  dbg('write pages');

  if (!quiet) {
    const files = await readdir(DIST, { recursive: true });
    const count = files.filter((f) => /\w+\.\w+$/.test(f)).length;
    console.log(`已生成 ${added.length} 个页面、${count} 个文件到 dist/（${Math.round(performance.now() - t0)} ms）${hasFonts ? '' : ' · 标题字体未生成'}`);
  }
  return added.map((p) => p.file);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  build().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
