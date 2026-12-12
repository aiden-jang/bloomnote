import type { GardenData } from '../garden'
import { GardenExcerpt } from './MemoryTrail'
import trail from './MemoryTrail.module.css'
import styles from './RemixContext.module.css'

interface Props {
  previous: GardenData
  label: string
}

export default function RemixContext({ previous, label }: Props) {
  return (
    <aside className={styles.panel} aria-label={label}>
      <GardenExcerpt garden={previous} label={label} />
      {previous.bouquetNote && (
        <details>
          <summary className={trail.summary}>Why these flowers</summary>
          <p>{previous.bouquetNote}</p>
        </details>
      )}
    </aside>
  )
}
