---
id: 2026-11-26-release-review
title: 给每条发布说明找到原始改动
one_liner: 从合并记录生成带出处的更新摘要，交给产品经理做最后一次核对。
who: 每周整理客户更新邮件的小型软件团队。
pain: 发布说明要在多个 PR 间来回核对，内部重构容易被误写为用户可见功能。
why_now: 合并记录已有结构化入口，可以先缩小检索范围，再让模型拟稿。
validation: 选择三次已发布版本，盲评草稿漏项、错误承诺和校对时间。
kill_criteria: 若事实核查耗时持续高于手工整理，就停掉自动起草。
tags:
  - 开发工具
  - 文本判断
capabilities_now:
  - 按给定变更描述生成短摘要，并保留输入提供的链接。
capabilities_6mo:
  - 如果对跨文件改动的理解改善，可能更容易识别面向用户的行为变化。
sources:
  - platform: GitHub
    title: GitHub REST API · Pull requests
    url: https://docs.github.com/en/rest/pulls/pulls
    date: 2026-11-26
    metrics: ""
date: 2026-11-26
status: new
status_reason: ""
status_updated_at: ""
example: true
---

只处理已合并的改动。缺少验收说明时标记待确认，保留人工定稿。
