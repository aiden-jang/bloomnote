import { useRef, useState, type KeyboardEvent, type TouchEvent } from 'react'
import type { FlowerSpec } from '../garden'
import type { AlmanacGarden } from '../lib/almanac'
import { postcardSeason, postcardSwipe } from '../lib/almanacPostcards'
import { gardenMemoryLabel, isAnniversary } from '../lib/gardenMemories'
import { useAlmanacGarden } from '../lib/useAlmanacGarden'
import FlowerSVG, { FlowerHead } from './FlowerSVG'
import PostcardLake from './PostcardLake'
import styles from './AlmanacPostcards.module.css'

const postcardDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

function Stamp({ flower, date }: { flower: FlowerSpec; date: string }) {
  return (
    <div className={styles.postage} aria-hidden="true">
      <div className={styles.stamp}>
        <FlowerHead flower={flower} size={50} />
        <span>bloomnote</span>
      </div>
      <svg viewBox="0 0 150 76">
        <g fill="none" stroke="currentColor" strokeWidth="1.3">
          <circle cx="39" cy="38" r="34" />
          <circle cx="39" cy="38" r="29" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} transform={`translate(0 ${i * 7.4})`} d="M71 25q12-6 24 0t24 0t24 0" />
          ))}
          <path d="M11 29H67M11 47H67M39 15v10m-5-5h10m-9 33 8 8m-8 0 8-8" />
        </g>
        <text x="39" y="41" fontSize="8.6" fontWeight="700" fill="currentColor" textAnchor="middle">
          {date.replace(',', '').toUpperCase()}
        </text>
      </svg>
    </div>
  )
}

function Postcard({
  garden,
  today,
  onKeyDown,
}: {
  garden: AlmanacGarden
  today: Date
  onKeyDown: (e: KeyboardEvent) => void
}) {
  const { flowers, message, status, retry } = useAlmanacGarden(garden)
  const date = postcardDate.format(garden.date)
  const season = postcardSeason(garden.date)
  const [stamp] = flowers

  return (
    <article className={styles.card} data-season={season}>
      <div className={styles.art} key={garden.id}>
        <PostcardLake season={season} />
        {isAnniversary(garden.date, today) && (
          <span className={styles.anniversary}>{gardenMemoryLabel(garden.date.toISOString(), today)}</span>
        )}
        {stamp && (
          <>
            <div className={styles.plot} aria-hidden="true">
              {[4, 1, 0, 2, 5, 3].map((n, i) => (
                <i key={i}>
                  <FlowerSVG flower={flowers[n % flowers.length]!} index={i} bloomed staticRender />
                </i>
              ))}
            </div>
            <Stamp flower={stamp} date={date} />
          </>
        )}
      </div>
      <div className={styles.body}>
        <div aria-live="polite" aria-atomic="true">
          <span className={styles.season}>
            {season} &nbsp;·&nbsp; <time dateTime={garden.date.toISOString()}>{date}</time>
          </span>
          <h2>
            {garden.received ? 'From' : 'For'}{' '}
            <em>
              <bdi>{garden.name}</bdi>
            </em>
          </h2>
          {status === 'ready' && message.trim() && (
            <p>
              “<bdi>{message}</bdi>”
            </p>
          )}
          {status === 'loading' && <p>Opening the note…</p>}
          {status === 'sealed' && <p>This garden is still sealed.</p>}
          {status === 'missing' && <p>This garden couldn’t be found.</p>}
          {status === 'error' && (
            <div>
              Couldn’t load the note.{' '}
              <button type="button" className={styles.retry} onClick={retry} onKeyDown={onKeyDown}>
                Try again
              </button>
            </div>
          )}
        </div>
        {status !== 'missing' && (
          <a href={`/g/${garden.id}`} className={styles.open} onKeyDown={onKeyDown}>
            Open garden <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </article>
  )
}

export default function AlmanacPostcards({ gardens, today }: { gardens: AlmanacGarden[]; today: Date }) {
  const [selected, setSelected] = useState<string | null>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const count = gardens.length
  const page = Math.max(
    0,
    gardens.findIndex((g) => g.id === selected),
  )
  const garden = gardens[page]
  if (!garden) return null

  function flip(delta: number) {
    if (count > 1 && delta) setSelected(gardens[(page + count + delta) % count]!.id)
  }
  function onKeyDown(e: KeyboardEvent) {
    if (count < 2 || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      e.stopPropagation()
      flip(e.key === 'ArrowRight' ? 1 : -1)
    }
  }
  function onTouchStart(e: TouchEvent) {
    const touch = e.touches[0]
    start.current = e.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY } : null
  }
  function onTouchEnd(e: TouchEvent) {
    const point = start.current
    start.current = null
    const touch = e.changedTouches[0]
    if (!point || !touch || e.touches.length) return
    flip(postcardSwipe(touch.clientX - point.x, touch.clientY - point.y))
  }
  return (
    <section
      className={styles.wrap}
      aria-label="Seasonal postcards"
      aria-roledescription={count > 1 ? 'carousel' : undefined}
      data-single={count === 1 || undefined}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => {
        start.current = null
      }}
    >
      <Postcard today={today} garden={garden} onKeyDown={onKeyDown} />
      {count > 1 && (
        <div className={styles.pager}>
          <button
            type="button"
            className={styles.prev}
            aria-label="Previous postcard"
            onKeyDown={onKeyDown}
            onClick={() => flip(-1)}
          >
            ←
          </button>
          {count <= 5 ? (
            gardens.map((item, i) => (
              <button
                type="button"
                className={styles.dot}
                key={item.id}
                aria-label={`Postcard ${i + 1} of ${count}, ${postcardDate.format(item.date)}`}
                aria-pressed={page === i}
                onKeyDown={onKeyDown}
                onClick={() => setSelected(item.id)}
              >
                <span />
              </button>
            ))
          ) : (
            <span className={styles.position}>
              {page + 1} of {count}
            </span>
          )}
          <button
            type="button"
            className={styles.next}
            aria-label="Next postcard"
            onKeyDown={onKeyDown}
            onClick={() => flip(1)}
          >
            →
          </button>
        </div>
      )}
    </section>
  )
}
