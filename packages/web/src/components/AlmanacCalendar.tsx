import { memo, useState } from 'react'
import type { FlowerSpec } from '../garden'
import type { AlmanacGarden } from '../lib/almanac'
import { calendarMonth } from '../lib/almanacCalendar'
import { meadowTime } from '../lib/meadow'
import { useAlmanacGarden } from '../lib/useAlmanacGarden'
import ClayHead from './ClayHead'
import FlowerSVG from './FlowerSVG'
import { Landscape } from './Landscape'
import styles from './AlmanacCalendar.module.css'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const POSY = [
  [20, 29, 0.43, -16],
  [55, 27, 0.45, 22],
  [37, 18, 0.5, 0],
] as const
const HEIGHTS = [63, 81, 71, 61, 76, 65, 74]
const STEMS = [73, 95, 67, 83, 96, 78, 81]
const label = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const caption = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' })

const Posy = memo(function Posy({ flowers }: { flowers: FlowerSpec[] }) {
  return (
    <svg viewBox="0 0 76 63" className={styles.posy} aria-hidden="true">
      <g stroke="#59734e" strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path d="M18 29Q31 40 44 59M59 28Q48 37 32 59M38 16V59" />
      </g>
      <path
        fill="#779462"
        d="M39 54Q9 49 4 33Q24 33 39 54M37 54Q66 48 73 32Q51 32 37 54M36 32Q18 30 17 6Q34 10 36 32M46 25Q45 8 58 5Q60 23 46 25"
      />
      {POSY.map(([x, y, s, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`}>
          <ClayHead flower={flowers[i % flowers.length]!} />
        </g>
      ))}
      <path stroke="#ba8556" strokeWidth="2.6" strokeLinecap="round" d="M32 50L44 49M34 53L42 52" />
    </svg>
  )
})

function Meadow({ flowers, date }: { flowers: FlowerSpec[]; date: Date }) {
  const visible = flowers.slice(0, HEIGHTS.length)
  return (
    <div className={styles.window} aria-hidden="true">
      <Landscape time={meadowTime(date)} />
      <div className={styles.grow}>
        {visible.map((flower, i) => (
          <div
            key={i}
            style={{
              width: 100 / visible.length + '%',
              height: HEIGHTS[i] + '%',
              transform: `rotate(${(i - (visible.length - 1) / 2) * 4}deg)`,
            }}
          >
            <FlowerSVG flower={{ ...flower, stemHeight: STEMS[i]! }} index={i} bloomed staticRender />
          </div>
        ))}
      </div>
    </div>
  )
}

type Select = (id: string) => void

const noteStatus = {
  loading: 'Opening the note…',
  missing: 'This garden couldn’t be found.',
  sealed: 'This garden is still sealed.',
}

function Arrow({
  back,
  target,
  select,
  unit,
}: {
  back?: boolean
  target: AlmanacGarden | undefined
  select: Select
  unit: 'garden on this day' | 'month with gardens'
}) {
  return (
    <button
      type="button"
      aria-label={(back ? 'Previous ' : 'Next ') + unit}
      disabled={!target}
      onClick={() => target && select(target.id)}
    >
      <svg width="20" height="20" fill="none" viewBox="0 0 20 20" aria-hidden="true">
        <path
          d={back ? 'M12 5L7 10L12 15' : 'M8 5L13 10L8 15'}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

function GardenLeaf({
  garden,
  group,
  select,
}: {
  garden: AlmanacGarden
  group: AlmanacGarden[]
  select: Select
}) {
  const { flowers, message, status, retry } = useAlmanacGarden(garden)
  const index = group.indexOf(garden)
  const count = group.length
  return (
    <article className={styles.leaf}>
      {count > 1 && (
        <div className={styles.nav}>
          <Arrow back unit="garden on this day" target={group[(index + count - 1) % count]} select={select} />
          <span aria-live="polite">
            {index + 1} of {count}
          </span>
          <Arrow unit="garden on this day" target={group[(index + 1) % count]} select={select} />
        </div>
      )}
      <div className={styles.slip} aria-live="polite">
        <Meadow key={garden.id} flowers={flowers} date={garden.date} />
        <div className={styles.caption}>
          <span className={styles.small}>{caption.format(garden.date)}</span>
          <h3>
            {garden.received ? 'From' : 'For'} {garden.name}
          </h3>
          {status === 'error' ? (
            <button type="button" className={styles.retry} onClick={retry}>
              Try loading the note again
            </button>
          ) : (
            <p>{status === 'ready' ? message && '“' + message + '”' : noteStatus[status]}</p>
          )}
          {status !== 'missing' && (
            <a className={styles.open} href={'/g/' + garden.id}>
              Open garden <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export default function AlmanacCalendar({ gardens }: { gardens: AlmanacGarden[] }) {
  const [active, select] = useState<string>()
  const garden = gardens.find((g) => g.id === active) ?? gardens[0]
  if (!garden) return null
  const date = garden.date
  const { days, cells, previous, next, sent, received } = calendarMonth(gardens, date)
  return (
    <section className={styles.book} aria-label="Bloom calendar">
      <div className={styles.paper}>
        <div className={styles.top}>
          <h2 aria-live="polite">
            {date.toLocaleDateString('en-US', { month: 'long' })} <span>{date.getFullYear()}</span>
          </h2>
          <div className={styles.nav}>
            <Arrow back unit="month with gardens" target={previous} select={select} />
            <Arrow unit="month with gardens" target={next} select={select} />
          </div>
        </div>
        <div className={styles.week} aria-hidden="true">
          {DAYS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className={styles.grid}>
          {cells.map((day, i) => {
            const group = day && days.get(day)
            if (!group)
              return (
                <div aria-hidden="true" key={i}>
                  {day}
                </div>
              )
            const first = group[0]!
            const selected = day === date.getDate()
            const mixed = group.some((item) => item.received !== first.received)
            const info =
              group.length > 1 ? group.length + ' gardens' : (first.received ? 'from ' : 'for ') + first.name
            return (
              <button
                key={i}
                type="button"
                data-day={day}
                data-kept={mixed ? 'both' : first.received}
                aria-label={label.format(first.date) + ' · ' + info}
                aria-pressed={selected}
                onClick={() => {
                  if (!selected) select(first.id)
                  else if (group.length > 1) select(group[(group.indexOf(garden) + 1) % group.length]!.id)
                  else window.location.assign('/g/' + garden.id)
                }}
              >
                <span>{day}</span>
                <Posy flowers={(selected ? garden : first).flowers} />
              </button>
            )
          })}
        </div>
        <div className={styles.legend}>
          <span>{sent} sent</span>
          <span>{received} received</span>
        </div>
      </div>
      <GardenLeaf garden={garden} group={days.get(date.getDate())!} select={select} />
    </section>
  )
}
