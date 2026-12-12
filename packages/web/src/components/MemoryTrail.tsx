import FlowerSVG from './FlowerSVG'
import type { GardenData } from '../garden'
import { formatGardenDate } from '../lib/formatDate'
import styles from './MemoryTrail.module.css'

interface Props {
  previous: GardenData
  current: GardenData
}

export function GardenExcerpt({
  garden,
  label,
  showNames = false,
}: {
  garden: GardenData
  label: string
  showNames?: boolean
}) {
  const date = formatGardenDate(garden.createdAt)
  return (
    <>
      <div className={styles.line}>
        <span>{label}</span>
        {date && <time dateTime={garden.createdAt}>{date}</time>}
      </div>
      <div className={styles.flowers} aria-hidden="true">
        {garden.flowers.slice(0, 7).map((flower, index) => (
          <span key={`${flower.name}-${index}`}>
            <FlowerSVG flower={flower} index={index} bloomed staticRender />
          </span>
        ))}
      </div>
      {showNames && (
        <h3>
          {garden.from || (garden.to ? 'A garden' : 'A little garden')}
          {garden.to && (
            <>
              <i>{garden.from ? ' to ' : ' for '}</i>
              {garden.to}
            </>
          )}
        </h3>
      )}
      {garden.message && <p className={styles.note}>{garden.message}</p>}
    </>
  )
}

export default function MemoryTrail({ previous, current }: Props) {
  return (
    <details className={styles.trail}>
      <summary className={styles.summary}>Both gardens</summary>
      <div className={styles.spread}>
        <ol>
          <li className={styles.page}>
            <GardenExcerpt garden={previous} label="The first garden" showNames />
          </li>
          <li className={styles.page}>
            <GardenExcerpt garden={current} label="The reply" showNames />
          </li>
        </ol>
        <svg className={styles.exchange} viewBox="0 0 42 42" aria-hidden="true">
          <circle cx="21" cy="21" r="20.5" fill="var(--letter-paper)" stroke="var(--letter-line)" />
          <path
            d="M12 17.5h17l-4-4m4 11H12l4 4"
            fill="none"
            stroke="var(--green-deep)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </details>
  )
}
