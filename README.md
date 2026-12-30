# 吾牛工作室官网

静态展示站：产品（DK 词典点读应用）、作品（MV）、音乐（AI 艺人金翼升）。

纯静态、零依赖，只需要 Node 18+：

```bash
node build.mjs   # 生成到 dist/
node serve.mjs   # 本地预览 http://localhost:4173/（改 src/ 自动重建）
```

## 目录

```
src/data/     全部内容都在这里（产品、视频、音乐、站点信息），字段有注释
src/templates/  页面模板（layout / pages / seo）
src/assets/     图标、截图、封面、字体子集
tools/          图片与字体处理脚本（可选，本机跑）
build.mjs       生成器：把 src/ 渲染成 dist/ 里的纯静态 HTML
serve.mjs       本地预览服务
.github/workflows/publish.yml  推到 main 自动发布到 GitHub Pages
```

## 发布（GitHub Pages）

1. 把 `src/data/site.js` 里的 `url` 填成正式地址，如 `https://<用户名>.github.io/<仓库名>`（不填则不生成 sitemap / canonical）。
2. 建一个**公开**仓库，把本目录推上去（见下方命令）。
3. 仓库 Settings → Pages → Build and deployment → Source 选 **GitHub Actions**。此后每次 push 到 main 自动发布。
4. 想被搜索引擎收录：到 [Google Search Console](https://search.google.com/search-console) 和[百度搜索资源平台](https://ziyuan.baidu.com) 注册站点，把给的两个 `content` 值填进 `src/data/site.js` 的 `verification`，然后到各自后台提交 `sitemap.xml`。

## 改内容

- 加产品 / 视频 / 音乐：只改 `src/data/*.js`，重新构建即可；标题字体子集按站内用字自动重新生成。
- 换网盘链接：`products.js` 每个产品的 `getting.share`。
- 验证：起本地预览后跑 `python tools/check.py`（需要 Python + Playwright + Chrome）。
