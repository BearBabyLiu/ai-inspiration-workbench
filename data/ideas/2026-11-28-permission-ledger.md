---
id: 2026-11-28-permission-ledger
title: 给办事 agent 一本可复核的许可账本
one_liner: 把邮件、改约、退款这类代办，变成一份人能看懂、能叫停、能事后对账的许可和动作记录。
who: 已经把工作邮箱或日历交给 AI 助手的小团队负责人，尤其是客服、运营和行政里那些反复代写邮件、改会议或追退款的人。
pain: 通用办事代理要么许可弹窗多到让人放弃，要么被商家或航司直接拒绝；即便接上了官方接口，用户也往往说不清这次到底授权了哪几步。出错之后，通常没有一份能对照原始邮件或日历事件的动作账本。
why_now: 过去一个月里，消费级办事代理、支付助手和官方办公接口同时把权限边界推到了台前。Google 已在 11 月 24 日把 Gmail 和 Calendar 的 MCP 标为正式可用，而且官方工具列表能搜、能读、能写草稿，却不能直接发信。现在缺的不是再接一个应用，而是把「可做、不可做、做了什么」做成用户每天能打开的产品。
validation: 选一个真实团队的邮件工作流，只做「写好回复草稿并排队待人工发送」，不得自动发信。用官方 Gmail MCP 或等价的只读加草稿接口跑 10 个真实任务，记录完成率、中途接管次数、是否出现未确认发送，以及负责人能否在 30 秒内从账本看懂本次许可范围和每一步动作。对照把完整邮箱权限直接交给通用 agent 的做法。
kill_criteria: 若 10 个任务中出现一次未经确认的发送或改约，或查看账本比亲手处理更慢，或超过一半任务因平台或商家拒绝而无法闭环，就停止这个切口。
tags:
  - 权限与审计
  - Agent 工作流
  - 人机协作
capabilities_now:
  - 官方 Gmail MCP 已可搜索、阅读邮件并创建草稿、管理标签，敏感操作走表单确认；文档列出的工具里没有直接发送。
  - 现有模型可以把拟定动作写成人类可读的步骤清单，供人在发送前复核。
capabilities_6mo:
  - 若更多办公和支付接口把禁止项和标准失败码稳定暴露出来，许可账本才有可能自动覆盖改约、退款和订票，而不是只做邮件草稿。
sources:
  - platform: Google
    title: Configure MCP servers in Google Workspace
    url: https://developers.google.com/workspace/guides/configure-mcp-servers
    date: 2026-11-24
    metrics: ""
  - platform: Google
    title: Gmail API：Configure the Gmail MCP server
    url: https://developers.google.com/workspace/gmail/api/guides/configure-mcp-server
    date: 2026-11-24
    metrics: ""
  - platform: Hacker News
    title: Google Workspace MCP servers 讨论
    url: https://news.ycombinator.com/item?id=50653477
    date: 2026-11-26
    metrics: 2026-11-27 08:36–08:45（北京时间）读取：217 分，193 条评论
  - platform: Hacker News
    title: United Airlines 禁止 AI agent 代订机票的讨论
    url: https://news.ycombinator.com/item?id=50458900
    date: 2026-11-11
    metrics: 11 月 25 日专题检索记录：684 分，700 条评论
  - platform: Meta
    title: Introducing Muse in the UK
    url: https://about.fb.com/news/2026/11/introducing-muse-in-the-uk-a-personal-ai-agent-you-control/
    date: 2026-11-24
    metrics: ""
  - platform: X
    title: Muse 英国上线官方帖
    url: https://x.com/Muse/status/2125111851654815995
    date: 2026-11-24
    metrics: 11 月 25 日检索读取：1730 次喜欢，150 次转发，159 条回复，76 次引用
  - platform: BBC
    title: BBC 对 Muse 的手测报道
    url: https://www.bbc.co.uk/news/articles/c9gkld2l38y6o
    date: 2026-11-24
    metrics: ""
  - platform: Hacker News
    title: "Launch HN: Versine"
    url: https://news.ycombinator.com/item?id=50634426
    date: 2026-11-25
    metrics: 11 月 26 日傍晚读取：106 分，105 条评论
  - platform: Anthropic
    title: Claude Install as app
    url: https://claude.com/resources/articles/install-as-app
    date: 2026-11-25
    metrics: ""
date: 2026-11-28
status: new
status_reason: ""
status_updated_at: ""
example: false
---

这条灵感不是要再做一个「什么都能代办」的通用助手。它只做一件事：在 agent 触达真实账户之前，先给出一份人能读懂的许可范围；每一步动作都留下可回到原始邮件或事件的记录；发送、改约、付款这类不可逆操作默认留在人这边。

**已核验的事实是：** Meta Muse 在英国上线后的手测，反复碰到许可请求、商家拒绝和授权不适；United Airlines 禁止 AI agent 代订机票的讨论在 11 月中旬非常密集；Versine 让助手发起转账后，社区立刻问错付怎么追回；Claude 把 Artifacts 装成桌面应用且不预先审查权限；Google Workspace 的官方 Gmail MCP 则把「能写草稿、不能直接发信」写成了产品规格。

**待验证的假设是：** 一份 30 秒能看懂的许可账本，会比反复弹窗或一次性交出全部邮箱权限更让人愿意继续用。半年能力预测是赌注，不是承诺——只有当更多平台提供稳定的禁止项和失败码时，这个账本才值得从邮件草稿扩到改约和退款。
