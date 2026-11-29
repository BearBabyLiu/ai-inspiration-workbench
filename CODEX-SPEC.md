# AI 创业灵感工作台 — Codex 开发规格

版本：v0.3  
日期：2026-11-28（北京时间）  
面向对象：本机 Codex，用于从零搭建可发布分享的工作台。  
产品负责人：用户本人；每日情报与灵感由 Grok Bot「产品研究」生成并投递。

请严格按本规格实现，先做完 V1 再扩展。不要把工作台做成普通资讯聚合器或通用 Chat UI。

---

## 1. 产品目标

做一个可分享的 Web 工作台，帮助 AI 创业者每天完成一次高质量判断，并让同学用普通链接一起查看：

1. 看到过去 24 小时最值得注意的行业信号（产品、讨论、模型能力变化）。
2. 只产出并展示 **一条** 可验证的 AI 创业灵感。
3. 能回看、检索、筛选 **全部历史灵感**。
4. 随着采用 / 观察 / 淘汰的积累，判断原则会进化，第二天的生成会参考这些历史。

一句话定位：**信号 → 能力 → 每天一条可验证灵感 → 反馈进化。**

---

## 2. 分工（不要越界）

| 角色 | 负责 | 不负责 |
|---|---|---|
| Grok Bot | 检索 X / YouTube / HN / GitHub / 官方博客等；阅读指定公众号「Fun AI Everyday」的公开更新；综合模型能力；每天生成 1 条灵感，并在授权后把投递文件提交到仓库，使 GitHub Pages 上的网页自动更新 | 不实现工作台前端，不在本仓库里爬取微信或绕过平台限制，也不把站点托管在 Grok Bot 的云主机上对外公开 |
| 本工作台（你实现） | 炫酷界面、灵感库、筛选检索、静态站点构建与 GitHub Pages 发布、本地开发时的数据导入与状态写回 | 不要自己再做一套不完整的全网检索来「冒充」每日研究；V1 以消费 Grok 投递为主 |
| 本机 Codex | 按本规格写代码、本地跑通、配置 GitHub Pages 与自动发布 | 不要改 Grok Bot 的技能或例行任务 |

---

## 3. 部署与分享（v0.2 的关键变化）

V1 的正式访问方式是 **GitHub Pages 上的公开网址**，方便发给同学。开发时仍用 `npm run dev` 在本地预览。

默认托管：**GitHub Pages**（用户已有 GitHub 账号，不必再注册 Vercel 等新平台）。仓库建议命名为 `ai-inspiration-workbench`。用 GitHub Actions 在推送到 `main` 后自动构建并发布。

访问角色：

- **同学 / 访客**：可浏览今日灵感和灵感库、筛选和搜索，也可在本页提交「觉得好 / 觉得不好」。不能改「采用 / 观察 / 淘汰」状态，也看不到任何管理密钥。
- **所有者**：可在本地开发模式改「采用 / 观察 / 淘汰」，写回 `data/` 后提交；也可以把决定告诉 Grok Bot，由研究侧在下一次更新里体现。公开网站上的状态按钮默认隐藏或只展示当前状态，不要做成谁都能改的表单。

重要限制（必须写进 README，并向用户交代）：

- GitHub Pages 若绑定在**公开仓库**，页面和 `data/` 里的灵感内容都可以被公开访问，也可能被搜索引擎收录。这不是「只有拿到链接的同学才能看」的私密空间。
- 不要把 token、密码写进前端代码或仓库。不要为了在公开站上改状态而把 GitHub Token 嵌进浏览器。
- 若以后希望仓库保密、只分享链接，再考虑改用 Cloudflare Pages 等（可从私有仓库发布），不在 V1 范围。

---

## 4. V1 范围（必须做完）

必须有两个主视图：

- **今日**：打开即见今天的一条灵感（主视觉），以及支撑它的今日信号、相关能力判断。
- **灵感库**：浏览全部历史灵感，支持按时间、状态、标签、来源筛选和关键词搜索。

必须支持：

