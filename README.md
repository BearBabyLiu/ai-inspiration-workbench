# AI 创业灵感工作台

每天读一条可验证的创业判断，沿着证据回看当天信号，在试验后记录采用、观察或淘汰的原因。Grok 负责研究和投递，工作台负责归档、阅读和反馈。

## 本地启动

使用 Node.js 22.12+。在项目根目录执行以下命令，沿用本机 npm registry。

```sh
npm install
npm run validate:inbox
npm run import:inbox
npm run dev
```

打开终端输出的本地地址，默认是 `http://localhost:5173/ai-inspiration-workbench/`。跨日未收到新投递时，今日页会标明尚未送达，并展示最近一期。收到 `idea: null` 的当日简报时，只呈现本轮研究情况。

选择「灵感库」可按日期、状态、来源和标签组合筛选，用关键词查找正文或来源。浏览器地址栏中的详情链接可以直接分享。所有者从本机开发页选择状态并填写原因后，状态写入对应 Markdown，反馈逐行保存在 `feedback-log.md`。重新启动后依然可见。判断原则供研究侧参考并更新。

## 数据与投递

| 位置 | 用途 |
| --- | --- |
| `data/inbox/YYYY-MM-DD-brief.json` | 等待导入的每日研究投递，UTF-8、schema 版本 1.0 |
| `data/inbox/processed/` | 已处理的原始投递 |
| `data/ideas/` | 每条灵感的 YAML frontmatter、Markdown 正文及所有者决定 |
| `data/signals/` | 按日保存简报、信号和当日能力判断 |
| `data/capabilities/latest.md` | 最近一次能力地图 |
| `data/principles/` | 当前判断原则和按北京时间记录的反馈流水 |
| `public/content.json` | 从仓库数据生成的浏览器只读快照 |

按 [完整投递约定](CODEX-SPEC.md) 准备 JSON。正式投递不要加示例标记，填写真实日期、唯一 ID 与证据链接，缺少互动数据时留空。公众号仅接受 Fun AI Everyday。没有值得验证的灵感时，提交 `"idea": null`，并在 `coverage_notes` 写明覆盖情况。

本机将文件放入 inbox 顶层后运行 `npm run validate:inbox` 和 `npm run import:inbox`。校验失败时按终端中的文件及字段提示修正。导入会将文件移入 processed，相同 ID 保留原有判断。提交整个 `data/` 目录可同步 Markdown、信号和归档。也可直接用 Obsidian 打开。

日常自动发布时，授予仓库写权限的研究侧只需把每日 JSON 提交到 main 的 inbox。Actions 完成安装、校验、导入、构建、归档提交和发布。归档仅在 data 发生变化时提交，使用工作流内置令牌。分支保护规则需允许工作流提交归档。研究侧可以读取反馈流水，在后续研究中调整原则。

## 小鲜管家众筹方案页

独立页面放在 `public/xiaoxian/`，构建后随 GitHub Pages 一起发布。直达地址为 `https://bearbabyliu.github.io/ai-inspiration-workbench/xiaoxian/`。该页不改动工作台首页和原有阅读、筛选、反馈功能。

## 验证静态产物

```sh
npm run build
npm run preview
```

构建包含 TypeScript 检查，产物在 `dist/`。打开 `http://localhost:4173/ai-inspiration-workbench/` 可检查 Pages 项目子路径的只读体验。正式页面和预览均只提供静态资源。状态写接口仅由本机 Vite 开发服务器提供。

## 首次发布到 GitHub Pages

确认公开发布后，在当前目录执行。目标账号为 BearBabyLiu，仓库名与 Vite 项目子路径一致。

```sh
git add .
git commit -m "发布 AI 创业灵感工作台 V1"
gh repo create BearBabyLiu/ai-inspiration-workbench --public --source=. --remote=origin
git push -u origin main
gh api --method POST repos/BearBabyLiu/ai-inspiration-workbench/pages -f build_type=workflow
gh workflow run pages.yml --ref main
```

若仓库已经启用 Pages，用 Settings → Pages → Source 选择 GitHub Actions。可从 Actions 的 deploy 作业或 Settings → Pages 打开站点，预计地址为 `https://bearbabyliu.github.io/ai-inspiration-workbench/`。发布成功后，也可执行 `gh api repos/BearBabyLiu/ai-inspiration-workbench/pages --jq .html_url` 查询实际地址。

**公开范围包括页面和整个仓库中的 data 文件（含反馈原因），也可能被搜索引擎收录。** 任何人都能阅读，请只提交愿意公开的材料。保留 token、密码和私有素材在仓库及前端之外。访客只能浏览，所有者可在本地写回后推送，或授权研究侧更新 Markdown 并推送。

## 后续方向

安全登录后的在线反馈、从私有仓库部署到 Cloudflare Pages、独立能力地图、视频与文章阅读、Obsidian 同步，以及由人确认的原则修订建议。
