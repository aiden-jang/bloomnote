import { occasionTone } from '../lib/occasions'
import type { ReactNode } from 'react'
import { useResultHeading } from '../lib/useResultHeading'
import { supportsViewTransition } from '../lib/viewTransition'
import { Spinner } from './ComposerBloom'
import DeskPlant from './DeskPlant'
import styles from './GardenResult.module.css'

export default function GrowFeedback({
  occasion,
  statusText,
  onCancel,
  scene,
  message,
}: {
  occasion: string
  statusText: string
  onCancel: () => void
  scene: ReactNode
  message: string
}) {
  const headingRef = useResultHeading()
  const playful = occasionTone(occasion) === 'ordinary'
  return (
    <div className={styles.designingPanel} data-result-entrance={!supportsViewTransition()}>
      <div className={styles.growingIntro}>
        <div>
          <h2 className={styles.shareTitle} ref={headingRef} tabIndex={-1}>
            Growing<em> their garden.</em>
          </h2>
          <p className={styles.growingAside}>
            {playful ? 'A small botanical overreaction.' : 'Choosing flowers for your note.'}
          </p>
        </div>
        <DeskPlant stage="bloom" playful={playful} />
      </div>
      <div>
        <div className={styles.designingRow} role="status" aria-live="polite">
          <Spinner />
          <span>{statusText || 'choosing flowers…'}</span>
        </div>
        <div className={styles.garden}>{scene}</div>
        <button className={styles.cancelBtn} onClick={onCancel}>
          cancel
        </button>
        <blockquote className={styles.growingNote}>{message}</blockquote>
      </div>
    </div>
  )
}
