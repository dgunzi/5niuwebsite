// 音乐：AI 艺人金翼升在网易云音乐的发行。
// 加一张专辑 = 加一个对象；加一首歌 = 加一行曲目。然后重新生成（node build.mjs）。
//
// 字段说明：
//   artist.name / tag / bio   艺人名、身份标签、他自己的简介（会原样引用）
//   artist.intro              我们写的介绍
//   artist.avatar             头像（相对 src/assets/img/ 的路径）
//   artist.netease.id         网易云音乐艺人 id，用来拼主页链接
//   releases[]                专辑 / Single
//     id                      网易云音乐专辑 id（播放器用）
//     kind / subType          「专辑」「Single」等，网易云的类型
//     date                    发行日期
//     description             简介：一段或多段文字
//     cover                   封面图
//     tracks[]                曲目：{ id, title, secs, video? }
//       id                    网易云音乐歌曲 id（单曲播放器用）
//       secs                  时长（秒）
//       video                 若有对应的 MV，填 videos.js 里的 slug，曲目旁会加 MV 链接

export default {
  artist: {
    name: '金翼升',
    tag: 'AI 艺人',
    bio: '一个爱创作的人，生活在一个理想的空间里，寻求一个真实的自我！',
    intro:
      '吾牛工作室的 AI 艺人——歌由工作室制作，由他演唱。青春里的诗句、城市里的疲惫与坚持，都被整理成歌，发布在网易云音乐。',
    avatar: 'img/music/artist.webp',
    netease: { id: 100085143 },
  },
  releases: [
    {
      slug: 'yi-sheng-you-ni',
      id: 287777393,
      title: '翼升有你',
      kind: '专辑',
      subType: '录音室版',
      date: '2025-10-09',
      description: ['我将青春里的诗句整理成歌唱给你听'],
      cover: 'img/music/cover-yisheng-you-ni.webp',
      tracks: [
        { id: 2754491339, title: '蝶梦', secs: 184 },
        { id: 2754492720, title: '桥', secs: 237 },
        { id: 2754496281, title: '再见了，篮球兄弟', secs: 201 },
        { id: 2755922382, title: '磨刀石与少年', secs: 262 },
        { id: 2755924299, title: '流星生日', secs: 247, video: 'liuxing-shengri' },
        { id: 2755927254, title: '羽翼与视线', secs: 229 },
        { id: 2755924999, title: '晚风私藏簿', secs: 229 },
        { id: 2755929212, title: '友谊的间距', secs: 250 },
        { id: 2755929788, title: '纸月亮', secs: 186 },
        { id: 2755933347, title: '昨天', secs: 234 },
        { id: 2755937784, title: '珍存记忆', secs: 185 },
        { id: 2755937184, title: '青春纪事', secs: 224 },
        { id: 2755940529, title: '泪，就让它流吧', secs: 215 },
      ],
    },
    {
      slug: 'cheng-shi',
      id: 285271977,
      title: '城市',
      kind: 'Single',
      subType: 'DEMO',
      date: '2025-09-17',
      description: [
        '听见每一份疲惫，也听见每一份坚持。',
        '这是属于我们的主题曲。在钢铁森林里，我们扮演着各自的角色，在拥挤的地铁里，我们呼吸着同样的空气。我们是《城市》里的匆匆过客，也是它不可或缺的脉搏。',
        '当霓虹亮起，当灯火熄灭，这座城市里回荡的，是无数个孤独的灵魂和不灭的梦想。在这张专辑里，你将听到那些深夜加班后的叹息，清晨第一缕阳光里的希望，以及在喧嚣中努力寻找自我的声音。',
        '《城市》献给每一个在城市中努力打拼的你，愿我们都能在这座冷漠的城市里，找到属于自己的温暖。',
      ],
      cover: 'img/music/cover-cheng-shi.webp',
      tracks: [
        { id: 2747200720, title: '打工人之歌', secs: 182 },
        { id: 2753818097, title: '韭菜乐园', secs: 144 },
      ],
    },
  ],
};
