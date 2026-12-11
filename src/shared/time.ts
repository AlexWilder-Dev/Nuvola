// Opening hours and "open now", always in London time whatever the visitor's clock says.

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
export type Day = (typeof DAYS)[number]

/** [opens, closes] in 24h London time; null means closed that day. */
export type Span = [string, string] | null
export type Hours = Record<Day, Span>

/** A dated change to the usual hours (Christmas, a private event). */
export interface Exception {
  date: string // YYYY-MM-DD
  hours: Span
  label: string
}

export interface LondonNow {
  /** YYYY-MM-DD */
  date: string
  day: number
  minutes: number
}

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  weekday: 'long',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function londonNow(at = new Date()): LondonNow {
  const p = Object.fromEntries(fmt.formatToParts(at).map((x) => [x.type, x.value]))
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    day: DAYS.indexOf(p.weekday as Day),
    minutes: Number(p.hour) * 60 + Number(p.minute),
  }
}

const mins = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** 17:00 → 5pm, 11:30 → 11.30am */
export function clock(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}${m ? '.' + String(m).padStart(2, '0') : ''}${h >= 12 && h < 24 ? 'pm' : 'am'}`
}

export const range = (s: [string, string]) => `${clock(s[0])} – ${clock(s[1])}`

/** The date `n` days after a YYYY-MM-DD date. */
export function addDays(date: string, n: number) {
  const d = new Date(date + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** The hours on a given date: a dated exception if there is one, else the usual day. */
export function spanOn(hours: Hours, exceptions: Exception[], date: string, day: number): Span {
  const ex = exceptions.find((e) => e.date === date)
  return ex ? ex.hours : hours[DAYS[day]]
}

export interface Status {
  open: boolean
  /** "Open now · until 10pm" */
  label: string
  /** "Open" / "Closed" */
  word: string
  /** "until 10pm" / "opens 5pm" / "opens Tuesday 12pm" */
  detail: string
}

export function status(hours: Hours, exceptions: Exception[], now: LondonNow): Status {
  const today = spanOn(hours, exceptions, now.date, now.day)
  if (today && now.minutes >= mins(today[0]) && now.minutes < mins(today[1])) {
    const closing = mins(today[1]) - now.minutes <= 45
    const detail = `until ${clock(today[1])}`
    return {
      open: true,
      word: closing ? 'Closing soon' : 'Open now',
      detail,
      label: `${closing ? 'Closing soon' : 'Open now'} · ${detail}`,
    }
  }
  if (today && now.minutes < mins(today[0])) {
    const detail = `opens ${clock(today[0])} today`
    return { open: false, word: 'Closed', detail, label: `Closed · ${detail}` }
  }
  for (let i = 1; i <= 14; i++) {
    const next = spanOn(hours, exceptions, addDays(now.date, i), (now.day + i) % 7)
    if (next) {
      const when = i === 1 ? 'tomorrow' : DAYS[(now.day + i) % 7]
      const detail = `opens ${when} ${clock(next[0])}`
      return { open: false, word: 'Closed', detail, label: `Closed · ${detail}` }
    }
  }
  return { open: false, word: 'Closed', detail: '', label: 'Closed' }
}

const ORDER: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const same = (a: Span, b: Span) => (a?.join() ?? '') === (b?.join() ?? '')

export interface Row {
  days: string
  time: string
  closed: boolean
  includes: Day[]
}

/** Monday-first rows with neighbouring identical days grouped: "Wed – Thu · 5pm – 10pm". */
export function rows(hours: Hours): Row[] {
  const out: Row[] = []
  let start = 0
  for (let i = 1; i <= ORDER.length; i++) {
    if (i < ORDER.length && same(hours[ORDER[start]], hours[ORDER[i]])) continue
    const span = ORDER.slice(start, i)
    const h = hours[span[0]]
    out.push({
      days: span.length === 7 ? 'Every day' : span.length > 1 ? `${span[0].slice(0, 3)} – ${span[span.length - 1].slice(0, 3)}` : span[0],
      time: h ? range(h) : 'Closed',
      closed: !h,
      includes: span,
    })
    start = i
  }
  return out
}

/** One line for where there is no clock yet (the prerendered page): "Tue – Sun · closed Monday". */
export function summary(hours: Hours) {
  const r = rows(hours)
  if (r.length === 1) return `${r[0].days.toLowerCase() === 'every day' ? 'Open every day' : r[0].days} · ${r[0].time}`
  const closed = r.filter((x) => x.closed).flatMap((x) => x.includes)
  const open = ORDER.filter((d) => hours[d])
  const first = open[0]
  const last = open[open.length - 1]
  const contiguous = ORDER.indexOf(last) - ORDER.indexOf(first) + 1 === open.length
  const days = contiguous ? `${first.slice(0, 3)} – ${last.slice(0, 3)}` : open.map((d) => d.slice(0, 3)).join(', ')
  return closed.length ? `Open ${days} · closed ${closed.join(' and ')}` : `Open ${days}`
}

/** Dated changes from today on, soonest first, for a "Christmas hours" list. */
export function coming(exceptions: Exception[], now: LondonNow, withinDays = 45) {
  const end = addDays(now.date, withinDays)
  return exceptions.filter((e) => e.date >= now.date && e.date <= end).sort((a, b) => a.date.localeCompare(b.date))
}

/** 2026-12-25 → "Fri 25 Dec" */
export function shortDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(
    new Date(date + 'T12:00:00Z'),
  )
}

/** For schema.org: 08:00 style spans by day. */
export function specification(hours: Hours) {
  return rows(hours)
    .filter((r) => !r.closed)
    .map((r) => {
      const h = hours[r.includes[0]]!
      return { '@type': 'OpeningHoursSpecification', dayOfWeek: r.includes, opens: h[0], closes: h[1] }
    })
}
