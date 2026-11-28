---
id: 2026-11-28-field-notes
title: 让巡检照片，变成可复核的交接单
one_liner: 把散落在工作群里的现场照片，整理成下一班能逐项核对的交接单。
who: 带队巡查多个门店的区域督导，以及接手晚班的店长。
pain: 照片和语音按发送时间堆在群里，晚班很难知道哪个货架还要复查。
why_now: 视觉模型可以同时读取图像和文字指令，先由人确认位置和问题，再交给下一班。
validation: 请两家门店各提供五组获准使用的巡检照片。对照人工交接单，记录漏项和店长修改耗时。
kill_criteria: 若店长逐条核对比直接填写更慢，或关键漏项无法被复核发现，就停止试点。
tags:
  - 视觉理解
  - 零售运营
  - 人机协作
capabilities_now:
  - 从清晰的现场照片提取可见文字，按指定字段整理观察记录。
capabilities_6mo:
  - 如果跨图定位更可靠，同一处问题的前后照片或能自动配对。
sources:
  - platform: OpenAI
    title: Images and vision · 图像输入指南
    url: https://platform.openai.com/docs/guides/images-vision
    date: 2026-11-28
    metrics: ""
date: 2026-11-28
status: new
status_reason: ""
status_updated_at: ""
example: true
---

先限定一种空间和一类问题，例如饮料货架的缺货。每一条待办保留原图编号，让晚班能回到证据。

**待验证假设**是店长愿意核对一份短清单。现有文档支持图像输入，实际门店的识别质量仍需现场测量。
