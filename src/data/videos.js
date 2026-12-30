// 视频作品列表。加一支视频 = 加一个对象，然后重新生成（node build.mjs）。
//
// 字段说明：
//   slug      用于命名与锚点
//   kind      类别标签，如「MV」「原创歌曲」
//   title     标题（页面上显示的短标题）
//   subtitle  一句话副题
//   description  说明文字
//   bvid      B 站 BV 号；url 不填会自动拼
//   duration  时长 mm:ss
//   date      发布日期 YYYY-MM-DD
//   tags      标签
//   credits   署名（可空）
//   music     这支 MV 的歌曲在网易云音乐的链接（可空，有则显示「听这首歌」）
//   wechat    这支视频在视频号的链接 { url }（可空；weixin.qq.com/sph/… 这种短链即可，有则显示「视频号观看」）
//   cover     封面图（相对 src/assets/img/ 的路径）

export default [
  {
    slug: 'liuxing-shengri',
    kind: 'MV',
    title: '流星生日',
    subtitle: '青春是一本精美的书，记录下了无数个让人难忘的瞬间。',
    description:
      '2001 年一个有流星雨的夜晚写下那些文字，今天终于有机会把它们写成歌、做成 MV。愿每一个看到这个视频的人，都能在其中找回自己心中那份青春回忆。',
    bvid: 'BV1YcCtztEug',
    url: 'https://www.bilibili.com/video/BV1YcCtztEug/',
    duration: '4:08',
    date: '2026-12-11',
    tags: ['MV', '青春', '回忆'],
    credits: '演唱 金翼升 · 制作 吾牛工作室',
    music: 'https://music.163.com/#/song?id=2755924299',
    wechat: { url: 'https://weixin.qq.com/sph/APGGZTowaW' },
    cover: 'img/videos/liuxing-shengri.webp',
  },
  {
    slug: 'tongfeng-bu',
    kind: '原创歌曲',
    title: '痛风步',
    subtitle: '国内第一首写给「痛风」的黑色幽默之歌。',
    description:
      '有感而发，在饱受折磨的日子里写下的一首充满黑色幽默的歌。希望每个深受痛风困扰的人能够早日康复，少发作。',
    bvid: 'BV1QTU7z3EQK',
    url: 'https://www.bilibili.com/video/BV1QTU7z3EQK/',
    duration: '3:09',
    date: '2026-12-19',
    tags: ['原创', '黑色幽默', '健康'],
    credits: '',
    wechat: { url: 'https://weixin.qq.com/sph/AJQAIQL0OZ' },
    cover: 'img/videos/tongfeng-bu.webp',
  },
];
