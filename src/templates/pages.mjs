// 各页面的主体内容：首页、产品页、作品页、音乐页、404。
// 和 layout.mjs 一样不直接 import 数据，数据通过 ctx 传入（见 build.mjs）。
import { esc } from './layout.mjs';

/* ---------- 共用片段 ---------- */

const pad = (n) => String(n).padStart(2, '0');
const clock = (secs) => `${Math.floor(secs / 60)}:${pad(secs % 60)}`;
const neteaseSong = (id) => `https://music.163.com/#/song?id=${id}`;
const neteaseAlbum = (id) => `https://music.163.com/#/album?id=${id}`;
// 网易云外链播放器（实测）：type=1 传专辑 id 整张连播，type=2 传歌曲 id 播单曲。
// 专辑模式不能带 auto=1——播放器会卡在自动播放流程里，曲目列表一直不出现
const outchain = (type, id) => `https://music.163.com/outchain/player?auto=${type === 1 ? 0 : 1}&type=${type}&id=${id}`;

const colorStyle = (p) => `--p:${esc(p.color)};--p-wash:${esc(p.wash)}`;

/** 产品目录：账本式的行列表 */
function catalog(ctx, list, root) {
  return `<ul class="catalog">
${list
  .map((p) => {
    const n = ctx.products.indexOf(p) + 1;
    return `      <li><a class="row" href="${root}${p.slug}/" style="${colorStyle(p)}">
        <span class="row-no">${pad(n)}</span>
        <img class="row-icon" src="${root}assets/${esc(p.icon)}" alt="" width="72" height="72" loading="lazy">
        <div class="row-body">
          <h3 class="row-title">${esc(p.name)}${p.suffix ? `<span class="row-suffix">${esc(p.suffix)}</span>` : ''}</h3>
          <p class="row-tag">${esc(p.tagline)}</p>
        </div>
        <span class="row-meta">${p.highlights.map((h) => `<span>${esc(h)}</span>`).join('')}</span>
        <span class="row-arrow" aria-hidden="true">→</span>
      </a></li>`;
  })
  .join('')}
    </ul>`;
}

const playerUrl = (v) =>
  `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(v.bvid)}&autoplay=1&danmaku=0&high_quality=1`;

/** 视频封面：点一下才加载 B 站播放器 */
function videoCover(v, root) {
  return `<div class="video-cover">
        <img src="${root}assets/${esc(v.cover)}" alt="《${esc(v.title)}》视频封面" width="960" height="540" loading="lazy">
        <button class="facade" type="button" aria-label="播放《${esc(v.title)}》" data-src="${playerUrl(v)}"><span class="play-icon" aria-hidden="true"></span></button>
        <span class="video-duration">${esc(v.duration)}</span>
      </div>`;
}

const sectionHead = (eyebrow, title, note = '') => `<header class="sec-head" data-reveal="scroll">
        <p class="eyebrow">${eyebrow}</p>
        <h2>${title}</h2>
        ${note ? `<p class="sec-note">${note}</p>` : ''}
      </header>`;

const nl2br = (s) => esc(s).replace(/\n/g, '<br>');

/** 唱片封套：纸框 + 里侧露出一角的黑胶 */
function sleeve(src, alt, extra = '') {
  return `<div class="sleeve-wrap ${extra.trim()}"><span class="disc" aria-hidden="true"></span><figure class="sleeve"><img class="sleeve-img" src="${src}" alt="${esc(alt)}" width="640" height="640"></figure></div>`;
}

/** 首页「音乐」区块里的发行列表 */
function releaseList(music, root) {
  return `<ul class="release-list">
${music.releases
  .map(
    (r) => `          <li><a class="release" href="${root}music/#${r.slug}">
            <img class="release-cover" src="${root}assets/${esc(r.cover)}" alt="" width="64" height="64" loading="lazy">
            <span><span class="release-title">${esc(r.title)}</span><span class="release-meta">${esc(r.kind)} · ${esc(r.date)} · ${r.tracks.length} 首</span></span>
            <span class="arrow" aria-hidden="true">→</span>
          </a></li>`,
  )
  .join('\n')}
      </ul>`;
}

