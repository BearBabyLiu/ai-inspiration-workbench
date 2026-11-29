import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Idea, Verdict } from './types'
import { verdictLabels } from './types'

export function feedbackUrl(idea: Pick<Idea, 'id' | 'title'>, verdict: Verdict, reason: string) {
  const params = new URLSearchParams({
    template: `feedback-${verdict}.md`,
    title: `灵感反馈 · ${verdictLabels[verdict]} · ${idea.id}`,
    body: `idea_id: ${idea.id}\nverdict: ${verdict}\ntitle: ${idea.title.replace(/\s+/g, ' ').trim()}\n\n## 原因（可选）\n${reason.trim()}`,
  })
  return 'https://github.com/BearBabyLiu/ai-inspiration-workbench/issues/new?' + params
}

export function IdeaFeedback({ idea }: { idea: Idea }) {
  const [reason, setReason] = useState('')
  const [choice, setChoice] = useState<Verdict | null>(null)
  return (
    <details className="idea-feedback">
      <summary>
        <span className="short-rule" />
        对这条灵感的看法
        <ChevronDown size={14} />
      </summary>
      <div className="feedback-note">
        <div className="feedback-options" role="group" aria-label="你的看法">
          {(['good', 'bad'] as const).map(verdict => (
            <button
              key={verdict}
              type="button"
              aria-pressed={choice === verdict}
              onClick={() => setChoice(verdict)}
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
            value={reason}
            onChange={event => setReason(event.target.value)}
          />
        </label>
        <small>提交需要一个 GitHub 账号。</small>
        {choice && (
          <a href={feedbackUrl(idea, choice, reason)} target="_blank" rel="noreferrer">
            确认并前往 GitHub
          </a>
        )}
      </div>
    </details>
  )
}
