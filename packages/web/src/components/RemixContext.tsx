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
      <p className={styles.reminder}>
        Your reply link includes this note and its flowers.
        {previous.secret ? ' The secret stays in the original garden.' : ''}
      </p>
    </aside>
  )
}