/* ---------- 首页 ---------- */

export function home(ctx) {
  const { site, products, videos, music } = ctx;
  const root = '';
  const cards = products.slice(0, 3);
  const hero = site.hero;
  const songCount = music.releases.reduce((n, r) => n + r.tracks.length, 0);
  const actions = hero.actions
    .map((a, i) => {
      const ghost = i > 0 ? ' btn--ghost' : '';
      const arrow = a.href.startsWith('#') ? '↓' : '→';
      return `<a class="btn${ghost}" href="${esc(a.href)}">${esc(a.label)} <span class="arrow" aria-hidden="true">${arrow}</span></a>`;
    })
    .join('\n        ');

  return `
  <section class="hero">
    <div class="container hero-grid">
      <div class="hero-copy">
        <p class="eyebrow" data-reveal style="--i:0">独立开发 · 点读应用 &amp; 原创音乐</p>
        <h1 class="hero-title" data-reveal style="--i:1">${nl2br(hero.title)}</h1>
        <p class="hero-lead" data-reveal style="--i:2">${esc(hero.lead)}</p>
        <div class="hero-actions" data-reveal style="--i:3">
        ${actions}
        </div>
      </div>
      <div class="hero-cards" data-reveal style="--i:2" aria-label="产品速览">
        <div class="wcards"><div class="wcards-stage">
${cards
  .map(
    (p, i) => `          <a class="wcard" href="${p.slug}/" style="${colorStyle(p)}">
            <span class="wcard-no">No. ${pad(i + 1)}</span>
            <span class="wcard-num">${esc(p.numeral)}</span>
            <span class="wcard-name">${esc(p.name)}</span>
            <span class="wcard-meta">${esc(p.highlights.slice(0, 2).join(' · '))}</span>
          </a>`,
  )
  .join('\n')}
        </div></div>
      </div>
    </div>
  </section>

  <section class="sec" id="products">
    <div class="container">
      ${sectionHead('Products', '产品', `${products.length} 款应用，持续增加`)}
      <div data-reveal="scroll">
      ${catalog(ctx, products, root)}
      </div>
    </div>
  </section>

  <section class="sec sec--deep" id="works">
    <div class="container">
      ${sectionHead('Works', '作品', '写给自己，也唱给你。')}
      <div class="video-grid">
${videos
  .map(
    (v, i) => `        <figure class="video${i === 0 ? ' video--lead' : ''}" data-reveal="scroll">
          ${videoCover(v, root)}
          <figcaption class="video-caption">
            <p class="eyebrow">${esc(v.kind)} · ${esc(v.date)}</p>
            <h3 class="video-title">${esc(v.title)}</h3>
            <p class="video-sub">${esc(v.subtitle)}</p>
            <p class="video-meta"><a href="${esc(v.url)}" target="_blank" rel="noopener">在 B 站观看 ↗</a>${v.wechat ? ` <span class="meta-sep">·</span> <a href="${esc(v.wechat.url)}" target="_blank" rel="noopener">视频号观看 ↗</a>` : ''}${v.music ? ` <span class="meta-sep">·</span> <a href="${esc(v.music)}" target="_blank" rel="noopener">网易云音乐听这首歌 ↗</a>` : ''}</p>
          </figcaption>
        </figure>`,
  )
  .join('\n')}
      </div>
      <p class="catalog-more"><a class="btn btn--ghost btn--sm" href="videos/">全部作品 <span class="arrow" aria-hidden="true">→</span></a></p>
    </div>
  </section>

  <section class="sec" id="music">
    <div class="container">
      ${sectionHead('Music', '音乐', `AI 艺人 · ${music.releases.length} 张发行 · ${songCount} 首歌`)}
      <div class="music-grid" data-reveal="scroll">
        <div class="music-sleeve">
          ${sleeve(`${root}assets/${music.artist.avatar}`, `${music.artist.name}的头像`)}
        </div>
        <div class="music-body">
          <p class="eyebrow">${esc(music.artist.tag)}</p>
          <h3 class="music-name">${esc(music.artist.name)}</h3>
          <p class="music-intro">${esc(music.artist.intro)}</p>
          ${releaseList(music, root)}
          <p class="catalog-more"><a class="btn btn--sm" href="music/">去听歌 <span class="arrow" aria-hidden="true">→</span></a></p>
        </div>
      </div>
    </div>
  </section>

  <section class="sec sec--deep" id="about">
    <div class="container about-grid">
      <div class="about-head" data-reveal="scroll">
        <p class="eyebrow">Studio</p>
        <h2>关于吾牛</h2>
      </div>
      <div class="about-body" data-reveal="scroll">
        ${site.about.paragraphs.map((t) => `<p>${esc(t)}</p>`).join('\n        ')}
      </div>
      <dl class="colophon" data-reveal="scroll">
        <div><dt>应用</dt><dd>${products.length} 款</dd></div>
        <div><dt>平台</dt><dd>Windows · 安卓</dd></div>
        <div><dt>原创 MV</dt><dd>${videos.length} 支</dd></div>
        <div><dt>音乐</dt><dd><a href="music/">${esc(music.artist.name)} · ${songCount} 首</a></dd></div>
        <div><dt>频道</dt><dd><a href="${esc(site.bilibili.url)}" target="_blank" rel="noopener">B 站 · ${esc(site.bilibili.name)}</a></dd></div>
        ${site.xiaohongshu ? `<div><dt>买激活码</dt><dd><a href="${esc(site.xiaohongshu.url)}" target="_blank" rel="noopener">到小红书找我们 ↗</a></dd></div>` : ''}
      </dl>
    </div>
  </section>`;
}

