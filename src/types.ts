export const states = {
  new: '新',
  adopted: '采用',
  watching: '观察',
  rejected: '淘汰',
} as const
export type Status = keyof typeof states
export const verdictLabels = { good: '觉得好', bad: '觉得不好' } as const
export type Verdict = keyof typeof verdictLabels
export type Source = {
  platform: string
  title: string
  url: string
  date: string
  metrics?: string
  summary?: string
}
export type Idea = {
  id: string
  date: string
  title: string
  one_liner: string
  who: string
  why_generated?: string
  advantages?: string | string[]
  problem?: string
  pain: string
  why_now: string
  capabilities_now: string[]
  capabilities_6mo: string[]
  validation: string
  kill_criteria: string
  tags: string[]
  sources: Source[]
  body_markdown: string
  status: Status
  status_reason: string
  status_updated_at: string
  example: boolean
}
export type Product = {
  id: string
  name: string
  what: string
  problem: string
  images?: { src: string; alt: string }[]
  videos?: (
    | { provider: 'youtube'; id: string; title?: string }
    | { provider: 'file'; src: string; poster?: string; title?: string }
  )[]
}
export type Brief = {
  discovery?: { title: string; products: Product[] }
  date: string
  idea_id: string | null
  signals: Source[]
  capabilities: Record<string, { now: string; forecast_6mo: string }> | null
  window: string
  coverage_notes: string
  example: boolean
}
export type Content = {
  ideas: Idea[]
  briefs: Brief[]
  principles: string
  feedback: { date: string; status: Exclude<Status, 'new'> | Verdict; id: string; reason: string }[]
}
