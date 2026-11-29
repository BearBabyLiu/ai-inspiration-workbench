import { Component, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode, FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig, motion } from 'motion/react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  Crosshair,
  Play,
  Layers3,
  Orbit,
  Radio,
  Search,
  SlidersHorizontal,
  Telescope,
  X,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { Instrument } from './Instrument'
import { IdeaFeedback } from './IdeaFeedback'
import { states, verdictLabels } from './types'
import type { Brief, Content, Idea, Product, Status } from './types'
import './style.css'

const base = import.meta.env.BASE_URL
const canWrite =
  import.meta.env.DEV &&
  ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())
const ordered = <T extends { date: string }>(list: T[]) =>
  [...list].sort((a, b) => b.date.localeCompare(a.date))
const detailUrl = (id: string) => '#/ideas/' + encodeURIComponent(id)
const dateLabel = (date: string) => date.replaceAll('-', '.')
function Markdown({ children }: { children: string }) {
  return (
    <div className="markdown">
      <ReactMarkdown
        components={{
          a: ({ children, href }) => (
            <a href={href} target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
function Seal({ status }: { status: Status }) {
  return (
    <span className={'seal ' + status}>
      <span />
      {states[status]}
    </span>
  )
}
function Emblem() {
  return (
    <span className="emblem" aria-hidden="true">
      <Orbit size={28} strokeWidth={1.5} />
    </span>
  )
}
function Header({ page }: { page: string }) {
  return (
    <header>
      <div className="shell header-inner">
        <a href="#/" className="brand">
          <Emblem />
          <span>
            灵感工作台<small>IDEA OBSERVATORY</small>
          </span>
        </a>
        <nav aria-label="主导航">
          {[
            ['today', '#/', '今日灵感', Radio],
            ['library', '#/library', '灵感库', Layers3],
            ['principles', '#/principles', '判断原则', BookOpen],
          ].map(([key, href, label, Icon]) => {
            const NavIcon = Icon as typeof Radio
            return (
              <a
                key={String(key)}
                href={String(href)}
                aria-current={page === key ? 'page' : undefined}
              >
                <NavIcon size={15} />
                {String(label)}
              </a>
            )
          })}
        </nav>
        <div className="header-date">
          <CalendarDays size={14} />
          {dateLabel(today)}
        </div>
      </div>
    </header>
  )
}
function SectionHead({
  title,
  icon,
  aside,
}: {
  title: string
  icon: ReactNode
  aside?: ReactNode
}) {
  return (
    <div className="section-head">
      <h2>
        {icon}
        {title}
      </h2>
      {aside}
    </div>
  )
}
function IdeaFacts({ fields, className }: {
  fields: ReadonlyArray<readonly [string, string | string[] | undefined]>
  className: string
}) {
  return (
    <dl className={className}>
      {fields.filter(([, value]) => value?.length).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>
            {typeof v === 'string' ? (
              v
            ) : (
              <ul>
                {v?.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Hero({
  idea,
  detail = false,
  expanded = false,
  onExpand,
}: {
  idea: Idea
  detail?: boolean
  expanded?: boolean
  onExpand?: () => void
}) {
  return (
    <div className="hero">
      <figure className="hero-art">
        <Instrument />
        <figcaption><span>山海之间</span><i>纸本 · 套色木刻习作</i></figcaption>
      </figure>
      <div className="hero-copy">
        <div className="kicker">
          <span className="short-rule" />{' '}
          {detail ? '研究档案' : idea.date === today ? '今日灵感' : '最近灵感'}{' '}
          <b>/</b> FIELD NOTE
        </div>
        <h2>{idea.title}</h2>
        <p>{idea.one_liner}</p>
        <div className="tags">
          {idea.tags.map((tag) => (
            <span key={tag}># {tag}</span>
          ))}
        </div>
        <div className="hero-actions">
          {!detail && (
            <button
              className="primary"
              aria-expanded={expanded}
              aria-controls="idea-research"
              onClick={onExpand}
            >
              {expanded ? '收起完整灵感' : '阅读完整灵感'}{' '}
              <ChevronDown
                size={16}
                style={{ transform: expanded ? 'rotate(180deg)' : undefined }}
              />
            </button>
          )}
          <Seal status={idea.status} />
        </div>
      </div>
      <div className="hero-foot">
        <span><Crosshair size={13} /> {dateLabel(idea.date)}</span>
        {idea.example && <span>示例灵感</span>}
      </div>
      <div className="judgments">
        {([
          ['为什么生成这个灵感', idea.why_generated],
          ['产品优势', idea.advantages],
          ['主要解决什么问题', idea.problem ?? idea.pain],
        ] as const).map(([label, value]) => value?.length ? (
          <details key={label}>
            <summary>{label}<ChevronDown size={14} /></summary>
            {typeof value === 'string' ? <p>{value}</p> :
              <ul>{value.map((line, index) => <li key={index}>{line}</li>)}</ul>}
          </details>
        ) : null)}
      </div>
      <IdeaFeedback key={idea.id} idea={idea} />
    </div>
  )
}
function mediaUrl(src: string) {
  return /^https?:\/\//i.test(src) ? src : base + src.replace(/^\/+/, '')
}

const youtubePosters: Record<string, string> = {
  oAYuWOJpRbk: 'discoveries/2026-11-29/opencrawl-demo-thumb.jpg',
  yyp3kCm09ok: 'discoveries/2026-11-29/opencrawl-outage-thumb.jpg',
}

type YouTubeAPI = {
  Player: new (host: HTMLElement, options: {
    videoId: string
    playerVars: { playsinline: number }
    events: { onReady: (event: { target: { playVideo(): void } }) => void; onError: () => void }
  }) => { destroy(): void }
}

function YouTubePlate({ id, title, poster }: { id: string; title: string; poster?: string }) {
  const [state, setState] = useState<'poster' | 'loading' | 'ready' | 'error'>('poster')
  const host = useRef<HTMLDivElement>(null)
  const requested = state === 'loading' || state === 'ready'
  useEffect(() => {
    if (!requested || !host.current) return
    const container = host.current
    const mount = document.createElement('div')
    container.append(mount)
    let player: { destroy(): void } | undefined
    let active = true
    const fail = () => { if (active) setState('error') }
    const timeout = window.setTimeout(fail, 10000)
    const start = () => {
      const api = (window as Window & { YT?: YouTubeAPI }).YT
      if (!api?.Player || player) return
      player = new api.Player(mount, {
        videoId: id, playerVars: { playsinline: 1 },
        events: {
          onReady: ({ target }) => {
            if (!active) return
            clearTimeout(timeout)
            const frame = container.querySelector('iframe')
            if (frame) frame.title = title
            setState('ready')
            target.playVideo()
          },
          onError: fail,
        },
      })
    }
    let script = document.querySelector<HTMLScriptElement>('script[data-youtube-player]')
    if (!script) {
      script = document.createElement('script')
      script.dataset.youtubePlayer = ''
      script.src = 'https://www.youtube.com/iframe_api'
      document.head.append(script)
    }
    const timer = window.setInterval(() => {
      start()
      if (player) clearInterval(timer)
    }, 100)
    return () => {
      active = false
      clearInterval(timer)
      clearTimeout(timeout)
      player?.destroy()
      container.replaceChildren()
    }
  }, [requested, id, title])
  return <div className="film">
    <div ref={host} className="film-player" />
    {state !== 'ready' && <div className="film-cover">
      {poster && <img src={mediaUrl(poster)} alt="" onError={e => { e.currentTarget.hidden = true }} />}
      {state === 'error' ? <a href={'https://www.youtube.com/watch?v=' + id} target="_blank" rel="noreferrer">播放器未连接 · 在 YouTube 观看 ↗</a> :
        <button disabled={state === 'loading'} aria-label={'播放 ' + title} onClick={() => setState('loading')}>
          <Play size={16} />{state === 'loading' ? '正在连接…' : '播放演示'}
        </button>}
    </div>}
  </div>
}

function ProductGallery({ product }: { product: Product }) {
  type Plate = { kind: 'image' | 'file' | 'youtube'; src: string; title: string; poster?: string }
  const plates: Plate[] = [
    ...(product.images ?? []).map(image => ({ kind: 'image' as const, src: image.src, title: image.alt })),
    ...(product.videos ?? []).map(video => video.provider === 'youtube'
      ? { kind: 'youtube' as const, src: video.id, title: video.title || product.name,
          poster: youtubePosters[video.id] ?? product.images?.[0]?.src }
      : { kind: 'file' as const, src: video.src, poster: video.poster, title: video.title || product.name }),
  ]
  const [selected, setSelected] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const available = plates.filter(plate => plate.src && !failed.includes(plate.src))
  const plate = available[selected] ?? available[0]
  if (!plate) return null
  const unavailable = () => setFailed(previous => [...previous, plate.src])
  return <div className="gallery">
    {plate.kind === 'image' ? <a href={mediaUrl(plate.src)} target="_blank" rel="noreferrer">
      <img src={mediaUrl(plate.src)} alt={plate.title} loading="lazy" onError={unavailable} />
    </a> : plate.kind === 'file' ? <video key={plate.src} controls playsInline webkit-playsinline="true" preload="metadata"
      src={mediaUrl(plate.src)} poster={plate.poster && mediaUrl(plate.poster)} aria-label={plate.title} onError={unavailable} /> :
      <YouTubePlate key={plate.src} id={plate.src} title={plate.title} poster={plate.poster} />}
    {available.length > 1 && <div className="gallery-tabs" aria-label={product.name + '的媒体'}>
      {available.map((item, i) => <button key={item.src} aria-pressed={item === plate}
        aria-label={item.title} title={item.title} onClick={() => setSelected(i)}>
        {item.kind !== 'image' && <Play aria-hidden="true" size={12} />}
        {item.kind === 'image' ? '图' : '视频'} {i + 1}
      </button>)}
    </div>}
  </div>
}

function ProductCards({ discovery }: Pick<Brief, 'discovery'>) {
  if (!discovery?.products.length) return null
  return (
    <section className="discoveries">
      <SectionHead title={discovery.title} icon={<Telescope />} />
      <div className="product-grid">
        {discovery.products.map(product => (
          <article className="product-card" key={product.id}>
            <ProductGallery product={product} />
            <h3>{product.name}</h3>
            <p>{product.what}</p>
            <details><summary>解决什么问题<ChevronDown size={14} /></summary><p>{product.problem}</p></details>
          </article>
        ))}
      </div>
    </section>
  )
}

function Today({
  data,
  reload,
}: {
  data: Content
  reload: () => Promise<void>
}) {
  const [expanded, setExpanded] = useState(false)
  const briefs = ordered(data.briefs),
    ideas = ordered(data.ideas)
  const realBriefs = briefs.filter((b) => !b.example && b.date <= today)
  const realIdeas = ideas.filter((i) => !i.example && i.date <= today)
  const examplesOnly = !realBriefs.length && !realIdeas.length
  const active = (
    examplesOnly ? briefs.filter((b) => b.example) : realBriefs
  ).find((b) => b.date === today)
  const pool = examplesOnly ? ideas.filter((i) => i.example) : realIdeas
  const latest = active
    ? active.idea_id
      ? pool.find((i) => i.id === active.idea_id)
      : undefined
    : pool[0]
  const shownBriefs = examplesOnly
    ? briefs.filter((b) => b.example)
    : realBriefs
  const brief =
    active ||
    (latest
      ? shownBriefs.find(
          (b) => b.idea_id === latest.id && b.date === latest.date,
        )
      : shownBriefs[0])
  return (
    <>
      <div className="page-intro">
        <div>
          <div className="kicker">
            <span className="short-rule" /> OBSERVATION DESK
          </div>
          <h1>
            今日灵感<span className="title-dot">.</span>
          </h1>
        </div>
        <div className="intro-note">
          <span className="dot" />
          {active
            ? active.idea_id
              ? active.example
                ? '示例灵感'
                : '灵感已送达'
              : '今日无新灵感'
            : '今日灵感尚未送达'}
          {!active && latest && (
            <small>展示最近一次{latest.example ? '示例' : ''}投递</small>
          )}
        </div>
      </div>
      {latest ? (
        <>
          <Hero
            idea={latest}
            expanded={expanded}
            onExpand={() => setExpanded(!expanded)}
          />
          {expanded && (
            <motion.div
              id="idea-research"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Research idea={latest} reload={reload} />
              <a className="permalink" href={detailUrl(latest.id)}>
                打开灵感详情 <ArrowUpRight size={14} />
              </a>
            </motion.div>
          )}
        </>
      ) : (
        <div className="empty-cover">
          <Telescope />
          <h2>{active ? '今日无新灵感' : '等待首份灵感'}</h2>
          <a href="#/library">
            浏览灵感库 <ArrowRight size={15} />
          </a>
        </div>
      )}
      <ProductCards discovery={brief?.discovery} />
    </>
  )
}
function StatusForm({
  idea,
  reload,
}: {
  idea: Idea
  reload: () => Promise<void>
}) {
  const [choice, setChoice] = useState<Status>(
      idea.status === 'new' ? 'watching' : idea.status,
    ),
    [reason, setReason] = useState(''),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState('')
  async function save(e: FormEvent) {
    e.preventDefault()
    if (!reason.trim() || busy) return
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch(base + 'api/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: idea.id,
          status: choice,
          reason: reason.trim(),
        }),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body.error || '写入失败，请重试。')
      }
      await reload()
      setReason('')
      setMessage('状态与反馈已保存。')
    } catch (e) {
      setMessage(e instanceof Error ? e.message : '保存失败。')
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="status-form" onSubmit={save}>
      <h3>更新判断</h3>
      <div className="choices">
        {(['adopted', 'watching', 'rejected'] as Status[]).map((s) => (
          <button
            type="button"
            key={s}
            aria-pressed={choice === s}
            onClick={() => setChoice(s)}
          >
            {choice === s && <Check size={14} />} {states[s]}
          </button>
        ))}
      </div>
      <label>
        判断原因
        <input
          type="text"
          maxLength={500}
          required
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </label>
      <button className="primary" disabled={busy || !reason.trim()}>
        {busy ? '保存中…' : '保存判断'}
      </button>
      <span role="status">{message}</span>
    </form>
  )
}
function Research({
  idea,
  reload,
}: {
  idea: Idea
  reload: () => Promise<void>
}) {
  const fields = [
    ['服务谁', idea.who],
    ['核心痛点', idea.problem && idea.problem.trim() !== idea.pain.trim() ? idea.pain : undefined],
    ['为什么是现在', idea.why_now],
    ['最小验证方式', idea.validation],
    ['停掉条件', idea.kill_criteria],
  ] as const
  return (
    <>
      <div className="detail-grid">
        <section>
          <SectionHead title="研究判断" icon={<Compass />} />
          <IdeaFacts fields={fields} className="facts" />
          {idea.body_markdown && <Markdown>{idea.body_markdown}</Markdown>}
        </section>
        <aside>
          <SectionHead title="判断记录" icon={<BookOpen />} />
          <div className="decision">
            <Seal status={idea.status} />
            {idea.status_updated_at && <small>{idea.status_updated_at}</small>}
            {idea.status_reason && <p>{idea.status_reason}</p>}
          </div>
          {canWrite && <StatusForm key={idea.id} idea={idea} reload={reload} />}
        </aside>
      </div>
    </>
  )
}
function Detail({ idea, reload }: { idea: Idea; reload: () => Promise<void> }) {
  return (
    <>
      <a className="back" href="#/library">
        <ArrowLeft size={15} /> 灵感库
      </a>
      <Hero idea={idea} detail />
      <Research idea={idea} reload={reload} />
    </>
  )
}
function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: [string, string][]
  onChange: (v: string) => void
}) {
  return (
    <label className="select">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{label}</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      <ChevronDown size={14} />
    </label>
  )
}
function Library({ data }: { data: Content }) {
  const [q, Q] = useState(''),
    [state, S] = useState(''),
    [tag, T] = useState(''),
    [from, F] = useState(''),
    [until, U] = useState('')
  const ideas = ordered(data.ideas)
  const options = (values: string[]): [string, string][] =>
    Array.from(new Set(values))
      .sort()
      .map((v) => [v, v])
  const result = ideas.filter(
    (i) =>
      (!state || i.status === state) &&
      (!tag || i.tags.includes(tag)) &&
      (!from || i.date >= from) &&
      (!until || i.date <= until) &&
      [
        i.title,
        i.one_liner,
        i.body_markdown,
        i.who,
        i.pain,
        i.why_now,
        i.validation,
        i.kill_criteria,
        ...i.tags,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  const clear = () => {
    Q('')
    S('')
    T('')
    F('')
    U('')
  }
  return (
    <>
      <div className="page-intro">
        <div>
          <div className="kicker">
            <span className="short-rule" /> RESEARCH ARCHIVE
          </div>
          <h1>
            灵感库<span className="title-dot">.</span>
          </h1>
        </div>
      </div>
      <div className="filters">
        <label className="search">
          <Search size={18} />
          <input
            type="search"
            aria-label="搜索灵感"
            placeholder="搜索标题、正文或标签"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
        </label>
        <div className="filter-row">
          <SlidersHorizontal size={16} />
          <Select
            label="全部状态"
            value={state}
            options={Object.entries(states)}
            onChange={S}
          />
          <Select
            label="全部标签"
            value={tag}
            options={options(ideas.flatMap((i) => i.tags))}
            onChange={T}
          />
          <label className="date-filter">
            从{' '}
            <input
              type="date"
              aria-label="起始日期"
              value={from}
              max={until || undefined}
              onChange={(e) => F(e.target.value)}
            />
          </label>
          <label className="date-filter">
            至{' '}
            <input
              type="date"
              aria-label="结束日期"
              value={until}
              min={from || undefined}
              onChange={(e) => U(e.target.value)}
            />
          </label>
          {(q || state || tag || from || until) && (
            <button className="clear" onClick={clear}>
              <X size={13} />
              重置
            </button>
          )}
        </div>
      </div>
      <div className="results-line">
        <span aria-live="polite">{result.length} 条灵感</span>
        <span>
          按日期倒序 <ArrowDown size={12} />
        </span>
      </div>
      <div className="archive-grid">
        {result.map((i) => (
          <article key={i.id} className="archive-card">
            <a className="archive-link" href={detailUrl(i.id)}>
              <div className="card-top">
                <time>
                  {dateLabel(i.date)}
                  {i.example ? ' · 示例' : ''}
                </time>
                <Seal status={i.status} />
              </div>
              <h2>{i.title}</h2>
              <p>{i.one_liner}</p>
              <div className="archive-bottom">
                <div className="tags">
                  {i.tags.map((t) => (
                    <span key={t}># {t}</span>
                  ))}
                </div>
                <ArrowUpRight size={19} />
              </div>
            </a>
            <IdeaFeedback idea={i} />
          </article>
        ))}
      </div>
      {!result.length && (
        <div className="empty-cover">
          <Search />
          <h2>{ideas.length ? '没有符合条件的灵感' : '灵感库尚未收录条目'}</h2>
          {ideas.length > 0 && (
            <button className="clear" onClick={clear}>
              清除筛选
            </button>
          )}
        </div>
      )}
    </>
  )
}
function Principles({ data }: { data: Content }) {
  return (
    <>
      <div className="page-intro">
        <div>
          <div className="kicker">
            <span className="short-rule" /> RESEARCH PRINCIPLES
          </div>
          <h1>
            判断原则<span className="title-dot">.</span>
          </h1>
        </div>
      </div>
      <div className="detail-grid principles">
        <section>
          <SectionHead title="当前原则" icon={<BookOpen />} />
          {data.principles ? (
            <Markdown>{data.principles}</Markdown>
          ) : (
            <p className="muted">尚未记录判断原则。</p>
          )}
        </section>
        <aside>
          <SectionHead title="最近反馈" icon={<Radio />} />
          {ordered(data.feedback).map((f, i) => (
            <article className="feedback" key={i}>
              <time>{f.date}</time>
              {f.status === 'good' || f.status === 'bad'
                ? <span className="visitor-verdict">{verdictLabels[f.status]}</span>
                : <Seal status={f.status} />}
              <h3>
                <a href={detailUrl(f.id)}>
                  {data.ideas.find((x) => x.id === f.id)?.title || f.id}
                </a>
              </h3>
              <p>{f.reason}</p>
            </article>
          ))}
          {!data.feedback.length && (
            <p className="muted">尚未记录反馈。</p>
          )}
        </aside>
      </div>
    </>
  )
}
class ContentBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <section className="empty-cover" role="alert">
          <h2>灵感文件格式错误</h2>
          <p>请检查投递内容后重新加载。</p>
          <button className="primary" onClick={() => location.reload()}>
            重新加载
          </button>
        </section>
      )
    return this.props.children
  }
}

function App() {
  const [hash, setHash] = useState(location.hash),
    [data, setData] = useState<Content | null>(null),
    [error, setError] = useState('')
  const reload = useCallback(async () => {
    const r = await fetch(base + 'content.json', { cache: 'no-store' })
    if (!r.ok) throw new Error('无法读取灵感数据（' + r.status + '）')
    const d = await r.json()
    if (
      !d ||
      !Array.isArray(d.ideas) ||
      !Array.isArray(d.briefs) ||
      !Array.isArray(d.feedback) ||
      typeof d.principles !== 'string'
    )
      throw new Error('灵感文件格式错误。')
    setData(d)
    setError('')
  }, [])
  const load = useCallback(() => {
    reload().catch((e) =>
      setError(e instanceof Error ? e.message : '数据加载失败。'),
    )
  }, [reload])
  useEffect(load, [load])
  useEffect(() => {
    const listener = () => {
      setHash(location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', listener)
    return () => window.removeEventListener('hashchange', listener)
  }, [])
  const route = hash.replace(/^#\/?/, '')
  const page =
    route === 'library' || route.startsWith('ideas/')
      ? 'library'
      : route === 'principles'
        ? 'principles'
        : 'today'
  const detail = route.startsWith('ideas/')
  const idea = detail
    ? data?.ideas.find((i) => detailUrl(i.id) === hash)
    : undefined
  return (
    <MotionConfig reducedMotion="user">
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        跳至正文
      </a>
      <Header page={page} />
      <main tabIndex={-1} id="main" className="shell">
        <ContentBoundary key={hash}>
          <motion.div
            key={hash}
            initial={{ opacity: 0.1, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.21 }}
          >
            {error ? (
              <div className="empty-cover" role="alert">
                <h2>灵感加载失败</h2>
                <p>{error}</p>
                <button className="primary" onClick={load}>
                  重新加载
                </button>
              </div>
            ) : !data ? (
              <p className="muted">正在读取灵感…</p>
            ) : detail ? (
              idea ? (
                <Detail idea={idea} reload={reload} />
              ) : (
                <div className="empty-cover">
                  <h2>未找到这条灵感</h2>
                  <a href="#/library">返回灵感库</a>
                </div>
              )
            ) : page === 'library' ? (
              <Library data={data} />
            ) : page === 'principles' ? (
              <Principles data={data} />
            ) : (
              <Today data={data} reload={reload} />
            )}
          </motion.div>
        </ContentBoundary>
      </main>
      <footer className="shell">
        <span>
          <Orbit size={14} />
          灵感工作台
        </span>
        <span>AI 创业灵感工作台</span>
      </footer>
    </MotionConfig>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