- 读取 `data/inbox/` 中的每日投递（见第 9 节格式）。导入脚本把灵感写成 `data/ideas/` 下的 Markdown，把已处理文件移到 `data/inbox/processed/`，避免重复导入。导入在**构建前或本地命令**中完成，并纳入仓库，而不是依赖云主机运行时写文件。
- 灵感状态字段：`new`（新）、`adopted`（采用）、`watching`（观察）、`rejected`（淘汰），可附一句原因。
- **本地开发模式**下，所有者可改状态；写入该灵感的 Markdown，并追加到 `data/principles/feedback-log.md`。公开的 GitHub Pages 构建只读站点数据。
- `npm run dev` 可本地预览；`npm run build` 产出可发布的静态站点；`npm run import:inbox` 处理投递文件。
- 浅色纸张风格，暖白背景、深墨色文字与青绿强调色，不能做成普通后台或套用常见 AI 紫渐变模板。
- 配置 GitHub Pages + 基于 Actions 的自动发布，README 写清发布后的访问地址如何得到。

V1 不做：完整账号系统、同学协作编辑、在公开前端写回数据、支付、微信官方 API 爬虫、自动发帖、复杂设置页、把网站部署到 Grok Bot 云主机。

---

## 5. 信息架构与页面

### 5.1 今日（默认首页）

从上到下：

1. **日期与一言摘要**：例如「11 月 29 日 · 今日灵感」。
2. **今日灵感主卡片**（页面视觉中心，要大、要像封面/任务简报，而不是列表里的一行）：
   - 标题
   - 一句话定位
   - 服务谁、解决什么痛点、为什么是现在
   - 依赖的当前模型能力，以及「半年后可能因什么变强」（预测必须有明显标注，不能写成既成事实）
   - 最小验证方式、停掉条件
   - 来源证据列表（可点击的真实链接，含日期和已记录的互动数据）
   - 当前状态；仅本地开发模式显示：采用 / 观察 / 淘汰 + 原因输入
3. **今日信号流**：当天吸入的产品、讨论、视频、公众号文章，每条注明来源平台与链接。
4. **能力变化**（若投递中有）：图像 / 视频 / 音频 / 文本 / agent 的「现在能稳定做什么」与「半年赌注」。无数据则不显示该块，不要放占位空状态文案。

若当天还没有投递：展示最近一次灵感，并明确写「今日灵感尚未送达」，不要编造一条假灵感。

### 5.2 灵感库

- 默认按日期倒序。
- 筛选：状态、标签、来源平台（X、YouTube、Hacker News、Product Hunt、GitHub、官方博客、Fun AI Everyday 等）。
- 搜索：标题、正文、标签、来源名称。
- 卡片需一眼看出日期、标题、状态、一句话定位；点击进入灵感详情（与今日主卡片信息结构相同）。
- 布局用杂志/Bento 式网格或时间轴，不要做枯燥的管理后台表格作为主视图（可用紧凑列表作为次要视图切换）。

### 5.3 原则与进化（V1 做最小版）

单独一页或侧栏入口「判断原则」：

- 展示 `data/principles/principles.md` 的当前原则。
- 展示最近反馈（采用/观察/淘汰及原因）。
- V1 不自动改写原则全文；只完整保存反馈，供 Grok 下一次生成时读取。可在页面提示：原则由每日研究侧根据反馈更新。

---

## 6. 视觉与动效（必须炫，但要克制）

目标气质：**纸张质感的编辑型封面**，像一份每天更新的任务简报，而不是 SaaS 仪表盘。

指定方向（不要自行改成通用 AI 风格）：

- 背景：暖白或米白纸面，保留充足留白；动效要慢、低对比，不能抢内容。
- 主色：只用一种强调色——**青绿**配深墨色文字。不要紫、不要彩虹、不要霓虹赛博堆砌。
- 字体：标题用有性格的衬线或高对比展示体，正文用干净无衬线。中文要选本地或开源可商用字体（如「思源宋体 / 思源黑体」组合），不要用无法稳定加载的字体。
- 今日灵感主卡片：大标题、充足留白、封面级层次；来源用小而清晰的引用条，不要堆徽章。
- 状态表现要精致：采用 / 观察 / 淘汰像封缄或印记，不要廉价彩色 pill。
- 动效：页面进入、卡片展开、视图切换使用短而顺的位移与淡入（150–300ms）。不要循环闪烁、不要重 3D 场景、不要粒子爆炸。
- 禁止：紫色光晕、Inter + 玻璃拟态万能模板、神经网络背景图、假数据、无意义的大数字 Metrics、「AI generated」装饰风。

