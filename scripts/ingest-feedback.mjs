import { execFileSync } from 'node:child_process'
import { appendFile, readFile } from 'node:fs/promises'
import { validId } from './content-schema.mjs'

const repo = 'BearBabyLiu/ai-inspiration-workbench'
const logPath = 'data/principles/feedback-log.md'
const shanghai = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

function fetchIssues(args) {
  for (let limit = 100; ; limit *= 2) {
    const output = execFileSync('gh', ['issue', 'list', '--repo', repo, ...args,
      '--state', 'all', '--limit', String(limit),
      '--json', 'number,title,body,labels,author,createdAt'], {
      encoding: 'utf8', maxBuffer: 128 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'],
    })
    const issues = JSON.parse(output)
    if (issues.length < limit) return issues
  }
}

function listIssues() {
  const byNumber = new Map()
  for (const issue of [
    ...fetchIssues(['--label', 'idea-feedback']),
    ...fetchIssues(['--search', '灵感反馈 in:title']),
  ]) byNumber.set(issue.number, issue)
  return [...byNumber.values()]
}

function field(body, name) {
  const match = new RegExp('^' + name + ':\\s*(.*)$', 'm').exec(body)
  return match ? match[1].trim() : ''
}

function parseIssue(issue) {
  const title = /^灵感反馈 · (觉得好|觉得不好) · (.+)$/u.exec(String(issue.title || '').trim())
  const body = String(issue.body || '').replace(/\r\n/g, '\n')
  const id = field(body, 'idea_id')
  const verdict = field(body, 'verdict')
  const ideaTitle = field(body, 'title')
  const reasonBlock = /## 原因（可选）\s*([\s\S]*)/u.exec(body)
  if (!title) return
  const label = verdict === 'good' ? '觉得好' : verdict === 'bad' ? '觉得不好' : ''
  const labels = (issue.labels || []).map(entry => entry.name)
  if (!validId(id) || (verdict !== 'good' && verdict !== 'bad') || !ideaTitle || !label) return
  if (title[1] !== label || title[2] !== id) return
  if (labels.includes(verdict === 'good' ? 'feedback-bad' : 'feedback-good')) return
  const reason = (reasonBlock ? reasonBlock[1] : '').replace(/\s+/gu, ' ').trim()
  const author = issue.author?.login ? ' @' + issue.author.login : ''
  const description = '#' + issue.number + author + ' ' + label + (reason ? '：' + reason : '')
  return [shanghai.format(new Date(issue.createdAt)), verdict, id, description].join('\t')
}

async function ingest() {
  const issues = listIssues().sort((a, b) => a.number - b.number)
  const log = await readFile(logPath, 'utf8')
  const seen = new Set(Array.from(log.matchAll(/^[^	\n]+\t(?:good|bad)\t[^	\n]+\t#(\d+) /gm), m => Number(m[1])))
  const lines = []
  for (const issue of issues) {
    if (seen.has(issue.number)) continue
    const line = parseIssue(issue)
    if (!line) {
      console.warn('跳过 #' + issue.number + '：请核对反馈标题、正文和标签。')
      continue
    }
    lines.push(line)
    seen.add(issue.number)
  }
  if (lines.length) {
    const separator = log && !log.endsWith('\n') ? '\n' : ''
    await appendFile(logPath, separator + lines.join('\n') + '\n')
  }
  console.log(`读取 ${issues.length} 条 Issue，新增 ${lines.length} 条反馈。`)
}

ingest().catch(error => { console.error(error.message); process.exitCode = 1 })
