// A custom inline calendar rather than <input type="datetime-local">: the native control pops
// an OS modal on click. Everything here renders inline in the card.

import { useEffect, useRef, useState } from 'react'
import ScheduleCalendar, { sameDay } from './ScheduleCalendar'
import styles from './Composer.module.css'

interface Props {
  open: boolean
  value: string
  error: string | null
  onOpen: () => void
  onChange: (value: string) => void
  onCancel: () => void
}

function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function parseLocal(value: string): Date | null {
  if (!value) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value)
  if (!m) return null
  return new Date(+m[1]!, +m[2]! - 1, +m[3]!, +m[4]!, +m[5]!, 0, 0)
}

function toTimeInputValue(h: number, m: number): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(h)}:${pad(m)}`
}

function parseTimeInput(s: string): { h: number; m: number } | null {
  const mm = /^(\d{1,2}):(\d{2})$/.exec(s)
  if (!mm) return null
  const h = +mm[1]!
  const m = +mm[2]!
  if (h > 23 || m > 59) return null
  return { h, m }
}

function startOfDay(d: Date): Date {
  const n = new Date(d)
  n.setHours(0, 0, 0, 0)
  return n
}

function nthWeekday(year: number, month0: number, weekday: number, n: number): Date {
  const first = new Date(year, month0, 1)
  const shift = (weekday - first.getDay() + 7) % 7
  return new Date(year, month0, 1 + shift + (n - 1) * 7)
}

const TIME_OPTIONS = [
  { label: 'morning', h: 9, m: 0 },
  { label: 'noon', h: 12, m: 0 },
  { label: 'afternoon', h: 15, m: 0 },
  { label: 'evening', h: 18, m: 0 },
  { label: 'night', h: 21, m: 0 },
] as const

function atTime(d: Date, h: number, m: number): Date {
  const n = new Date(d)
  n.setHours(h, m, 0, 0)
  return n
}

const OCCASIONS: { label: string; forYear: (y: number) => Date }[] = [
  { label: "new year's", forYear: (y) => new Date(y, 0, 1) },
  { label: "galentine's", forYear: (y) => new Date(y, 1, 13) },
  { label: "valentine's day", forYear: (y) => new Date(y, 1, 14) },
  { label: "st. patrick's", forYear: (y) => new Date(y, 2, 17) },
  { label: "april fools'", forYear: (y) => new Date(y, 3, 1) },
  { label: 'may the 4th', forYear: (y) => new Date(y, 4, 4) },
  { label: "mother's day", forYear: (y) => nthWeekday(y, 4, 0, 2) },
  { label: 'best friends day', forYear: (y) => new Date(y, 5, 8) },
  { label: "father's day", forYear: (y) => nthWeekday(y, 5, 0, 3) },
  { label: 'friendship day', forYear: (y) => new Date(y, 6, 30) },
  { label: 'girlfriends day', forYear: (y) => new Date(y, 7, 1) },
  { label: 'dog day', forYear: (y) => new Date(y, 7, 26) },
  { label: 'daughters day', forYear: (y) => new Date(y, 8, 25) },
  { label: 'boyfriend day', forYear: (y) => new Date(y, 9, 3) },
  { label: 'halloween', forYear: (y) => new Date(y, 9, 31) },
  { label: 'thanksgiving', forYear: (y) => nthWeekday(y, 10, 4, 4) },
  { label: 'christmas', forYear: (y) => new Date(y, 11, 25) },
]

function upcomingOccasions(count: number): { label: string; date: Date }[] {
  const now = Date.now()
  const thisYear = new Date().getFullYear()
  return OCCASIONS.map((o) => {
    let date = atTime(o.forYear(thisYear), 9, 0)
    if (date.getTime() <= now) date = atTime(o.forYear(thisYear + 1), 9, 0)
    return { label: o.label, date }
  })
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, count)
}

export default function ScheduleInput({ open, value, error, onOpen, onChange, onCancel }: Props) {
  const selected = parseLocal(value)
  const today = startOfDay(new Date())

  const [view, setView] = useState(() => {
    const seed = selected ?? new Date()
    return { year: seed.getFullYear(), month: seed.getMonth() }
  })

  const [time, setTime] = useState<{ h: number; m: number }>(() =>
    selected ? { h: selected.getHours(), m: selected.getMinutes() } : { h: 9, m: 0 },
  )
  const toggle = useRef<HTMLButtonElement>(null)
  const title = useRef<HTMLSpanElement>(null)
  const wasOpen = useRef(open)
  useEffect(() => {
    if (open === wasOpen.current) return
    wasOpen.current = open
    if (open) title.current?.focus()
    else toggle.current?.focus()
  }, [open])
  if (!open) {
    return (
      <section className={styles.schedule}>
        <button type="button" ref={toggle} className={styles.scheduleToggle} onClick={onOpen}>
          choose when it opens
        </button>
      </section>
    )
  }

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const dayChips = [
    {
      label: 'today',
      active: selected != null && sameDay(selected, today),
      // Only dead once every slot today has passed. Before that, clicking it bumps the time forward.
      disabled: soonestSlot(today) == null,
      onClick: () => pickDayDate(today),
    },
    {
      label: 'tomorrow',
      active: selected != null && sameDay(selected, tomorrow),
      disabled: false,
      onClick: () => pickDayDate(tomorrow),
    },
  ]
  const occasionChips = upcomingOccasions(4).map((o) => ({
    label: o.label,
    active: value === toLocalInputValue(o.date),
    disabled: false,
    onClick: () => pickPreset(o.date),
  }))
  const presetChips = [...dayChips, ...occasionChips]

  function soonestSlot(d: Date): { h: number; m: number } | null {
    const nowMs = Date.now()
    for (const t of TIME_OPTIONS) {
      if (atTime(d, t.h, t.m).getTime() > nowMs) return { h: t.h, m: t.m }
    }
    return null
  }

  // Keep the current time of day, but if that lands in the past (only possible on today), move to
  // the next slot that hasn't gone.
  function pickDayDate(d: Date) {
    let { h, m } = time
    if (atTime(d, h, m).getTime() <= Date.now()) {
      const slot = soonestSlot(d)
      if (!slot) return
      h = slot.h
      m = slot.m
    }
    setTime({ h, m })
    onChange(toLocalInputValue(atTime(d, h, m)))
    setView({ year: d.getFullYear(), month: d.getMonth() })
  }

  function pickPreset(date: Date) {
    onChange(toLocalInputValue(date))
    setView({ year: date.getFullYear(), month: date.getMonth() })
    setTime({ h: date.getHours(), m: date.getMinutes() })
  }

  function pickTime(h: number, m: number) {
    setTime({ h, m })
    // Anchor the time to the chosen day, or to today when none is picked, so setting a time alone
    // still produces a datetime. If today's moment has already passed, roll to tomorrow.
    const base = selected ?? new Date()
    let next = new Date(base.getFullYear(), base.getMonth(), base.getDate(), h, m)
    if (!selected && next.getTime() <= Date.now()) {
      next = new Date(next.getFullYear(), next.getMonth(), next.getDate() + 1, h, m)
    }
    onChange(toLocalInputValue(next))
    setView({ year: next.getFullYear(), month: next.getMonth() })
  }

  function pickExactTime(input: string) {
    const parsed = parseTimeInput(input)
    if (parsed) pickTime(parsed.h, parsed.m)
  }

  return (
    <section className={styles.schedule}>
      <div className={styles.scheduleBlock}>
        <div className={styles.scheduleHead}>
          <span ref={title} tabIndex={-1} aria-describedby="schedule-access" className={styles.scheduleTitle}>
            when should it open?
          </span>
          <button type="button" className={styles.scheduleClear} onClick={onCancel}>
            cancel schedule
          </button>
        </div>

        <p id="schedule-access" className={styles.scheduleSummary}>
          You share the link yourself. The envelope opens at the time you choose, but anyone with the link can
          access the note earlier.
        </p>
        <div className={styles.schedulePresets}>
          {presetChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              disabled={chip.disabled}
              className={`${styles.presetChip} ${chip.active ? styles.presetChipActive : ''}`}
              aria-pressed={chip.active}
              onClick={chip.onClick}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <ScheduleCalendar
          today={today}
          selected={selected}
          view={view}
          onViewChange={setView}
          onPick={pickDayDate}
        />

        <div className={styles.scheduleTimeRow}>
          <span className={styles.scheduleAt}>at</span>
          <div className={styles.schedulePresets}>
            {TIME_OPTIONS.map((t) => {
              const active = t.h === time.h && t.m === time.m
              // On today, grey out times that have already passed. They could only make a past datetime.
              const past =
                selected != null &&
                sameDay(selected, today) &&
                atTime(selected, t.h, t.m).getTime() <= Date.now()
              return (
                <button
                  key={t.label}
                  type="button"
                  disabled={past}
                  className={`${styles.presetChip} ${active ? styles.presetChipActive : ''}`}
                  aria-pressed={active}
                  onClick={() => pickTime(t.h, t.m)}
                >
                  {t.label}
                </button>
              )
            })}
          </div>
        </div>

        <label className={styles.scheduleExact}>
          <span className={styles.scheduleAt}>or exact</span>
          <input
            type="time"
            className={styles.scheduleTimeInput}
            value={toTimeInputValue(time.h, time.m)}
            min={
              selected != null && sameDay(selected, today)
                ? toTimeInputValue(new Date().getHours(), new Date().getMinutes())
                : undefined
            }
            onChange={(e) => pickExactTime(e.target.value)}
            aria-label="exact time"
            aria-invalid={!!error}
            aria-describedby={error ? 'schedule-error' : undefined}
          />
        </label>

        {selected && !error && (
          <p role="status" className={styles.scheduleSummary}>
            opens{' '}
            {selected.toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}{' '}
            ·{' '}
            {selected.toLocaleTimeString(undefined, {
              hour: 'numeric',
              minute: '2-digit',
              timeZoneName: 'short',
            })}
          </p>
        )}

        {error && (
          <p id="schedule-error" className={styles.scheduleErrorText} role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  )
}
