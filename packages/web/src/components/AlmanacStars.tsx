import { memo, useId, useMemo, useRef, useState } from 'react'
import { starPage } from '../lib/almanacStars'
import { constellations } from '../lib/constellations'
import type { FlowerJournalEntry } from '../lib/flowerJournal'
import { journalBloom } from '../lib/journalBloom'
import { FlowerHead } from './FlowerSVG'
import AlmanacSky, { starShape } from './AlmanacSky'
import styles from './AlmanacStars.module.css'

const Sky = memo(AlmanacSky)
const date = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })

function Memory({ entry }: { entry: FlowerJournalEntry }) {
  const saved = Date.parse(entry.savedAt)
  return (
    <a className={styles.memory} href={'/g/' + encodeURIComponent(entry.gardenId)}>
      <FlowerHead flower={journalBloom(entry)} size={46} />
      <span>
        <small>
          {entry.flowerName || 'Flower'}
          {Number.isFinite(saved) && (
            <>
              {' '}
              · <time dateTime={entry.savedAt}>{date.format(saved)}</time>
            </>
          )}
        </small>
        {entry.memory.trim() ? (
          <span>“{entry.memory}”</span>
        ) : (
          <span>{entry.from ? 'From ' + entry.from : 'Open garden'}</span>
        )}
      </span>
      <svg
        viewBox="0 0 20 20"
        width="18"
        height="18"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        fill="none"
        aria-hidden="true"
      >
        <path d="M3 10h13m-5-5 5 5-5 5" />
      </svg>
    </a>
  )
}

type Chart = NonNullable<ReturnType<typeof starPage>>

function SkyChart({
  chart,
  choose,
  details,
}: {
  chart: Chart
  choose: (id: string) => void
  details: string
}) {
  const { active, stars, lines, page, pages } = chart
  return (
    <>
      <div className={styles.plot}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {lines.map(({ start, end }, i) => {
            const lit = active === start || active === end
            return (
              <line
                key={i}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke={lit ? '#ffe8af' : '#b2e8ff'}
                opacity={lit ? 0.85 : 0.52}
                strokeWidth={lit ? 1.3 : 1}
                strokeDasharray={lit ? undefined : '4 4'}
                vectorEffect="non-scaling-stroke"
              />
            )
          })}
        </svg>
        {stars.map((star) => {
          const selected = active === star
          const style = { left: star.x + '%', top: star.y + '%' }
          const glyph = (
            <>
              <svg viewBox="-27 -27 54 54" aria-hidden="true">
                {selected && (
                  <>
                    <circle
                      r="24"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity=".42"
                      strokeDasharray="1 3"
                    />
                    <circle r="20" fill="none" stroke="currentColor" strokeOpacity=".85" />
                  </>
                )}
                <path d={starShape} transform="rotate(45) scale(.6)" fill="currentColor" opacity=".79" />
                <path d={starShape} fill="currentColor" />
                <circle r="3" fill="#fff" />
              </svg>
              <span>{star.label}</span>
            </>
          )
          if (stars.length === 1)
            return (
              <div key={star.id} className={styles.star} style={style} aria-hidden="true">
                {glyph}
              </div>
            )
          return (
            <button
              key={star.id}
              type="button"
              className={styles.star}
              aria-pressed={selected}
              aria-controls={details}
              onClick={() => choose(star.id)}
              data-kind={star.kind}
              style={style}
            >
              {glyph}
            </button>
          )
        })}
      </div>
      {pages > 1 && (
        <div className={styles.pager}>
          <button type="button" aria-label="Previous stars" onClick={() => choose(chart.previous)}>
            ‹
          </button>
          <span aria-live="polite">
            {page} / {pages}
          </span>
          <button type="button" aria-label="Next stars" onClick={() => choose(chart.next)}>
            ›
          </button>
        </div>
      )}
    </>
  )
}

export default function AlmanacStars({ entries }: { entries: FlowerJournalEntry[] }) {
  const [selected, choose] = useState<string | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const details = useId()
  const subjects = useMemo(() => constellations(entries), [entries])
  const byId = useMemo(() => new Map(entries.map((entry) => [entry.id, entry])), [entries])
  const chart = starPage(subjects, selected)
  const active = chart?.active

  function showStar(id: string) {
    if (list.current) list.current.scrollTop = 0
    choose(id)
  }

  return (
    <section className={styles.chart} aria-label="Constellations">
      <div className={styles.map} data-paged={chart && chart.pages > 1 ? '' : undefined}>
        <Sky />
        <div className={styles.title}>
          <h2>Constellations</h2>
          <p>
            {chart && chart.stars.length > 1
              ? 'Choose a star to revisit your journal.'
              : 'Familiar faces, places and feelings.'}
          </p>
        </div>
        {chart && <SkyChart chart={chart} choose={showStar} details={details} />}
      </div>
      <div className={styles.paper} id={details}>
        {active ? (
          <div className={styles.list} ref={list}>
            <div className={styles.head} aria-live="polite" aria-atomic="true">
              <h3>{active.label}</h3>
              <small>
                {active.kind} · {active.entryCount} memories
              </small>
            </div>
            {active.entryIds.map((id) => {
              const entry = byId.get(id)
              return entry && <Memory key={id} entry={entry} />
            })}
          </div>
        ) : (
          <div className={styles.empty}>
            <h3>A quiet sky.</h3>
            <p>
              When a person, place or feeling appears in two of your flower journal entries, a star will bring
              those memories together.
            </p>
          </div>
        )}
        <p className={styles.private}>
          <svg
            width="15"
            height="15"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <rect x="4" y="8" width="12" height="10" rx="2" />
            <path d="M6.5 8V6a3.5 3.5 0 0 1 7 0v2M10 12v2" />
          </svg>
          Only on this device
        </p>
      </div>
    </section>
  )
}
