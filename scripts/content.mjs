import { createHash, randomUUID } from 'node:crypto'
import { link, mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { markdown, parseDelivery, parseIdea, parseMarkdown, parseProducts, serializeIdea } from './content-schema.mjs'
export { parseIdea, serializeIdea, validId } from './content-schema.mjs'

async function optional(operation, fallback) {
  try { return await operation } catch (error) {
    if (error.code === 'ENOENT') return fallback
    throw error
  }
}

async function entries(directory, extension) {
  const items = await optional(readdir(directory, { withFileTypes: true }), [])
  return items.filter(item => item.isFile() && item.name.endsWith(extension))
    .map(item => path.join(directory, item.name)).sort()
}

async function fromFile(filename, parse) {
  try { return parse(await readFile(filename, 'utf8')) } catch (error) {
    throw new Error(filename + ' — ' + error.message, { cause: error })
  }
}

async function deliveries(directory, example) {
  const output = []
  for (const file of await entries(directory, '.json')) {
    output.push(await fromFile(file, text => {
      const data = parseDelivery(JSON.parse(text.replace(/^\uFEFF/, '')), example)
      if (path.basename(file) !== data.brief.date + '-brief.json') throw new Error('文件名需要与 date 匹配：YYYY-MM-DD-brief.json')
      return { ...data, file, text }
    }))
  }
  return output
}

function byDate(a, b) { return b.date.localeCompare(a.date) }

export async function readContent(root = process.cwd()) {
  const data = path.join(root, 'data')
  const examples = await deliveries(path.join(data, 'inbox/examples'), true)
  const ideas = new Map()
  const briefs = new Map()
  for (const { idea, brief, discovery } of examples) {
    if (idea) ideas.set(idea.id, idea)
    briefs.set(brief.date, { ...brief, discovery })
  }
  for (const file of await entries(path.join(data, 'ideas'), '.md')) {
    const idea = await fromFile(file, parseIdea)
    if (path.basename(file) !== idea.id + '.md') throw new Error(file + ' — 文件名需要与 id 匹配')
    ideas.set(idea.id, idea)
  }
  for (const file of await entries(path.join(data, 'signals'), '.md')) {
    const brief = await fromFile(file, text => parseMarkdown(text).meta)
    briefs.set(brief.date, brief)
  }
  for (const file of await entries(path.join(data, 'discoveries'), '.json')) {
    const discovery = await fromFile(file, text => {
      const { date, title, products } = JSON.parse(text)
      if (path.basename(file) !== date + '.json') throw new Error('文件名需要与 date 匹配')
      if (typeof title !== 'string' || !title.trim()) throw new Error('缺少产品区标题')
      return { date, title, products: parseProducts(products, 'products') }
    })
    const brief = briefs.get(discovery.date)
    if (brief) brief.discovery = discovery
  }
  const principles = await optional(readFile(path.join(data, 'principles/principles.md'), 'utf8'), '')
  const log = await optional(readFile(path.join(data, 'principles/feedback-log.md'), 'utf8'), '')
  const feedback = log.split(/\r?\n/).flatMap(line => {
    const [date, status, id, ...reason] = line.split('\t')
    if (!id || !['adopted', 'watching', 'rejected', 'good', 'bad'].includes(status)) return []
    return [{ date, status, id, reason: reason.join('\t') }]
  }).reverse()
  return { ideas: [...ideas.values()].sort(byDate), briefs: [...briefs.values()].sort(byDate), principles, feedback }
}

async function atomicWrite(target, text, createOnly = false) {
  await mkdir(path.dirname(target), { recursive: true })
  const temp = target + '.' + randomUUID() + '.tmp'
  try {
    await writeFile(temp, text, { flag: 'wx' })
    if (createOnly) await link(temp, target)
    else await rename(temp, target)
    return true
  } catch (error) {
    if (createOnly && error.code === 'EEXIST') return false
    throw error
  } finally { await optional(unlink(temp)) }
}

function signalsMarkdown(brief) {
  const lines = ['# ' + brief.date + ' 信号', '', brief.coverage_notes]
  for (const signal of brief.signals) {
    lines.push('', '## ' + signal.title, '', signal.summary, '', signal.platform + ' · ' + signal.url)
  }
  return markdown(brief, lines.join('\n'))
}

async function archive(delivery, processed) {
  const file = path.join(processed, path.basename(delivery.file))
  const original = await optional(readFile(file, 'utf8'), null)
  const distinct = original !== null && original !== delivery.text
  const hash = distinct ? createHash('sha256').update(delivery.text).digest('hex').slice(0, 16) : ''
  const target = distinct ? file.slice(0, -5) + '-' + hash + '.json' : file
  if (original !== delivery.text) {
    const created = await atomicWrite(target, delivery.text, true)
    if (!created && await readFile(target, 'utf8') !== delivery.text) throw new Error(target + ' — 已有不同投递，请重试')
  }
  if (await readFile(delivery.file, 'utf8') !== delivery.text) throw new Error(delivery.file + ' — 导入期间内容已改变，请重试')
  await unlink(delivery.file)
}

async function importInbox(root, pending) {
  const data = path.join(root, 'data')
  // Resolve repeated IDs against existing Markdown and earlier days in this batch.
  const datesById = new Map()
  for (const delivery of pending) {
    const { idea, brief } = delivery
    if (idea) {
      if (!datesById.has(idea.id)) {
        const target = path.join(data, 'ideas', idea.id + '.md')
        const old = await optional(readFile(target, 'utf8'), null)
        datesById.set(idea.id, old === null ? idea.date : parseIdea(old).date)
      }
      if (datesById.get(idea.id) !== brief.date) {
        console.log('跳过历史 id ' + idea.id + '，仅导入当天信号')
        delivery.idea = null
        brief.idea_id = null
        brief.capabilities = {}
      }
    }
    const file = path.join(data, 'signals', brief.date + '.md')
    const old = await optional(readFile(file, 'utf8'), null)
    if (!old) continue
    const prior = parseMarkdown(old).meta
    if (!prior.example && prior.idea_id && brief.idea_id && prior.idea_id !== brief.idea_id) {
      throw new Error(brief.date + ' — 已存在另一条正式灵感 ' + prior.idea_id)
    }
    if (!prior.example && brief.example || prior.idea_id && !brief.idea_id && !prior.example) {
      throw new Error(brief.date + ' — 新投递与已有正式简报冲突')
    }
  }
  for (const delivery of pending) {
    const { idea, brief } = delivery
    if (idea) {
      const target = path.join(data, 'ideas', idea.id + '.md')
      const created = await atomicWrite(target, serializeIdea(idea), true)
      console.log(`${created ? '已导入' : '跳过已有 id，保留状态'} ${idea.id}`)
    }
    await atomicWrite(path.join(data, 'signals', brief.date + '.md'), signalsMarkdown(brief))
    // Update the latest map before moving the delivery so a failed write can be retried.
    const latest = path.join(data, 'capabilities/latest.md')
    if (Object.keys(brief.capabilities).length) {
      const previous = await optional(readFile(latest, 'utf8'), null)
      const meta = previous ? parseMarkdown(previous).meta : null
      if (!meta || meta.example && !brief.example || !!meta.example === brief.example && meta.date <= brief.date) {
        const sections = Object.entries(brief.capabilities).map(([key, value]) =>
          '## ' + key + '\n\n当前：' + value.now + '\n\n半年预测：' + value.forecast_6mo)
        await atomicWrite(latest, markdown({ date: brief.date, example: brief.example },
          '# 能力地图\n\n' + sections.join('\n\n')))
      }
    }
    if (delivery.discovery) {
      await atomicWrite(path.join(data, 'discoveries', brief.date + '.json'), JSON.stringify(delivery.discovery, null, 2) + '\n')
    }
    await archive(delivery, path.join(data, 'inbox/processed'))
  }
  console.log('已处理投递 ' + pending.length + ' 份')
}

async function main(command) {
  const root = process.cwd()
  const inbox = path.join(root, 'data/inbox')
  if (command === 'validate' || command === 'import') {
    const examples = await deliveries(path.join(inbox, 'examples'), true)
    const pending = await deliveries(inbox, false)
    if (command === 'validate') console.log(`校验通过：${pending.length} 份待处理投递，${examples.length} 份示例`)
    else await importInbox(root, pending)
  } else if (command === 'build') {
    const content = await readContent(root)
    await atomicWrite(path.join(root, 'public/content.json'), JSON.stringify(content) + '\n')
    console.log(`静态内容已生成：${content.ideas.length} 条灵感，${content.briefs.length} 份简报`)
  } else throw new Error('使用 node scripts/content.mjs validate|import|build')
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv[2]).catch(error => { console.error(error.message); process.exitCode = 1 })
}