必须同时适配桌面（主场景，约 1280px 以上）和笔记本（1366px）。手机可阅读，但 V1 以桌面为先。默认使用浅色。

---

## 7. 信息源规则（展示与标签）

工作台按来源标签展示投递中的条目，V1 固定包括以下来源（名称不要写错）：

- X
- YouTube
- Hacker News（含 Show HN / Launch HN）
- Product Hunt
- GitHub
- 模型官方博客（OpenAI、Google / DeepMind、Anthropic、xAI、Midjourney、Runway、ElevenLabs 等，按投递字段显示具体站点）
- Reddit（补充源，有则显示）
- 微信公众号：**仅「Fun AI Everyday」**。未得到用户再授权前，不要增加其他公众号源，也不要预留一排空的公众号 logo。

处理原则：

- 所有来源都是**信号**，必须在卡片上注明出处。
- **禁止**把 Fun AI Everyday 或其他媒体的文章改写成「今日灵感」正文。今日灵感是综合判断后的新条目，可以引用这些文章作为证据。
- 链接必须可点击。没有互动数据就留空，不要编造点赞、评分或播放量。
- 「半年后的模型能力」必须带「预测 / 赌注」标注。

---

## 8. 仓库数据（Obsidian 也可打开）

数据随代码一起放在 Git 仓库中，既是站点的内容源，也可在 Obsidian 中打开。

```text
data/
  inbox/                  # Grok 投递的新文件，导入命令处理
    processed/            # 已导入
    examples/             # 示例投递，标明为 example
  ideas/                  # 每条灵感一个 Markdown
    2026-11-29-permission-audit-agent.md
  signals/                # 可选：按日归档信号
    2026-11-29.md
  capabilities/
    latest.md             # 最新能力地图
  principles/
    principles.md         # 当前判断原则
    feedback-log.md       # 所有者反馈流水
```

构建静态站点时，把 `data/ideas/` 等编进前端可用的数据（例如生成 `src/generated/content.ts` 或 `public/content.json`）。公开站点没有服务器端文件系统可写。

灵感文件必须是 **YAML frontmatter + Markdown 正文**。字段如下：

```yaml
---
id: "2026-11-29-permission-audit-agent"
date: "2026-11-29"
title: "只办一件事、过程可查的售后助手"
one_liner: "先做退款/售后这一类边界清晰的任务，每一步授权和失败原因都可看懂。"
status: new          # new | adopted | watching | rejected
status_reason: ""
status_updated_at: ""
tags: ["agent", "trust", "consumer"]
who: "需要频繁处理售后、又不想把邮箱和支付权限全交给通用助手的用户"
pain: "授权打断频繁、商家拒绝接入、失败后无法追责"
why_now: "消费级助手开始办真事，但订票/售后在授权和责任上反复失败"
capabilities_now:
  - "多步工具调用与表单填写"
  - "浏览器/邮件草稿，但不能静默支付"
capabilities_6mo:
  - "更稳的长程任务与商户接口，但仍需把预测标为赌注"
validation: "用 10 个真实售后任务看完成率、中途接管次数、再次授权意愿"
kill_criteria: "完成率低，或用户不愿第二次授权"
sources:
  - platform: "X"
    title: "Muse 英国上线"
    url: "https://example.com"
    date: "2026-11-24"
    metrics: "1730 likes"
---

正文：更完整的推理、证据和与既有灵感的关系。只写已有依据，区分事实与推断。
```

`id` 全局唯一，建议 `YYYY-MM-DD-slug`。导入时若 `id` 已存在则跳过并记录日志，不要覆盖已有的 `status` 和 `status_reason`。

---

## 9. Grok 每日投递格式（接口约定）

日常目标是：**Grok 生成后直接更新到 GitHub Pages 上的网页**，同学刷新即可看到，不必再经过「先放到本地再手工导入」的环节。

约定文件名仍是：

`YYYY-MM-DD-brief.json`

