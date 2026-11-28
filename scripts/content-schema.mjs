import { parse as parseYaml, stringify as stringifyYaml } from 'yaml'

function requireField(condition, name, expected) {
  if (!condition) throw new Error(`${name}：${expected}`)
}

function object(value, name) {
  requireField(value && typeof value === 'object' && !Array.isArray(value), name, '需要对象')
  return value
}

function string(value, name, empty = false) {
  requireField(typeof value === 'string' && (empty || value.trim()), name, '需要文本')
  return value
}

function date(value, name) {
  string(value, name)
  const instant = new Date(value + 'T00:00:00Z')
  requireField(/^\d{4}-\d\d-\d\d$/.test(value) && !Number.isNaN(+instant) &&
    instant.toISOString().slice(0, 10) === value, name, '需要有效的 YYYY-MM-DD 日期')
  return value
}

function list(value, name, parse) {
  requireField(Array.isArray(value), name, '需要数组')
  return value.map((item, index) => parse(item, `${name}[${index}]`))
}

export function validId(value) {
  return typeof value === 'string' && /^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u.test(value) &&
    Buffer.byteLength(value) <= 220
}

function source(value, name) {
  object(value, name)
  const result = {}
  for (const key of ['platform', 'title', 'url']) result[key] = string(value[key], name + '.' + key)
  let link
  try { link = new URL(result.url) } catch { /* reported with field path below */ }
  requireField(['http:', 'https:'].includes(link?.protocol), name + '.url', '需要 HTTP(S) 链接')
  if (link.hostname === 'mp.weixin.qq.com' || /微信|wechat|公众号/i.test(result.platform)) {
    requireField(result.platform === 'Fun AI Everyday', name + '.platform', '公众号来源仅支持 Fun AI Everyday')
  }
  result.date = date(value.date, name + '.date')
  result.metrics = value.metrics === undefined ? '' : string(value.metrics, name + '.metrics', true)
  return result
}

function ideaFields(value, name) {
  object(value, name)
  requireField(validId(value.id), name + '.id', '需要可用作文件名的唯一标识（文字、数字、连字符或下划线）')
  const result = { id: value.id }
  for (const key of ['title', 'one_liner', 'who', 'pain', 'why_now', 'validation', 'kill_criteria', 'body_markdown']) {
    result[key] = string(value[key], name + '.' + key)
  }
  for (const key of ['why_generated', 'problem']) {
    if (value[key] !== undefined) result[key] = string(value[key], name + '.' + key)
  }
  if (value.advantages !== undefined) {
    result.advantages = Array.isArray(value.advantages)
      ? list(value.advantages, name + '.advantages', string)
      : string(value.advantages, name + '.advantages')
  }
  for (const key of ['tags', 'capabilities_now', 'capabilities_6mo']) {
    result[key] = list(value[key], name + '.' + key, string)
  }
  result.sources = list(value.sources, name + '.sources', source)
  requireField(result.sources.length > 0, name + '.sources', '至少需要一个证据链接')
  return result
}

function mediaPath(value, name) {
  const src = string(value, name)
  if (/^https?:\/\//i.test(src) && URL.canParse(src)) return src
  requireField(!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(src) &&
    !src.includes('\\') && !src.split('/').includes('..') && src === src.trim(), name, '需要站内路径或 HTTP(S) 链接')
  return src
}

export function parseProducts(value, name) {
  const ids = new Set()
  return list(value, name, (product, field) => {
    object(product, field)
    const { id } = product
    requireField(validId(id) && !ids.has(id), field + '.id', '需要当日唯一的产品标识')
    ids.add(id)
    const result = { id }
    for (const key of ['name', 'what', 'problem']) result[key] = string(product[key], field + '.' + key)
    if (product.images !== undefined) result.images = list(product.images, field + '.images', (image, key) => {
      object(image, key)
      return { src: mediaPath(image.src, key + '.src'), alt: string(image.alt, key + '.alt') }
    })
    if (product.videos !== undefined) result.videos = list(product.videos, field + '.videos', (video, key) => {
      object(video, key)
      const { provider } = video
      const item = { provider }
      if (provider === 'youtube') {
        requireField(typeof video.id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(video.id), key + '.id', '需要 YouTube 视频 ID')
        item.id = video.id
      } else {
        requireField(provider === 'file', key + '.provider', '需要 youtube 或 file')
        item.src = mediaPath(video.src, key + '.src')
        if (video.poster !== undefined) item.poster = mediaPath(video.poster, key + '.poster')
      }
      if (video.title !== undefined) item.title = string(video.title, key + '.title')
      return item
    })
    return result
  })
}

export function parseDelivery(value, isExample) {
  object(value, '投递')
  requireField(value.schema_version === '1.0', 'schema_version', '需要字符串 "1.0"')
  const day = date(value.date, 'date')
  const timezone = string(value.timezone, 'timezone')
  try { new Intl.DateTimeFormat('en', { timeZone: timezone }) } catch { throw new Error('timezone：无效的时区') }
  if (isExample) requireField(value.example === true, 'example', '示例需要标注 true')
  if (value.example !== undefined) requireField(typeof value.example === 'boolean', 'example', '需要布尔值')
  const example = value.example === true
  const idea = value.idea === null ? null : {
    ...ideaFields(value.idea, 'idea'), date: day, status: 'new', status_reason: '', status_updated_at: '', example
  }
  const signals = list(value.signals, 'signals', (signal, name) => ({
    ...source(signal, name), summary: string(signal.summary, name + '.summary')
  }))
  const capabilities = {}
  if (idea && value.capabilities != null) {
    object(value.capabilities, 'capabilities')
    for (const key of ['image', 'video', 'audio', 'text', 'agent']) {
      if (!(key in value.capabilities)) continue
      const name = 'capabilities.' + key
      const entry = object(value.capabilities[key], name)
      capabilities[key] = { now: string(entry.now, name + '.now'), forecast_6mo: string(entry.forecast_6mo, name + '.forecast_6mo') }
    }
  }
  const discovery = value.discovered_products === undefined ? undefined : {
    date: day, timezone, title: '今天发现的好产品', products: parseProducts(value.discovered_products, 'discovered_products')
  }
  return { idea, discovery, brief: { date: day, idea_id: idea?.id ?? null, signals, capabilities,
    window: string(value.window, 'window'), coverage_notes: string(value.coverage_notes, 'coverage_notes', !!idea), example } }
}

export function parseMarkdown(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(text.replace(/^\uFEFF/, ''))
  requireField(match, 'Markdown', '缺少 YAML frontmatter')
  return { meta: object(parseYaml(match[1]), 'frontmatter'), body: match[2].trim() }
}

export function markdown(meta, body) {
  return '---\n' + stringifyYaml(meta, { lineWidth: 0 }) + '---\n\n' + body.trim() + '\n'
}

export function parseIdea(text) {
  const { meta, body } = parseMarkdown(text)
  const fields = ideaFields({ ...meta, body_markdown: body }, 'idea')
  requireField(['new', 'adopted', 'watching', 'rejected'].includes(meta.status), 'status', '无效的灵感状态')
  return { ...fields, date: date(meta.date, 'date'), status: meta.status,
    status_reason: string(meta.status_reason ?? '', 'status_reason', true),
    status_updated_at: string(meta.status_updated_at ?? '', 'status_updated_at', true), example: meta.example === true }
}

export function serializeIdea(idea) {
  const { body_markdown, ...meta } = idea
  return markdown(meta, body_markdown)
}
