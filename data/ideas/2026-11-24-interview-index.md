---
id: 2026-11-24-interview-index
title: 把访谈结论钉回原声
one_liner: 为每条用户反馈保留短录音和上下文，让团队能够重听并纠正理解。
who: 需要共享定性研究材料的小产品团队。
pain: 二手访谈摘要常常丢掉语气和限定条件，回听整段又很费时。
why_now: 语音转录可以提供带时间信息的文本，支持先做人工核验的索引。
validation: 用五段获准分享的录音，测量找到原话的时间和错误引用数。
kill_criteria: 若同事仍需回听整段才能理解结论，就暂停摘要功能。
tags:
  - 音频
  - 用户研究
capabilities_now:
  - 根据带时间信息的转录整理候选片段，研究员确认后发布。
capabilities_6mo:
  - 如果嘈杂环境下的转写更稳，可逐步覆盖线下访谈。
sources:
  - platform: GitHub
    title: OpenAI Whisper · 语音识别项目
    url: https://github.com/openai/whisper
    date: 2026-11-24
    metrics: ""
date: 2026-11-24
status: new
status_reason: ""
status_updated_at: ""
example: true
---

优先验证定位原声是否省时。受访者授权范围决定哪些片段可以进入团队索引。
