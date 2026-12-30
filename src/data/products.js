// 产品目录。加一个产品 = 加一个对象 + 放好图标和截图，然后重新生成（node build.mjs）。
//
// 字段说明：
//   slug        目录名，页面地址就是 /<slug>/
//   name        产品名（页面大标题）
//   suffix      名字后面的小标签，如「点读版」（可空）
//   shortName   列表、页脚、卡片里用的短名
//   latinName   英文名（可空）
//   category    类别，显示在标题上方，如「图解词典 · 点读」
//   tagline     一句话介绍（列表、卡片用）
//   summary     产品页的导语，两三句
//   numeral / numeralLabel   产品页右侧的大数字与单位
//   color       该产品的「书脊色」——用在编号、数字、按钮上；请选在米色纸面上对比度够深的颜色
//   wash        同色系的极浅底色，用于悬停与色块
//   highlights  列表行里的几个小标签
//   version     当前版本号
//   stats       产品页的数据条：[{ value, label }]
//   features    功能：[{ title, text }]
//   source      { book, note } 基于的原书
//   audience    适合谁
//   getting     获取方式：网盘分享、平台、文件、试用、价格、步骤
//                 share { provider, url, code } 网盘分享（可空）：各平台的安装包都放在这一个分享里，
//                   files[].url 留空的按钮都指向它；两者都没有时，按钮才指向 B 站主页（私信获取）
//   faq         常见问题：[{ q, a }]
//   icon        图标（相对 src/assets/img/ 的路径）
//   screenshots [{ src, alt, caption, kind }] kind 为 'desktop' 或 'mobile'