/* ---------- 产品页 ---------- */

/* 下载按钮：有文件直链用直链；否则指向产品的网盘分享；都没有才退到 B 站私信 */
function fileLink(f, share, bilibiliUrl) {
  const inner = (tail) =>
    `<span class="pkg-file-label">${esc(f.label)}</span><span class="pkg-file-detail">${esc(f.detail)} · ${tail}</span>`;
  if (f.url) return `<a class="pkg-file" href="${esc(f.url)}">${inner('下载')}</a>`;
  if (share) {
    const hint = `到${share.provider}下载「${f.label}」，提取码 ${share.code}`;
    return `<a class="pkg-file" href="${esc(share.url)}" target="_blank" rel="noopener" title="${esc(hint)}">${inner(`${esc(share.provider)} ↗`)}</a>`;
  }
  return `<a class="pkg-file" href="${esc(bilibiliUrl)}" target="_blank" rel="noopener" title="下载链接尚未公布，可到 B 站私信获取">${inner('B 站私信获取 ↗')}</a>`;
}

/* 网盘分享行：放在安装包列表最上面，提取码明示出来并能一键复制（复制按钮需要 JS） */
function shareRow(share) {
  if (!share) return '';
  return `        <li class="pkg-share">
          <span class="pkg-share-label">${esc(share.provider)}</span>
          <span class="pkg-share-text">所有安装包都在这一个分享里，链接已带提取码；若要求手动输入：
            <span class="pkg-share-code"><code class="pkg-code">${esc(share.code)}</code><button type="button" class="pkg-copy" data-copy="${esc(share.code)}">复制提取码</button></span></span>
        </li>`;
}

