// 给搜索引擎和分享卡片看的东西：结构化数据（JSON-LD）、站点地图、robots。
// 纯函数，数据由 build.mjs 传进来。site.url 没填时一律返回空串——没有正式地址，这些都没有意义。

import { esc } from './layout.mjs';

/** JSON-LD 里不能出现 </script>，把 < 转义掉 */
const ld = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

const baseOf = (site) => (site.url || '').replace(/\/+$/, '');

/** assets/img/ 下的相对路径 → 绝对地址 */
const img = (base, p) => `${base}/assets/${String(p).replace(/^\/+/, '')}`;

/** mm:ss 或秒数 → ISO 8601 时长（PT4M8S），VideoObject / MusicRecording 要这个格式 */
export function isoDuration(v) {
  const secs = typeof v === 'number' ? v : String(v).split(':').reduce((n, x) => n * 60 + Number(x), 0);
  return `PT${Math.floor(secs / 60)}M${secs % 60}S`;
}

/** 价格字段里的 ¥8.80 → '8.80'；没写价格返回 '' */
const price = (p) => {
  const m = /¥\s*([\d.]+)/.exec((p.getting && p.getting.price) || '');
  return m ? m[1] : '';
};

/**
 * @param {object} ctx
 * @param {{type: 'home'|'product'|'videos'|'music', path: string, product?: object}} page
 * @returns {string} JSON 字符串；不该输出时为空串
 */
export function jsonld(ctx, page) {
  const { site, products, videos, music } = ctx;
  const base = baseOf(site);
  if (!base) return '';
  const url = `${base}/${page.path}`;
  const org = {
    '@type': 'Organization',
    name: site.name,
    alternateName: site.latinName,
    url: `${base}/`,
    logo: `${base}/assets/apple-touch-icon.png`,
  };
  const sameAs = [
    site.bilibili && site.bilibili.url,
    site.xiaohongshu && site.xiaohongshu.url,
    `https://music.163.com/#/artist?id=${music.artist.netease.id}`,
  ].filter(Boolean);

  let data;
  if (page.type === 'home') {
    data = { '@context': 'https://schema.org', ...org, description: site.description, sameAs };
  } else if (page.type === 'product') {
    const p = page.product;
    const amount = price(p);
    data = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: p.suffix ? `${p.name} ${p.suffix}` : p.name,
      alternateName: p.latinName || undefined,
      operatingSystem: 'Windows, Android',
      applicationCategory: 'EducationalApplication',
      description: p.tagline,
      url,
      inLanguage: 'zh-CN',
      image: img(base, p.icon),
      author: org,
      ...(amount
        ? { offers: { '@type': 'Offer', price: amount, priceCurrency: 'CNY', availability: 'https://schema.org/InStock', url } }
        : {}),
    };
  } else if (page.type === 'videos') {
    data = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: '作品',
      url,
      inLanguage: 'zh-CN',
      hasPart: videos.map((v) => ({
        '@type': 'VideoObject',
        name: v.title,
        description: v.description,
        thumbnailUrl: [img(base, v.cover)],
        uploadDate: v.date,
        duration: isoDuration(v.duration),
        embedUrl: `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(v.bvid)}`,
        url: `${url}#${v.slug}`,
        creator: org,
      })),
    };
  } else if (page.type === 'music') {
    const a = music.artist;
    const person = { '@type': 'Person', name: a.name, url: `${base}/music/`, sameAs: [`https://music.163.com/#/artist?id=${a.netease.id}`] };
    data = {
      '@context': 'https://schema.org',
      '@graph': [
        person,
        ...music.releases.map((r) => ({
          '@type': 'MusicAlbum',
          name: r.title,
          albumReleaseType: r.kind === 'Single' ? 'SingleRelease' : 'AlbumRelease',
          byArtist: { '@type': 'Person', name: a.name },
          datePublished: r.date,
          numTracks: r.tracks.length,
          image: img(base, r.cover),
          url: `https://music.163.com/#/album?id=${r.id}`,
          track: r.tracks.map((t, i) => ({
            '@type': 'MusicRecording',
            name: t.title,
            position: i + 1,
            duration: isoDuration(t.secs),
            url: `https://music.163.com/#/song?id=${t.id}`,
          })),
        })),
      ],
    };
  } else {
    return '';
  }
  return ld(data);
}

/** @param {string[]} paths 要收录的页面路径（不含 404） @param {string} today YYYY-MM-DD */
export function sitemapXml(site, paths, today) {
  const base = baseOf(site);
  if (!base) return '';
  const rows = paths.map((p) => `  <url><loc>${esc(`${base}/${p}`)}</loc><lastmod>${today}</lastmod></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`;
}

export function robotsTxt(site) {
  const base = baseOf(site);
  if (!base) return '';
  return `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`;
}
