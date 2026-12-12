import { useMemo, useState, type CSSProperties } from 'react'
import type { AlmanacGarden } from '../lib/almanac'
import { almanacResponses, responseKinds, selectedResponse, type ResponseKind } from '../lib/almanacResponses'
import type { GardenResponse } from '../lib/water'
import AlmanacDew from './AlmanacDew'
import FeelingMark from './FeelingMark'
import { FlowerHead } from './FlowerSVG'
import styles from './AlmanacResponses.module.css'

const reactions = {
  love: { tint: '#f8e3e0', label: 'love', heading: 'Love sent back' },
  joy: { tint: '#f9edc8', label: 'joy', heading: 'Joy sent back' },
  comfort: { tint: '#e1eaf4', label: 'comfort', heading: 'Comfort sent back' },
  hug: { tint: '#f7e4ca', label: 'hugs', heading: 'Hugs sent back' },
  water: { tint: '#dceee4', label: 'water', heading: 'Watered gardens' },
}

const shortDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })
const fullDate = new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric', year: 'numeric' })

function GardenLink({ garden, kind, count }: { garden: AlmanacGarden; kind: ResponseKind; count: number }) {
  const title = 'For ' + (garden.name || 'someone')
  const date = fullDate.format(garden.date)
  return (
    <a
      className={styles.entry}
      href={'/g/' + garden.id}
      aria-label={title + ', ' + date + ', ' + reactions[kind].label + ', ' + count}
    >
      <span className={styles.trio} aria-hidden>
        {garden.flowers.slice(0, 3).map((flower, i) => (
          <FlowerHead key={i} flower={flower} size={31} />
        ))}
      </span>
      <span className={styles.name}>{title}</span>
      <time dateTime={garden.createdAt} className={styles.date} title={date}>
        {shortDate.format(garden.date)}
      </time>
      <span className={styles.mark}>
        <FeelingMark kind={kind} />
        {count}
      </span>
      <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
        <path
          d="M2 10H17M11 4L17 10L11 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  )
}

interface Props {
  gardens: AlmanacGarden[]
  responses: Record<string, GardenResponse>
  onRecap: () => void
}

export default function AlmanacResponses({ gardens, responses, onRecap }: Props) {
  const [preferred, setPreferred] = useState<ResponseKind>('love')
  const { impact, groups } = useMemo(() => almanacResponses(gardens, responses), [gardens, responses])
  const kind = selectedResponse(groups, preferred)
  const { totalWaters, totalFeelings, respondedGardens } = impact
  const entries = kind ? groups[kind].entries : []
  return (
    <section className={styles.sheet} aria-label="What came back">
      <div className={styles.visual}>
        <AlmanacDew kind={kind ?? 'love'} />
        <div className={styles.intro}>
          <h2>What came back</h2>
          {kind && (
            <p>
              {totalWaters} {totalWaters === 1 ? 'watering' : 'waterings'} and {totalFeelings}{' '}
              {totalFeelings === 1 ? 'feeling' : 'feelings'}
              <br />
              across {respondedGardens} {respondedGardens === 1 ? 'garden' : 'gardens'}.
            </p>
          )}
        </div>
      </div>
      <div className={styles.right}>
        {!kind ? (
          <div role="status" className={styles.quiet}>
            <FeelingMark kind="water" />
            <h3>No responses yet</h3>
            <p>When someone waters a garden or sends a feeling, you’ll see it here.</p>
          </div>
        ) : (
          <>
            <div className={styles.strip} role="group" aria-label="Choose a response">
              {responseKinds.map((k) => (
                <button
                  type="button"
                  key={k}
                  className={styles.filter}
                  data-kind={k}
                  aria-pressed={kind === k}
                  disabled={!groups[k].total}
                  style={{ '--ar-tint': reactions[k].tint } as CSSProperties}
                  onClick={() => setPreferred(k)}
                >
                  <FeelingMark kind={k} />
                  <span>{reactions[k].label}</span>
                  <b>{groups[k].total}</b>
                </button>
              ))}
            </div>
            <div className={styles.caption} aria-live="polite" aria-atomic="true">
              <h3>{reactions[kind].heading}</h3>
              <span>
                {entries.length} {entries.length === 1 ? 'garden' : 'gardens'}
              </span>
            </div>
            <div className={styles.list} key={kind}>
              {entries.map(({ garden, count }) => (
                <GardenLink key={garden.id} garden={garden} count={count} kind={kind} />
              ))}
            </div>
            <button type="button" className={styles.recap} onClick={onRecap}>
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="9" cy="9" r="2" />
                <path d="M3 17L8 13L12 16L17 11L21 15" />
              </svg>
              Preview illustrated recap
            </button>
          </>
        )}
      </div>
    </section>
  )
}
