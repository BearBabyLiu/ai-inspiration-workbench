import { createHash, randomUUID } from 'node:crypto'
import { link, lstat, mkdir, readFile, realpath, rename, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { parseDocument } from 'yaml'

const journalName = '.status-transaction.local'
const statuses = new Set(['adopted', 'watching', 'rejected'])

class RequestError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function checkOrigin(request) {
  const { host, origin } = request.headers
  const peer = request.socket.remoteAddress
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(peer) ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host ?? '') ||
      origin !== (request.socket.encrypted ? 'https://' : 'http://') + host) {
    throw new RequestError(403, '请从本机开发页面提交反馈。')
  }
}

async function readBody(request) {
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new RequestError(415, '请提交 JSON 数据。')
  }
  let size = 0
  const chunks = []
  for await (const chunk of request) {
    size += chunk.length
    if (size > 8192) throw new RequestError(413, '请求内容过长。')
    chunks.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString())
  } catch {
    throw new RequestError(400, 'JSON 格式有误。')
  }
}

async function readRegular(path) {
  try {
    if (!(await lstat(path)).isFile()) throw new Error('Expected a regular file: ' + path)
    return await readFile(path, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

async function replaceFile(path, contents, exclusive = false) {
  const temporary = join(dirname(path), '.' + randomUUID() + '.local')
  await writeFile(temporary, contents, { flag: 'wx' })
  try {
    if (exclusive) await link(temporary, path)
    else await rename(temporary, path)
  } finally {
    await unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error })
  }
}

function digest(value) {
  return value === null ? null : createHash('sha256').update(value).digest('hex')
}

function shanghaiMinute(date) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(date)
}

// Edit the original YAML document so owner annotations and the Markdown body survive.
function updateMarkdown(text, changes) {
  const match = /^(\uFEFF?---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/.exec(text)
  if (!match) throw new Error('Missing Markdown frontmatter')
  const document = parseDocument(match[2])
  if (document.errors.length) throw document.errors[0]
  for (const [key, value] of Object.entries(changes)) document.set(key, value)
  const newline = match[1].endsWith('\r\n') ? '\r\n' : '\n'
  const yaml = document.toString({ lineWidth: 0 }).trimEnd().replaceAll('\n', newline)
  return match[1] + yaml + match[3] + text.slice(match[0].length)
}

export async function createLocalMiddleware(root, base) {
  const { readContent, serializeIdea, validId } = await import('./content.mjs')
  const data = join(await realpath(root), 'data')
  const journal = join(data, journalName)
  const feedback = join(data, 'principles', 'feedback-log.md')
  const ideaFile = id => join(data, 'ideas', id + '.md')

  async function checkDirectories() {
    for (const directory of [data, dirname(feedback), join(data, 'ideas')]) {
      // A fresh checkout of an empty collection has no Git-tracked directories.
      await mkdir(directory).catch(error => { if (error.code !== 'EEXIST') throw error })
      if (await realpath(directory) !== directory) throw new Error('Unexpected data directory: ' + directory)
    }
  }

  // Replay interrupted writes, preserving any external edits made after the interruption.
  async function recover() {
    await checkDirectories()
    const pending = await readRegular(journal)
    if (pending === null) return
    const tx = JSON.parse(pending)
    if (!validId(tx.id) || !Number.isSafeInteger(tx.pid) || tx.pid < 1) throw new Error('Invalid status transaction')
    if (tx.pid !== process.pid) {
      try {
        process.kill(tx.pid, 0)
        throw new RequestError(409, '另一个开发服务正在保存反馈，请稍后重试。')
      } catch (error) {
        if (error.code !== 'ESRCH') throw error
      }
    }
    const ideaPath = ideaFile(tx.id)
    const currentIdea = await readRegular(ideaPath)
    const currentLog = await readRegular(feedback)
    const logApplied = digest(currentLog) === tx.logAfter
    if ((currentIdea !== tx.markdown && digest(currentIdea) !== tx.ideaBefore) ||
        (!logApplied && digest(currentLog) !== tx.logBefore)) {
      throw new Error('Data changed during an unfinished status update. Inspect ' + journal)
    }
    if (currentIdea !== tx.markdown) await replaceFile(ideaPath, tx.markdown)
    if (!logApplied) await replaceFile(feedback, (currentLog ?? '') + tx.append)
    await unlink(journal)
  }

  async function save(body) {
    const { id, status, reason } = body ?? {}
    if (typeof id !== 'string' || !validId(id) || !statuses.has(status) ||
        typeof reason !== 'string' || !reason.trim() || reason.length > 500 || /[\x00-\x1F\x7F\u2028\u2029]/.test(reason)) {
      throw new RequestError(400, '请选择有效状态，并填写 1 至 500 字的单行原因。')
    }
    await recover()
    const idea = (await readContent(root)).ideas.find(entry => entry.id === id)
    if (!idea) throw new RequestError(404, '未找到该灵感。')
    const note = reason.trim()
    if (idea.status === status && idea.status_reason === note) return
    const before = await readRegular(ideaFile(id))
    const log = await readRegular(feedback)
    const now = new Date()
    const changes = { status, status_reason: note, status_updated_at: now.toISOString() }
    const markdown = before === null ? serializeIdea({ ...idea, ...changes }) : updateMarkdown(before, changes)
    const append = (log && !log.endsWith('\n') ? '\n' : '') + [shanghaiMinute(now), status, id, note].join('\t') + '\n'
    await replaceFile(journal, JSON.stringify({
      pid: process.pid, id, markdown, ideaBefore: digest(before), append, logBefore: digest(log), logAfter: digest((log ?? '') + append),
    }), true).catch(error => {
      if (error.code === 'EEXIST') throw new RequestError(409, '另一个开发服务正在保存反馈，请稍后重试。')
      throw error
    })
    await recover()
  }

  await recover()
  let queue = Promise.resolve()
  return async (request, response, next) => {
    const path = request.url?.split('?')[0]
    if (path !== base + 'content.json' && path !== base + 'api/status') return next()
    response.setHeader('Content-Type', 'application/json; charset=utf-8')
    response.setHeader('Cache-Control', 'no-store')
    try {
      if (path === base + 'content.json' && request.method === 'GET') {
        await queue
        response.end(JSON.stringify(await readContent(root)))
      } else if (path === base + 'api/status' && request.method === 'POST') {
        checkOrigin(request)
        const body = await readBody(request)
        const result = queue.then(() => save(body))
        queue = result.catch(() => {})
        await result
        response.end(JSON.stringify({ ok: true }))
      } else {
        throw new RequestError(405, '请求方法不受支持。')
      }
    } catch (error) {
      if (!(error instanceof RequestError)) console.error('[local library]', error)
      response.statusCode = error instanceof RequestError ? error.status : 500
      response.end(JSON.stringify({ error: error instanceof RequestError ? error.message : '本地数据读写失败，请查看开发服务日志。' }))
    }
  }
}
