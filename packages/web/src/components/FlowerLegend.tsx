import { FlowerHead } from './FlowerSVG'
import type { FlowerSpec } from '../garden'
import { withoutLeadingFlowerName } from '../lib/flowerMeaning'
import styles from './FlowerLegend.module.css'

interface Props {
  flowers: FlowerSpec[]
  focused?: number | null
  onExplore: (index: number, button: HTMLButtonElement) => void
}

export default function FlowerLegend({ flowers, focused = null, onExplore }: Props) {
  return (
    <section className={styles.list} aria-label="What each flower means">
      <p className={styles.heading}>What the flowers mean</p>

      <ul className={styles.items}>
        {flowers.map((f, i) => (
          <li key={`${i}-${f.name}`}>
            <button
              type="button"
              className={
                focused === i
                  ? `${styles.item} ${styles.itemOn}`
                  : focused !== null
                    ? `${styles.item} ${styles.itemOff}`
                    : styles.item
              }
              onClick={(event) => onExplore(i, event.currentTarget)}
            >
              <span className={styles.bloom} aria-hidden>
                <FlowerHead flower={f} size={44} />
              </span>
              <span className={styles.text}>
                <span className={styles.name}>{f.name}</span>
                <span className={styles.meaning}>{withoutLeadingFlowerName(f.name, f.meaning)}</span>
              </span>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
                <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