export default [
  {
    slug: 'dk10000',
    name: 'DK 中英双语 10000 词',
    suffix: '点读版',
    shortName: '10000 词',
    latinName: 'English for Everyone: Illustrated English Dictionary',
    category: '图解词典 · 点读',
    tagline: '点哪儿，读哪儿。整本《DK 中英双语 10000 词》装进电脑和平板，180 个主题单元，中英双读。',
    summary:
      '180 个主题单元、9,700 多个可点读词条，手指点到哪个词，就播哪个词的真人发音——英文、中文都能读，还能看音标、练拼写、刷闪卡。孩子自己就能点着学，家长不用在旁边陪读。',
    numeral: '10,000',
    numeralLabel: '个词条，装进一个 App',
    color: '#0E6E62',
    wash: '#E3EFEA',
    highlights: ['Windows', '安卓', '完全离线', '¥8.80 买断'],
    version: '1.0.1',
    stats: [
      { value: '180', label: '主题单元' },
      { value: '9,700+', label: '可点读词条' },
      { value: '10,000+', label: '条真人音频' },
      { value: '8', label: '个单元免费试用' },
    ],
    features: [
      {
        title: '即点即读，中英双读',
        text: '点到书页上的任何词条，立刻播放配套真人英文朗读；再点中文，听中文读音。热区精确到每个词条，点了就响。',
      },
      {
        title: '英式音标全覆盖',
        text: '9,700 多个词条全部标注 IPA 音标，与朗读口音一致的英式发音；229 个英美双读词两头都标，看得懂、听得对。',
      },
      {
        title: '音节拼读',
        text: '词条自动切分音节，拼读练习按音节提示，自然拼读启蒙顺手就练了。',
      },
      {
        title: '练习全家桶',
        text: '闪卡、默写、拼写、音节练习、自动播放、错题本——学完就练，家长不用自己出题。',
      },
      {
        title: '双页阅读，跨页大图',
        text: '电脑上按跨页展示原书大图，平板单页适宽；配搜索、按印刷页码跳页。',
      },
      {
        title: '单词本与收藏',
        text: '星标收藏常用词，单词本可导出 CSV，Excel 直接打开就能整理。',
      },
      {
        title: '深色模式，安静阅读器',
        text: '夜里也能舒服读；手机上双指缩放，悬浮按钮可拖到顺手的位置。',
      },
      {
        title: '完全离线，双平台',
        text: '全部书页、音频、练习内容内置本地，断网照用；Windows 与安卓共用一套激活码。',
      },
    ],
    source: {
      book: 'DK《中英双语 10000 词》',
      note: 'English for Everyone: Illustrated English Dictionary 中文版，402 页',
    },
    audience: '小学到初中的英语启蒙与词汇积累，亲子共读，也适合成人自学。',
    getting: {
      share: {
        provider: '百度网盘',
        url: 'https://pan.baidu.com/s/1CMBgvJrEhAsjTd-3nMf94g?pwd=6eyd',
        code: '6eyd',
      },
      platforms: [
        {
          os: 'Windows',
          requirement: 'Windows 10 / 11 · x64 · 需 WebView2',
          files: [{ label: '安装包', detail: 'v1.0.1 · 292 MB', url: '' }],
        },
        {
          os: 'Android',
          requirement: 'Android 7.0 及以上 · 手机 / 平板',
          files: [
            { label: 'APK · arm64', detail: 'v1.0.1 · 297 MB', url: '' },
            { label: 'APK · armv7', detail: 'v1.0.1 · 294 MB', url: '' },
          ],
          note: '鸿蒙 NEXT 可通过「卓易通」安装安卓 APK；macOS 版如有需要请联系作者。',
        },
      ],
      trial: '安装后选「免费试用」，前 8 个单元全部功能随便用，无需注册、不限时长。',
      price: '¥8.80 买断，一码一机，永久解锁。无订阅、无内购、无广告。',
      steps: [
        '下载安装，免费试用前 8 个单元。',
        '打开激活页复制机器码，到小红书找我们购买激活码，把机器码发给我们。',
        '收到激活码后粘贴输入，全书永久解锁。',
      ],
    },
    faq: [
      {
        q: '支持哪些系统？',
        a: 'Windows（安装包，Win10 / 11）与安卓（APK，7.0 及以上）。iOS 暂无版本。',
      },
      {
        q: '免费试用能用到什么程度？',
        a: '前 8 个单元与正式版功能完全一致：点读、音标、练习、导出都能用，无需注册、不限时长。之后的单元需要激活解锁。',
      },
      {
        q: '一个激活码能装几台设备？',
        a: '一码一机：激活码绑定一台设备。更换设备请联系我们处理。',
      },
      {
        q: '是纸质书吗？需要先买书吗？',
        a: '不是纸质书。软件内置全部书页高清图与音频，无需另购纸质书即可完整使用。',
      },
      {
        q: '音频是真人朗读吗？',
        a: '英文词条为配套真人朗读音频；中文读音为清晰自然的合成语音，中英都能点读。',
      },
      {
        q: '断网能用吗？',
        a: '能。全部书页、音频、练习内容都内置在本地，完全离线使用。',
      },
    ],
    icon: 'img/products/dk10000/icon.webp',
    screenshots: [
      {
        src: 'img/products/dk10000/shot-desktop.webp',
        alt: 'Windows 版跨页阅读界面：身体各部分主题，点词条即播发音',
        caption: 'Windows 版 · 跨页阅读，点词条即播真人发音',
        kind: 'desktop',
      },
      {
        src: 'img/products/dk10000/shot-mobile.webp',
        alt: '安卓版单页阅读界面',
        caption: '安卓版 · 单页适宽',
        kind: 'mobile',
      },
    ],
  },

  {
    slug: 'visual-dictionary-2024',
    name: '中英视觉词典',
    suffix: '点读版 2024',
    shortName: '视觉词典 2024',
    latinName: 'DK Chinese-English Bilingual Visual Dictionary',
    category: '视觉词典 · 点读',
    tagline: 'DK 中英双语视觉词典 2024 修订版：299 页、6,768 个点读单元，点击图片即可听中英发音。',
    summary:
      'DK《中英双语视觉词典》2024 修订版，做成离线可用的点读软件：299 页、15 章、6,768 个官方音频单元。点击图片就能听发音，英 / 中 / 英中 / 中英四种模式随意切换，还能搜词、刷闪卡、做练习。',
    numeral: '6,768',
    numeralLabel: '个点读单元，点击即读',
    color: '#2A5DB8',
    wash: '#E4EAF7',
    highlights: ['Windows', '安卓', '完全离线', '官方音频'],
    version: '1.0.3',
    stats: [
      { value: '299', label: '页' },
      { value: '6,768', label: '个点读单元' },
      { value: '15', label: '个章节' },
      { value: '4', label: '种练习模式' },
    ],
    features: [
      {
        title: '点读即播，四种模式',
        text: 'DK 官方配套人声音频，英音 + 中音。英 / 中 / 英中 / 中英四种点读模式，一键切换。',
      },
      {
        title: '英 / 中 / 拼音搜索',
        text: '按英文、中文或拼音搜词，直接跳到它所在的那一页。',
      },
      {
        title: '四种练习',
        text: '默写、闪卡、音节拼装、拼写——读完一页，顺手练一遍。',
      },
      {
        title: '单词本导出',
        text: '把词条收进单词本，一键导出 CSV，自己整理、打印都方便。',
      },
      {
        title: '整页自动朗读',
        text: '从第一个词读到最后一个词，语速可调，适合跟读和磨耳朵。',
      },
      {
        title: '双页 / 单页视图',
        text: '电脑上按跨页看，手机上单页适宽、双指缩放，按印刷页码直接跳页。',
      },
      {
        title: '英音音标与音节',
        text: '每个词条都标注英式 IPA 和音节划分，听着读、看着拼。',
      },
      {
        title: '深浅色主题，完全离线',
        text: '跟随系统或手动切换；除了可选的「必应词典」外链，其余功能都不需要联网。',
      },
    ],
    source: {
      book: 'DK《中英双语视觉词典》2024 修订版',
      note: 'DK Chinese-English Bilingual Visual Dictionary，363 页 + 官方配套音频',
    },
    audience: '学生与成人自学者：在电脑或平板上逐页点读、刷词、做练习。',
    getting: {
      share: {
        provider: '百度网盘',
        url: 'https://pan.baidu.com/s/16Km5EmPUp5ERkZFjJU68hw?pwd=w4hf',
        code: 'w4hf',
      },
      platforms: [
        {
          os: 'Windows',
          requirement: 'Windows 10 及以上 · x64 · 需 WebView2',
          files: [{ label: '安装包', detail: 'v1.0.3 · 282 MB', url: '' }],
        },
        {
          os: 'Android',
          requirement: 'Android 7.0 及以上 · 手机 / 平板',
          files: [
            { label: 'APK · arm64', detail: 'v1.0.3 · 287 MB', url: '' },
            { label: 'APK · armv7', detail: 'v1.0.3 · 285 MB', url: '' },
          ],
          note: 'macOS 版本可按需构建，如有需要请联系作者。',
        },
      ],
      trial: '第 1 章「人」免费试用，无需注册。',
      price: '解锁全部 15 章需激活码，一机一码，离线激活。',
      steps: [
        '下载安装，免费试用第 1 章。',
        '打开激活页复制机器码，到小红书找我们购买激活码，把机器码发给我们。',
        '收到激活码后粘贴输入，离线解锁全书。',
      ],
    },
    faq: [
      {
        q: '支持哪些系统？',
        a: 'Windows（Win10 及以上）与安卓（7.0 及以上）。macOS 版可联系作者。',
      },
      {
        q: '免费试用能用到什么程度？',
        a: '第 1 章「人」完整可用，功能与正式版一致。其余章节需要激活码解锁。',
      },
      {
        q: '是纸质书吗？需要先买书吗？',
        a: '不是纸质书。软件内置全部书页与官方音频，无需另购纸质书。',
      },
      {
        q: '断网能用吗？',
        a: '能。书页、音频、练习都在本地，完全离线。',
      },
    ],
    icon: 'img/products/visual-dictionary-2024/icon.webp',
    screenshots: [
      {
        src: 'img/products/visual-dictionary-2024/shot-desktop.webp',
        alt: 'Windows 版阅读界面：骨骼主题页，弹出词条卡片显示音标与发音',
        caption: 'Windows 版 · 点词条弹出卡片，带英音音标',
        kind: 'desktop',
      },
    ],
  },

  {
    slug: '1000-useful-words',
    name: '1000 Useful Words',
    suffix: '点读版',
    shortName: '1000 词',
    latinName: '1000 Useful Words · Dawn Sirett',
    category: '启蒙图典 · 点读',
    tagline: '一千个日常英语词汇、五十三个主题场景页，点一下就能听——官方中文人声，英文两种英音可切换。',
    summary:
      'DK《1000 Useful Words》做成会说话的书：一千个日常英语词汇、五十三个主题场景页，点一下就能听。中文是原书官方人声，英文提供两种英音，读完英文还能自动读中文。',
    numeral: '1,000',
    numeralLabel: '个日常词汇，53 个场景',
    color: '#237A3C',
    wash: '#E6F2E6',
    highlights: ['Windows', '安卓', '完全离线', '中英双音色'],
    version: '1.0.0',
    stats: [
      { value: '1,000', label: '个日常词汇' },
      { value: '53', label: '个主题场景' },
      { value: '55', label: '页可点读' },
      { value: '6', label: '页免费试用' },
    ],
    features: [
      {
        title: '点词即读',
        text: '书页上每个词都有精确热区，点哪里读哪里，孩子自己就能翻着学。',
      },
      {
        title: '中英双音色',
        text: '中文用原书官方人声；英文提供 Maisie / Sonia 两种英音，随时切换。',
      },
      {
        title: '读完英文自动读中文',
        text: '一个开关，中英连读，不用点两下。',
      },
      {
        title: '阅读条',
        text: '底部常驻当前词与进度，中、英一键重读，正在读哪个词一目了然。',
      },
      {
        title: '自动播放',
        text: '逐词读完整个跨页，家长可以腾出手来。',
      },
      {
        title: '双页、缩放、跳页',
        text: '单页 / 跨页切换，放大拖动看细节，缩略图面板直接跳页。',
      },
      {
        title: '键盘翻页',
        text: 'PageUp / PageDown、方向键、空格都能翻页，电脑上更顺手。',
      },
      {
        title: '完全离线',
        text: 'Windows 与安卓都内置全部页面与音频，装好就不再需要网络。',
      },
    ],
    source: {
      book: 'DK《1000 Useful Words》',
      note: 'Dawn Sirett · Build vocabulary and literacy skills',
    },
    audience: '英语启蒙阶段的孩子与家长：看图识词，亲子共读。',
    getting: {
      share: {
        provider: '百度网盘',
        url: 'https://pan.baidu.com/s/1lArQgGB5L4Emj-gUaCjRIw?pwd=wgas',
        code: 'wgas',
      },
      platforms: [
        {
          os: 'Windows',
          requirement: 'Windows 10 / 11 · x64 · 需 WebView2',
          files: [
            { label: '安装包', detail: 'v1.0.0 · 143 MB', url: '' },
            { label: '单文件绿色版', detail: 'v1.0.0 · 142 MB · 免安装', url: '' },
          ],
        },
        {
          os: 'Android',
          requirement: '安卓手机 / 平板',
          files: [{ label: 'APK', detail: 'v1.0.0 · 141 MB', url: '' }],
        },
      ],
      trial: '前 6 页免费试用，无需注册。',
      price: '解锁全部 55 页需激活码，一机一码。',
      steps: [
        '下载安装，免费试用前 6 页。',
        '打开激活页复制机器码，到小红书找我们购买激活码，把机器码发给我们。',
        '收到激活码后粘贴输入，解锁全书。',
      ],
    },
    faq: [
      {
        q: '支持哪些系统？',
        a: 'Windows（Win10 / 11，安装包或免安装绿色版）与安卓（APK）。',
      },
      {
        q: '免费试用能用到什么程度？',
        a: '前 6 页完整可用，功能与正式版一致。之后的页面需要激活码解锁。',
      },
      {
        q: '是纸质书吗？需要先买书吗？',
        a: '不是纸质书。软件内置全部书页与音频，无需另购纸质书。',
      },
      {
        q: '断网能用吗？',
        a: '能。页面与音频都在本地，完全离线。',
      },
    ],
    icon: 'img/products/1000-useful-words/icon.webp',
    screenshots: [
      {
        src: 'img/products/1000-useful-words/shot-desktop.webp',
        alt: 'Windows 版阅读界面：Me and my body 主题页，底部阅读条显示 face 脸',
        caption: 'Windows 版 · 点词即读，底部阅读条显示当前词',
        kind: 'desktop',
      },
    ],
  },

  {
    slug: 'everyday-english',
    name: 'Everyday English',
    suffix: '',
    shortName: 'Everyday English',
    latinName: 'English for Everyone: Everyday English',
    category: '日常英语 · 互动练习',
    tagline: 'DK《Everyday English》练习册做成的交互式 App：96 个单元、2,673 条官方英音，点读、跟读、判分，完全离线。',
    summary:
      'DK《English for Everyone: Everyday English》练习册做成的交互式 App：96 个单元、2,673 条官方英音。手机上是卡片流，电脑上是书页取景——点读、跟读、练习自动判分，完全离线。',
    numeral: '96',
    numeralLabel: '个单元，2,673 条官方英音',
    color: '#15664C',
    wash: '#E2EEE7',
    highlights: ['Windows', '安卓', '完全离线', '角色扮演'],
    version: '1.0.19',
    stats: [
      { value: '96', label: '个单元' },
      { value: '11', label: '个板块' },
      { value: '2,673', label: '条官方英音' },
      { value: '8', label: '个单元免费试用' },
    ],
    features: [
      {
        title: '两种视图，一套内容',
        text: '手机上是顺手滑的卡片流，电脑上是书页取景舞台——同一套 96 个单元，哪边都能练。',
      },
      {
        title: '场景对话播放',
        text: '逐句高亮，0.5–1.0 倍速可调；角色扮演模式会在轮到你时自动暂停，等你接话。',
      },
      {
        title: 'A / B 角色扮演',
        text: '「听 A 说，你来当 B」——像真的在对话，而不是跟着录音念。',
      },
      {
        title: '自动判分练习',
        text: '字母听写、连线、听音指图、听音选词，答案来自原书，做完立刻知道对错。',
      },
      {
        title: '2,673 条官方英音',
        text: '原书配套音频全部内置，不联网也能点。',
      },
      {
        title: '短语点读跟读',
        text: '短语列表逐条点读，每条后面留出跟读的停顿。',
      },
      {
        title: '中文界面与翻译',
        text: '标题、句子、行文都有中文对照，「GOOD TO KNOW」页默认中文讲解。',
      },
      {
        title: '跨单元搜索',
        text: '想找某个表达，搜一下就知道在哪个单元、哪一页。',
      },
    ],
    source: {
      book: 'DK《English for Everyone: Everyday English》',
      note: 'Learn and Practise Over 1,500 Words and Phrases，258 页',
    },
    audience: '个人英语学习者：在手机或电脑上跟练日常表达。',
    getting: {
      share: {
        provider: '百度网盘',
        url: 'https://pan.baidu.com/s/1yHFuYWWmEX3t0DV9eu3urQ?pwd=4v6p',
        code: '4v6p',
      },
      platforms: [
        {
          os: 'Windows',
          requirement: 'Windows 10 / 11 · x64 · 需 WebView2',
          files: [
            { label: '安装版', detail: 'v1.0.0 · 241 MB', url: '' },
            { label: '便携版', detail: 'v1.0.0 · 240 MB · 解压即用', url: '' },
          ],
        },
        {
          os: 'Android',
          requirement: '安卓手机 / 平板',
          files: [
            { label: 'APK · arm64', detail: 'v1.0.19 · 243 MB', url: '' },
            { label: 'APK · armv7', detail: 'v1.0.19 · 241 MB', url: '' },
          ],
        },
      ],
      trial: 'Unit 1–8 免费试用，无需注册。',
      price: '解锁全部 96 个单元需激活码，一机一码。',
      steps: [
        '下载安装，免费试用 Unit 1–8。',
        '打开激活页复制机器码，到小红书找我们购买激活码，把机器码发给我们。',
        '收到激活码后粘贴输入，解锁全部单元。',
      ],
    },
    faq: [
      {
        q: '支持哪些系统？',
        a: 'Windows（Win10 / 11，安装版或便携版）与安卓（APK）。',
      },
      {
        q: '免费试用能用到什么程度？',
        a: 'Unit 1–8 完整可用，功能与正式版一致。之后的单元需要激活码解锁。',
      },
      {
        q: '音频是真人朗读吗？',
        a: '是。2,673 条音频全部来自原书官方配套录音，英音。',
      },
      {
        q: '断网能用吗？',
        a: '能。书页、音频、练习都在本地，完全离线。',
      },
    ],
    icon: 'img/products/everyday-english/icon.webp',
    screenshots: [
      {
        src: 'img/products/everyday-english/shot-desktop.webp',
        alt: 'Unit 1 对话页：Listen to A · Respond as B，A/B 角色扮演列表',
        caption: 'Unit 1 · Listen to A, Respond as B：A / B 角色扮演页',
        kind: 'desktop',
      },
    ],
  },
];