export function product(ctx, p) {
  const { site, products } = ctx;
  const root = '../';
  const n = products.indexOf(p) + 1;
  const others = products.filter((x) => x !== p);
  const shots = p.screenshots;
  const desktop = shots.find((s) => s.kind !== 'mobile') || shots[0];
  const mobile = shots.find((s) => s.kind === 'mobile');
  const share = p.getting.share || null;
  const needLinks = !share && p.getting.platforms.some((pl) => pl.files.some((f) => !f.url));
  const captions = shots.map((s) => s.caption).join(' ／ ');
  const platformLine = p.highlights.filter((h) => /^(Windows|安卓|Android|macOS|iOS|鸿蒙)/.test(h)).join(' · ');

  const shareLine = shareRow(share);
  const packages =
    (shareLine ? `${shareLine}\n` : '') +
    p.getting.platforms
      .map(
        (pl) => `        <li class="pkg">
          <span class="pkg-os">${esc(pl.os)}</span>
          <span class="pkg-req">${esc(pl.requirement)}</span>
          <span class="pkg-files">${pl.files.map((f) => fileLink(f, share, site.bilibili.url)).join('')}</span>
          ${pl.note ? `<span class="pkg-note">${esc(pl.note)}</span>` : ''}
        </li>`,
      )
      .join('\n');

  return `
  <article style="${colorStyle(p)}">
      <div class="container">
        <nav class="crumbs" aria-label="位置">
          <a href="${root}">首页</a><span class="sep" aria-hidden="true">／</span><a href="${root}#products">产品</a><span class="sep" aria-hidden="true">／</span><span aria-current="page">${esc(p.name)}</span>
        </nav>
      </div>

      <section class="p-hero">
        <div class="container p-hero-grid">
          <div class="p-copy">
            <p class="eyebrow eyebrow--product" data-reveal style="--i:0">No. ${pad(n)} · ${esc(p.category)}</p>
            <h1 class="p-title" data-reveal style="--i:1">${esc(p.name)}${p.suffix ? `<span class="p-suffix">${esc(p.suffix)}</span>` : ''}</h1>
            <p class="p-summary" data-reveal style="--i:2">${esc(p.summary)}</p>
            <dl class="p-meta" data-reveal style="--i:3">
              <dt>平台</dt><dd>${esc(platformLine)}</dd>
              <dt>版本</dt><dd>${esc(p.version)}</dd>
              <dt>规模</dt><dd>${p.stats.map((s) => `${esc(s.value)} ${esc(s.label)}`).join(' · ')}</dd>
              <dt>原书</dt><dd>${esc(p.source.book)}</dd>
            </dl>
            <div class="p-actions" data-reveal style="--i:4">
              <a class="btn" href="#get">下载试用 <span class="arrow" aria-hidden="true">↓</span></a>
              <a class="btn btn--ghost" href="#features">看看功能</a>
            </div>
          </div>
          <div class="p-figure" data-reveal style="--i:2">
            <span class="p-numeral">${esc(p.numeral)}</span>
            <span class="p-numeral-label">${esc(p.numeralLabel)}</span>
            <img class="p-icon" src="${root}assets/${esc(p.icon)}" alt="${esc(p.name)} 图标" width="128" height="128">
            ${p.latinName ? `<span class="p-latin">${esc(p.latinName)}</span>` : ''}
          </div>
        </div>
      </section>

      <div class="container">
        <dl class="stats" data-reveal="scroll">
${p.stats.map((s) => `          <div class="stat"><dt class="stat-label">${esc(s.label)}</dt><dd class="stat-value">${esc(s.value)}</dd></div>`).join('\n')}
        </dl>
      </div>

      <section class="sec sec--tight">
        <div class="container">
          <figure class="plate plate-wrap" data-reveal="scroll">
            <img class="plate-shot" src="${root}assets/${esc(desktop.src)}" alt="${esc(desktop.alt)}" width="1280" height="800">
            ${mobile ? `<div class="plate-mobile"><img src="${root}assets/${esc(mobile.src)}" alt="${esc(mobile.alt)}" width="430" height="847" loading="lazy"></div>` : ''}
            <figcaption class="plate-cap">${esc(captions)}</figcaption>
          </figure>
        </div>
      </section>

      <section class="sec sec--deep" id="features">
        <div class="container">
          ${sectionHead('Features', '能做什么', '从跟读到练习，都在这一个应用里。')}
          <ol class="features">
${p.features
  .map(
    (f) => `            <li class="feature" data-reveal="scroll">
              <span class="feature-no" aria-hidden="true"></span>
              <h3>${esc(f.title)}</h3>
              <p>${esc(f.text)}</p>
            </li>`,
  )
  .join('\n')}
          </ol>
        </div>
      </section>

      <section class="sec" id="get">
        <div class="container">
          ${sectionHead('Get', '怎么拿到它', '先试用，好用再买。')}
          <div class="get-grid">
            <ol class="get-steps" data-reveal="scroll">
${p.getting.steps.map((s) => `              <li>${esc(s)}</li>`).join('\n')}
            </ol>
            <ul class="get-packages" data-reveal="scroll">
${packages
  .split('\n')
  .map((line) => '      ' + line)
  .join('\n')}
            </ul>
            <dl class="get-note" data-reveal="scroll">
              <dt>试用</dt><dd>${esc(p.getting.trial)}</dd>
              <dt>价格</dt><dd>${esc(p.getting.price)}</dd>
              ${site.xiaohongshu ? `<dt>购买</dt><dd><a class="get-buy" href="${esc(site.xiaohongshu.url)}" target="_blank" rel="noopener">到小红书找我们买激活码${site.xiaohongshu.name ? `（${esc(site.xiaohongshu.name)}）` : ''} ↗</a></dd>` : ''}
            </dl>
          </div>
          ${needLinks ? `<p class="get-hint" data-reveal="scroll">下载链接尚未公布——请到 <a href="${esc(site.bilibili.url)}" target="_blank" rel="noopener">B 站「${esc(site.bilibili.name)}」</a>私信获取安装包。</p>` : ''}
        </div>
      </section>

      <section class="sec sec--deep">
        <div class="container">
          ${sectionHead('FAQ', '常见问题')}
          <dl class="faq" data-reveal="scroll">
${p.faq.map((f) => `            <div><dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd></div>`).join('\n')}
          </dl>
          <dl class="p-source" data-reveal="scroll">
            <dt>原书</dt><dd><span class="book">${esc(p.source.book)}</span>${p.source.note ? ` — ${esc(p.source.note)}` : ''}</dd>
            <dt>适合</dt><dd>${esc(p.audience)}</dd>
          </dl>
        </div>
      </section>

      <section class="sec">
        <div class="container">
          ${sectionHead('More', '更多产品', `${others.length} 款，同样离线可用`)}
          <div data-reveal="scroll">
          ${catalog(ctx, others, root)}
          </div>
        </div>
      </section>
  </article>`;
}

