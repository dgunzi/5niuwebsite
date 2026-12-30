// 工作站信息：名称、首页文案、关于、联系方式。
// 改这里就能改全站通用的文字与链接。

export default {
  name: '吾牛工作室',
  latinName: 'WUNIU STUDIO',
  lang: 'zh-CN',
  title: '吾牛工作室 · 点读应用与原创音乐',
  description:
    '吾牛工作室把 DK 英语词典与练习册做成离线可用的点读应用（Windows / 安卓），也写歌、拍 MV。',

  hero: {
    title: '点一下，\n就会读。', // \n 是刻意的断行
    lead: '我们把 DK 的英语词典和练习册，一本本做成离线可用的点读应用——Windows、安卓都能装，孩子自己就能点着学。闲下来，也写歌、拍 MV。',
    actions: [
      { label: '看看产品', href: '#products' },
      { label: '看作品', href: 'videos/' },
    ],
  },

  about: {
    paragraphs: [
      '吾牛工作室是一个独立的小工作室。我们喜欢纸上的词典和练习册，于是把心爱的 DK 书一本本做成点读应用：书页原样呈现，点到哪个词，就读哪个词。Windows 和安卓都能装，装好之后完全离线。',
      '我们在意「安静好用」：没有账号、没有广告、不联网也能打开就学。每一本书的热区逐页校对，音频逐条核对——好用比做得快重要。',
      '除了做应用，我们也写歌。青春、痛风，生活里真实的部分，都可能变成一支 MV，发布在 B 站和视频号。',
    ],
  },

  // 对外渠道。contact 里留空的项不会渲染。
  bilibili: { name: '吾牛工作室', url: 'https://space.bilibili.com/476393800' },
  // 买激活码的渠道。name 是小红书昵称，留空时页脚显示「小红书 · 买激活码」
  xiaohongshu: { name: '', url: 'https://xhslink.com/o/996dY0dlsb3' },
  contact: {
    email: '',
    wechat: '',
  },

  // 发布后的正式地址（末尾不带斜杠）。GitHub Pages 形如 https://<用户名>.github.io/<仓库名>。
  // 填了才会输出 canonical、sitemap.xml、robots.txt 和分享卡片里的绝对地址——想被搜索引擎收录，这个必填。
  url: 'https://dgunzi.github.io/5niuwebsite',
  // 搜索引擎站长平台的 meta 验证码：注册后把 content 填进来（Google Search Console / 百度站长平台）
  verification: { google: '', baidu: '' },

  copyright: '© 2026 吾牛工作室',
  disclaimer: '各产品内容基于相应原书，原书版权归原作者及出版社所有。',
};