推荐发布链路（V1 按此设计，脚本和 Actions 都要为此准备好）：

1. Grok 在获得仓库写权限后，把当日 JSON 提交到 `data/inbox/`（如暂未接通，可先由本机 Codex 或所有者把文件提交进仓库，但代码和文档必须按自动更新来写）。
2. GitHub Actions 在 `main` 收到推送后自动运行 `import:inbox`、构建静态站点并发布 Pages。
3. 导入后的 Markdown、信号和原则文件一并提交回仓库（可用 Action 的内置 token 在同一 workflow 提交，注意避免循环触发，例如只在 inbox 有新文件时提交）。
4. 公开网址在几分钟内更新。不要依赖任何长期跑在 Grok 云主机上的网页服务。

所有者对灵感的「采用 / 观察 / 淘汰」：V1 可以在本地开发模式写入后推送，或告诉 Grok 后由 Grok 更新对应 Markdown 并推送；两种方式的结果都是网页直接更新。不要在公开前端放可被同学调用的、用于改灵感状态或写回仓库的接口。公开反馈只允许发往下述 FormSubmit 地址，不写回站点数据，也不授予 GitHub 写权限。

在 schema 1.0 中，生成新灵感时请根据证据填写以下三个可选字段。导入后保存在灵感 Markdown 的 YAML frontmatter 中。

| idea 字段 | 类型 | 填写内容 |
| --- | --- | --- |
| `why_generated` | string | 哪些信号促成了这条灵感，以及从信号到产品设想的理由。 |
| `advantages` | string 或 string[] | 产品对目标用户的具体优势。单段文字或逐条短列表均可。 |
| `problem` | string | 产品主要解决的具体问题。缺省时展示 `pain`，两者相同时仅展示一次。 |

今日页与详情页在一句话简介后展示已有判断。旧投递继续有效，缺失的生成理由或产品优势直接省略。

UTF-8，结构如下（V1 按此解析；未知字段忽略，必要字段缺失则导入失败并明确报错，不要猜）：

```json
{
  "schema_version": "1.0",
  "date": "2026-11-29",
  "timezone": "Asia/Shanghai",
  "window": "2026-11-28 09:00 至 2026-11-29 09:00",
  "coverage_notes": "本轮覆盖了 HN、X、GitHub；未覆盖 TikTok。",
  "idea": {
    "id": "2026-11-29-permission-audit-agent",
    "title": "只办一件事、过程可查的售后助手",
    "one_liner": "……",
    "who": "……",
    "pain": "……",
    "why_now": "……",
    "capabilities_now": ["……"],
    "capabilities_6mo": ["……"],
    "validation": "……",
    "kill_criteria": "……",
    "tags": ["agent", "trust"],
    "body_markdown": "……",
    "sources": [
      {
        "platform": "Hacker News",
        "title": "……",
        "url": "https://……",
        "date": "2026-11-28",
        "metrics": "308 points, 119 comments"
      }
    ]
  },
  "signals": [
    {
      "platform": "Fun AI Everyday",
      "title": "……",
      "url": "https://……",
      "date": "2026-11-28",
      "summary": "一句话事实摘要，不要改写成灵感。",
      "metrics": ""
    }
  ],
  "capabilities": {
    "image": { "now": "……", "forecast_6mo": "……" },
    "video": { "now": "……", "forecast_6mo": "……" },
    "audio": { "now": "……", "forecast_6mo": "……" },
    "text": { "now": "……", "forecast_6mo": "……" },
    "agent": { "now": "……", "forecast_6mo": "……" }
  },
  "principles_update": null
}
```

若某日没有值得提出的灵感：Grok 可能不投递，或投递 `"idea": null` 且带 `coverage_notes`。此时只更新信号（如有），首页显示「今日无新灵感」，不得自动生成替代灵感。

schema 1.0 可在顶层附带 `discovered_products` 数组。每个产品包含当日唯一的 `id`、产品名 `name`、主要用途 `what` 和解决的问题 `problem`。可选的 `images` 和 `videos` 均为数组，可以省略或留空。