/* ---------- 作品页 ---------- */

export function videosPage(ctx) {
  const { site, videos } = ctx;
  const onWechat = videos.some((v) => v.wechat);
  return `
  <section class="p-hero">
    <div class="container">
      <p class="eyebrow" data-reveal style="--i:0">Works</p>
      <h1 class="p-title" data-reveal style="--i:1">作品</h1>
      <p class="p-summary" data-reveal style="--i:2">原创歌曲与 MV，发布在 B 站「${esc(site.bilibili.name)}」${onWechat ? '和视频号' : ''}。点封面就能在这里看。</p>
    </div>
  </section>

  <section class="sec" style="padding-top: 0">
    <div class="container works-list">
${videos
  .map(
    (v) => `      <article class="work" id="${v.slug}" data-reveal="scroll">
        <div class="work-media">
          ${videoCover(v, '../')}
        </div>
        <div class="work-info">
          <p class="eyebrow">${esc(v.kind)} · ${esc(v.date)}</p>
          <h2>${esc(v.title)}</h2>
          <p class="video-sub">${esc(v.subtitle)}</p>
          <p class="work-desc">${esc(v.description)}</p>
          ${v.credits ? `<p class="work-credits">${esc(v.credits)}</p>` : ''}
          <div class="work-meta">
            <span>时长 ${esc(v.duration)}</span>
            <span>${v.tags.map(esc).join(' · ')}</span>
            <a href="${esc(v.url)}" target="_blank" rel="noopener">在 B 站观看 ↗</a>
            ${v.wechat ? `<a href="${esc(v.wechat.url)}" target="_blank" rel="noopener">在视频号观看 ↗</a>` : ''}
            ${v.music ? `<a href="${esc(v.music)}" target="_blank" rel="noopener">在网易云音乐听这首歌 ↗</a>` : ''}
          </div>
        </div>
      </article>`,
  )
  .join('\n')}

      <p class="catalog-more"><a class="btn btn--ghost" href="${esc(site.bilibili.url)}" target="_blank" rel="noopener">到 B 站看全部 <span class="arrow" aria-hidden="true">→</span></a></p>
    </div>
  </section>`;
}

