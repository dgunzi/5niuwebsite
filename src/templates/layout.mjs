// 页面外壳：<head>、页眉、页脚。所有页面都从这里套出去。
// 模板不直接 import 数据：数据由 build.mjs 每次重新加载后传进来（ctx），这样预览时改数据才能热更新。

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * @param {{site: object, products: object[], videos: object[], music: object}} ctx
 * @param {object} o
 * @param {string} o.root           站点根的相对前缀：首页是 ''，二级页面是 '../'
 * @param {string} o.title
 * @param {string} o.description
 * @param {string} o.body           <main> 里的内容
 * @param {''|'products'|'videos'|'music'|'about'} [o.active]  当前所在的导航项
 * @param {string} [o.path]         页面相对站点根的路径（首页 ''，产品页 'dk10000/'）；给了且 site.url 有值才输出 canonical
 * @param {string} [o.image]        分享卡片图，相对站点根（'assets/img/og-default.png'）；404 页传空
 * @param {string} [o.jsonld]       结构化数据（JSON 字符串，由 seo.mjs 生成）
 * @param {boolean} [o.noindex]     不让搜索引擎收录（404 页用）
 */
export function layout(ctx, { root, title, description, body, active = '', path, image = 'assets/img/og-default.png', jsonld = '', noindex = false }) {
  const { site, products, videos, music } = ctx;
  const asset = (p) => `${root}assets/${p}`;
  const page = (p) => `${root}${p}`;
  const current = (key) => (active === key ? ' aria-current="page"' : '');

  /* 绝对地址只在 site.url 填了之后才有：canonical 给搜索引擎，og:image 给微信/QQ/Twitter 的分享卡片 */
  const base = (site.url || '').replace(/\/+$/, '');
  const canonical = base && path !== undefined ? `${base}/${path}` : '';
  const shareImage = base && image ? `${base}/${image.replace(/^\/+/, '')}` : '';
  const verify = site.verification || {};

  const nav = `
    <nav class="nav" aria-label="主导航">
      <a href="${page('#products')}"${current('products')}>产品</a>
      <a href="${page('videos/')}"${current('videos')}>作品</a>
      <a href="${page('music/')}"${current('music')}>音乐</a>
      <a href="${page('#about')}"${current('about')}>关于</a>
    </nav>`;

  const footer = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <span class="seal" aria-hidden="true">牛</span>
            <span class="display">${esc(site.name)}</span>
            <p class="footer-statement">${esc(site.description)}</p>
          </div>
          <div class="footer-col">
            <h3>产品</h3>
            <ul>
              ${products
                .map((p) => `<li><a href="${page(`${p.slug}/`)}">${esc(p.shortName)}</a></li>`)
                .join('')}
            </ul>
          </div>
          <div class="footer-col">
            <h3>作品</h3>
            <ul>
              ${videos.map((v) => `<li><a href="${page('videos/')}#${v.slug}">${esc(v.title)}</a></li>`).join('')}
            </ul>
          </div>
          <div class="footer-col">
            <h3>音乐</h3>
            <ul>
              ${music.releases
                .map((r) => `<li><a href="${page('music/')}#${r.slug}">${esc(r.title)}</a></li>`)
                .join('')}
            </ul>
          </div>
          <div class="footer-col">
            <h3>关注</h3>
            <ul>
              ${site.xiaohongshu ? `<li><a href="${esc(site.xiaohongshu.url)}" target="_blank" rel="noopener">小红书 · ${esc(site.xiaohongshu.name || '买激活码')}</a></li>` : ''}
              <li><a href="${esc(site.bilibili.url)}" target="_blank" rel="noopener">B 站 · ${esc(site.bilibili.name)}</a></li>
              <li><a href="https://music.163.com/#/artist?id=${music.artist.netease.id}" target="_blank" rel="noopener">网易云音乐 · ${esc(music.artist.name)}</a></li>
              ${site.contact.email ? `<li><a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a></li>` : ''}
              ${site.contact.wechat ? `<li><span>微信 ${esc(site.contact.wechat)}</span></li>` : ''}
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>${esc(site.copyright)}</span>
          <span>${esc(site.disclaimer)}</span>
        </div>
      </div>
    </footer>`;

  return `<!doctype html>
<html lang="${esc(site.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="dateUpdate" content="${new Date().toISOString().slice(0, 10)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${asset('favicon.ico')}" sizes="48x48">
<link rel="apple-touch-icon" href="${asset('apple-touch-icon.png')}">
<link rel="stylesheet" href="${asset('css/fonts.css')}">
<link rel="stylesheet" href="${asset('css/site.css')}">
<meta name="theme-color" content="#f8f4ec">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">` : ''}
${shareImage ? `<meta property="og:image" content="${esc(shareImage)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` : ''}
<meta name="twitter:card" content="${shareImage ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
${shareImage ? `<meta name="twitter:image" content="${esc(shareImage)}">` : ''}
${verify.google ? `<meta name="google-site-verification" content="${esc(verify.google)}">` : ''}
${verify.baidu ? `<meta name="baidu-site-verification" content="${esc(verify.baidu)}">` : ''}
${jsonld ? `<script type="application/ld+json">${jsonld}</script>` : ''}
<script>document.documentElement.className += ' js';</script>
</head>
<body>
<a class="skip-link" href="#main">跳到正文</a>
<header class="site-header">
  <div class="container">
    <a class="wordmark" href="${page('')}" aria-label="${esc(site.name)} 首页">
      <span class="wordmark-zh">${esc(site.name)}</span>
      <span class="wordmark-en">${esc(site.latinName)}</span>
    </a>
    ${nav}
  </div>
</header>
<main id="main">
${body}
</main>
${footer}
<script src="${asset('js/site.js')}" defer></script>
</body>
</html>
`;
}