- 图片条目为 `{ "src": "discoveries/YYYY-MM-DD/demo.webp", "alt": "图片说明" }`。
- YouTube 条目为 `{ "provider": "youtube", "id": "rEcI1MYLdjc", "title": "演示标题" }`。
- 文件视频条目包含 `provider: "file"` 和 `src`，可附带 `poster` 和 `title`。媒体地址可使用 HTTPS 外链或相对于 `public/` 的站内路径。
  - 公开页的站内文件视频必须提供 H.264 + AAC 的 MP4，使用 yuv420p、High@L4.0 或更低、最多 4 个参考帧、偶数宽高，并启用 `+faststart`。不要只提供 WebM/VP9 或 HEVC，也不要用 `ref=16`、高 level 的 veryslow 编码。原片无音轨时补静音 AAC，以便部分 iOS 设备正常播放。
  - 文件播放器必须保留 `controls`、`playsinline`、`webkit-playsinline`。视频在 16:9 盒子内用 `object-fit: contain` 完整显示，避免 cover 裁切及 iOS 黑屏。控件上方不得放置拦截点击的图层。站内媒体路径继续使用 `import.meta.env.BASE_URL` 拼接。

导入时，数组写入 `data/discoveries/YYYY-MM-DD.json` 的 `products` 字段，构建时按日期关联到简报。省略该字段会保留已有的当日产品数据。传入空数组会清空当日产品列表。当天没有产品时，首页直接从灵感进入信号流。

请同时实现 `npm run validate:inbox`，用于检查示例文件是否符合 schema。

在 `data/inbox/examples/` 放 1–2 个真实结构的示例（可用明显的示例数据，并在文件中标明是 example）。本地启动和 Pages 构建都应能展示这些示例，方便先看界面效果。

---

## 10. 技术选型（按此执行，勿擅自换成更大框架）

- Vite + React + TypeScript
- Tailwind CSS
- 动效：`motion`（Framer Motion）
- 站点必须能构建为**纯静态资源**，以便 GitHub Pages 托管
- 构建前把 `data/` 编成前端数据；不要指望 Pages 上有 Node 服务写文件
- 本地 `npm run dev` 可以附加只在本地启用的状态写回（例如仅 `localhost` 可用的小接口），用环境变量区分，生产构建必须关闭
- 不需要数据库。不要上 Next.js（除非能证明仍是静态导出且不增加发布复杂度）、不要上 Electron

常用命令：

- `npm install`
- `npm run dev`：本地预览（所有者可在本机改状态）
- `npm run import:inbox`：导入 `data/inbox/` 投递
- `npm run build`：产出静态站点
- `npm run validate:inbox`：校验投递格式
- `npm run deploy`：可选封装，实际发布以 GitHub Actions 为准

GitHub Actions：在 `main` 推送后安装依赖、校验、构建，并发布到 GitHub Pages。若仓库用 `https://<user>.github.io/<repo>/` 这种项目站点路径，必须正确设置 Vite 的 `base`，否则刷新和资源会 404。

README 写清：如何本地启动、`data/` 含义、如何把 Grok 的每日 JSON 放进仓库并发布、Pages 地址、公开仓库的可见性风险、访客如何提交看法以及所有者如何更新状态。

---

## 11. 交互细节

- 公开站点：所有人都可以浏览和筛选，不能提交状态变更。
- 本地开发模式：采用 / 观察 / 淘汰需要二次确认或至少填写原因（可短到一句话）后再写入。
- 本地写入成功后，今日卡片和灵感库立即更新，并在 `feedback-log.md` 追加一行，格式稳定，例如：
  `2026-11-29 22:10	adopted	2026-11-29-permission-audit-agent	先做售后垂直，验证授权体验`
- 筛选、搜索都是即时更新，无需刷新整页（数据已在静态包中）。
- 外部链接在新标签页打开。
- 不要在公开界面上做「一键生成灵感」。最多在本地提供「重新导入 inbox」。

---

### 访问者反馈与每日生成

今日页、灵感详情和灵感库卡片保留折叠区「对这条灵感的看法」。访客选择「觉得好」或「觉得不好」，可填写原因，在本页提交并查看结果，无需登录 GitHub 或打开新建 Issue 页。未选看法时提示先选择；隐藏字段 `_honey` 有值时不发送；发送期间禁用提交按钮。