/* ---------- 音乐页 ---------- */

export function musicPage(ctx) {
  const { site, videos } = ctx;
  const { artist, releases } = ctx.music;
  const root = '../';
  const artistUrl = `https://music.163.com/#/artist?id=${artist.netease.id}`;
  const songCount = releases.reduce((n, r) => n + r.tracks.length, 0);
  const albumSecs = releases.reduce((n, r) => n + r.tracks.reduce((m, t) => m + t.secs, 0), 0);
  const firstDate = releases.map((r) => r.date).sort()[0];
  const videoBySlug = Object.fromEntries(videos.map((v) => [v.slug, v]));

  const stats = [
    { value: String(releases.length), label: '张发行' },
    { value: String(songCount), label: '首歌' },
    { value: clock(albumSecs), label: '全部时长' },
    { value: firstDate.slice(0, 7).replace('-', '.'), label: '首次发行' },
  ];

  const album = (r, i) => {
    const total = r.tracks.reduce((m, t) => m + t.secs, 0);
    const hint = '点封面整张连播，或点任意一首歌';
    return `
  <section class="sec${i % 2 ? ' sec--deep' : ''}" id="${r.slug}">
    <div class="container">
      ${sectionHead(esc(r.kind), esc(r.title), `${esc(r.subType)} · ${esc(r.date)} · ${r.tracks.length} 首 · ${clock(total)}`)}
      <div class="album" data-reveal="scroll">
        <div class="album-side">
          <div class="sleeve-wrap sleeve-wrap--album">
            <span class="disc" aria-hidden="true"></span>
            <figure class="sleeve">
              <img class="sleeve-img" src="${root}assets/${esc(r.cover)}" alt="《${esc(r.title)}》封面" width="640" height="640">
              <button class="facade" type="button" aria-label="播放专辑《${esc(r.title)}》" data-src="${outchain(1, r.id)}" data-kind="album" data-title="《${esc(r.title)}》"><span class="play-icon" aria-hidden="true"></span></button>
            </figure>
          </div>
          <div class="player-slot" data-player data-hint="${esc(hint)}" style="--slot-h:${160 + r.tracks.length * 31}px"><p class="player-hint">${esc(hint)}</p></div>
          <a class="album-link" href="${neteaseAlbum(r.id)}" target="_blank" rel="noopener">在网易云音乐打开这张专辑 ↗</a>
        </div>
        <div class="album-body">
          <div class="album-desc">
            ${r.description.map((t) => `<p>${esc(t)}</p>`).join('\n            ')}
          </div>
          <ol class="tracks">
${r.tracks
  .map((t, n) => {
    const mv = t.video && videoBySlug[t.video];
    return `            <li class="track">
              <button class="track-btn" type="button" data-src="${outchain(2, t.id)}" data-title="《${esc(t.title)}》" aria-label="播放《${esc(t.title)}》">
                <span class="track-no" aria-hidden="true">${pad(n + 1)}</span>
                <span class="track-title">${esc(t.title)}</span>
                <span class="track-len">${clock(t.secs)}</span>
                <span class="track-play" aria-hidden="true"></span>
              </button>
              ${mv ? `<a class="track-tag" href="${root}videos/#${mv.slug}">MV ↗</a>` : ''}
              <a class="track-link" href="${neteaseSong(t.id)}" target="_blank" rel="noopener" aria-label="在网易云音乐打开《${esc(t.title)}》">网易云 ↗</a>
            </li>`;
  })
  .join('\n')}
          </ol>
        </div>
      </div>
    </div>
  </section>`;
  };

  return `
  <article class="music-page">
    <div class="container">
      <nav class="crumbs" aria-label="位置">
        <a href="${root}">首页</a><span class="sep" aria-hidden="true">／</span><a href="${root}#music">音乐</a><span class="sep" aria-hidden="true">／</span><span aria-current="page">${esc(artist.name)}</span>
      </nav>
    </div>

    <section class="p-hero">
      <div class="container p-hero-grid">
        <div class="p-copy">
          <p class="eyebrow" data-reveal style="--i:0">Music · ${esc(artist.tag)}</p>
          <h1 class="p-title" data-reveal style="--i:1">${esc(artist.name)}<span class="p-suffix">${esc(artist.tag)} · 网易云音乐</span></h1>
          <p class="p-summary" data-reveal style="--i:2">${esc(artist.intro)}</p>
          <blockquote class="artist-quote" data-reveal style="--i:3">
            <p>${esc(artist.bio)}</p>
            <cite>—— ${esc(artist.name)}</cite>
          </blockquote>
          <div class="p-actions" data-reveal style="--i:4">
            <a class="btn" href="#${releases[0].slug}">开始听 <span class="arrow" aria-hidden="true">↓</span></a>
            <a class="btn btn--ghost" href="${artistUrl}" target="_blank" rel="noopener">在网易云音乐关注 ↗</a>
          </div>
        </div>
        <div class="p-figure p-figure--music" data-reveal style="--i:2">
          ${sleeve(`${root}assets/${artist.avatar}`, `${esc(artist.name)}的头像`, 'sleeve-wrap--artist')}
          <span class="p-latin">网易云音乐 · ${songCount} 首</span>
        </div>
      </div>
    </section>

    <div class="container">
      <dl class="stats" data-reveal="scroll">
${stats.map((s) => `        <div class="stat"><dt class="stat-label">${esc(s.label)}</dt><dd class="stat-value">${esc(s.value)}</dd></div>`).join('\n')}
      </dl>
    </div>

${releases.map(album).join('\n')}
${(() => {
  // 哪些歌拍过 MV（videos.js 里带 music 链接的那些）
  const mvs = videos.filter((v) => v.music);
  if (!mvs.length) return '';
  return `
    <section class="sec${releases.length % 2 ? ' sec--deep' : ''}">
      <div class="container">
        ${sectionHead('Works', '也看看 MV', '歌以外的作品。')}
        <div class="music-more" data-reveal="scroll">
          <p>${mvs.map((v) => `《${esc(v.title)}》`).join('、')}有 MV，发布在 B 站「${esc(site.bilibili.name)}」${mvs.some((v) => v.wechat) ? '和视频号' : ''}。</p>
          <a class="btn btn--ghost btn--sm" href="${root}videos/">去看 MV <span class="arrow" aria-hidden="true">→</span></a>
        </div>
      </div>
    </section>`;
})()}
  </article>`;
}

/* ---------- 404 ---------- */

export function notFound() {
  return `
  <section class="nf">
    <div class="container">
      <p class="nf-num" aria-hidden="true">404</p>
      <h1 class="visually-hidden">页面不存在</h1>
      <p>这一页没有装进书里。</p>
      <a class="btn" href="/">回到首页 <span class="arrow" aria-hidden="true">→</span></a>
    </div>
  </section>`;
}
