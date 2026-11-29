import { useState, type FormEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Idea, Verdict } from './types'
import { verdictLabels } from './types'

export function IdeaFeedback({ idea }: { idea: Idea }) {
  const [reason, setReason] = useState('')
  const [choice, setChoice] = useState<Verdict | null>(null)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || new FormData(event.currentTarget).get('_honey')) return
    if (!choice) {
      setMessage('请先选择你的看法。')
      return
    }
    const verdict = verdictLabels[choice]
    setPending(true)
    setMessage('')
    try {
      const response = await fetch('https://formsubmit.co/ajax/48218a9bc9d7fc276a8793c146358fec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          idea_id: idea.id, verdict, title: idea.title, reason: reason.trim(),
          _subject: `灵感反馈 · ${verdict} · ${idea.id}`, _captcha: 'false', _honey: '',
        }),
      })
      if (!response.ok) throw new Error()
      const result = await response.json()
      if (result?.success !== true && result?.success !== 'true') throw new Error()
      setChoice(null)
      setReason('')
      setMessage('已收到你的反馈，谢谢！')
    } catch {
      setMessage('提交失败，请稍后重试。')
    } finally {
      setPending(false)
    }
  }

  return (
    <details className="idea-feedback">
      <summary>
        <span className="short-rule" />
        对这条灵感的看法
        <ChevronDown size={14} />
      </summary>
      <form className="feedback-note" onSubmit={submit}>
        <input type="hidden" name="_honey" defaultValue="" />
        <div className="feedback-options" role="group" aria-label="你的看法">
          {(['good', 'bad'] as const).map(verdict => (
            <button
              key={verdict}
              type="button"
              aria-pressed={choice === verdict}
              disabled={pending}
              onClick={() => { setChoice(verdict); setMessage('') }}
            >
              {verdictLabels[verdict]}
            </button>
          ))}
        </div>
        <label>
          原因（可选）
          <input
            type="text"
            maxLength={500}
            disabled={pending}
            value={reason}
            onChange={event => { setReason(event.target.value); setMessage('') }}
          />
        </label>
        <button className="feedback-submit" type="submit" disabled={pending}>
          {pending ? '提交中…' : '提交'}
        </button>
        <small role="status">{message}</small>
      </form>
    </details>
  )
}