表单向 `https://formsubmit.co/ajax/48218a9bc9d7fc276a8793c146358fec` POST JSON，`Content-Type` 和 `Accept` 均为 `application/json`。提交包含 `idea_id`、中文 `verdict`、灵感标题 `title`、可为空的 `reason`、主题 `_subject`（`灵感反馈 · {verdict} · {idea_id}`）和字符串 `_captcha: "false"`。线上提交绑定来源 `https://bearbabyliu.github.io/ai-inspiration-workbench/`，本地 localhost 提交可能失败，这是预期行为。

FormSubmit 将反馈发送到机器人收件箱。例行任务将有效提交创建为 GitHub Issue，使用公共标签 `idea-feedback`，并按看法转换标题、附加标签和正文字段：

| 看法 | Issue 标题 | 附加标签 | 正文 verdict |
| --- | --- | --- | --- |
| 觉得好 | `灵感反馈 · 觉得好 · {idea_id}` | `feedback-good` | `good` |
| 觉得不好 | `灵感反馈 · 觉得不好 · {idea_id}` | `feedback-bad` | `bad` |

Issue 正文依次保留 `idea_id:`、`verdict:`、`title:` 三行，再以 `## 原因（可选）` 单独起段，下一行填写原因。公开主页仅呈现反馈交互，不展示邮箱地址、脚本名、`gh` 步骤或流水线说明。

每日生成按以下顺序在已登录 `gh` 的工作机执行。

1. 在仓库根目录运行 `npm run ingest:feedback`。脚本用 `gh issue list --repo BearBabyLiu/ai-inspiration-workbench --label idea-feedback --state all` 读取开放和关闭的 Issue，核对标题、正文、标签后按 Issue 编号去重，以北京时间追加到 `data/principles/feedback-log.md`。
2. 检查日志差异，有新增反馈时先提交日志。读取更新后的完整日志，包括访问者的判断和原因，再生成当日灵感。
3. 发布工作流仅处理投递、构建和部署。反馈导入只在工作机运行。

## 12. 验收标准

1. 空库构建不报错；导入示例后，本地和构建结果里都能看到封面级今日灵感，灵感库能看到全部示例。
2. 向 `data/inbox/` 再放一份符合 schema 的 JSON，运行导入后出现新灵感，且不覆盖已有状态。
3. 仅在本地开发模式修改状态并填写原因，重启后状态仍在；生产构建中没有可被访客调用的状态写回或仓库写入接口；公开反馈只通过 FormSubmit 在本页提交。
4. 按状态、标签、来源、关键词筛选/搜索结果正确。
5. 无投递日显示「今日灵感尚未送达」或「今日无新灵感」，绝不出现假数据。
6. 视觉符合第 6 节：浅色纸面、青绿强调色、有封面感；不能看起来像通用后台模板。
7. TypeScript 通过，坏 JSON、缺字段会明确报错，不白屏。
8. GitHub Actions 能从 `main` 自动发布；项目站点在子路径下资源与路由正常。把示例数据发布后，用无痕窗口打开公开网址，可浏览且不能改状态。

---

## 13. 实现顺序

1. 初始化仓库与 `data/` 目录结构、schema 类型、示例投递文件、导入命令。
2. 实现静态数据编入与页面：先做今日页和灵感详情，再做灵感库筛选搜索。
3. 本地开发模式的状态写回；确保生产构建对灵感状态只读。
4. 打磨视觉与动效，补 README。
5. 配置 GitHub Actions 与 Pages，按验收标准自测（含子路径和只读），再交付。

---

## 14. 后续（不要在 V1 做，只需在 README 末尾用几行记下）

- 所有者在线改状态（需安全的登录或服务端，绝不能把 token 放到前端）。
- 仓库私有、仅分享链接：可评估 Cloudflare Pages。
- 能力地图独立页、YouTube 嵌入播放、公众号文章卡片更完整的阅读体验。
- 将 `data/` 与用户 Obsidian 库做可选同步。
- 根据 feedback-log 自动建议原则修订（仍由人确认）。
- 公开站点上由所有者安全登录后直接改状态（仍禁止把 token 放到前端）。
