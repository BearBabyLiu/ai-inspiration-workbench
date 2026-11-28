export const states = {
  new: '新',
  adopted: '采用',
  watching: '观察',
  rejected: '淘汰',
} as const
export type Status = keyof typeof states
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
export type Brief = {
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
  feedback: { date: string; status: Status; id: string; reason: string }[]
}
