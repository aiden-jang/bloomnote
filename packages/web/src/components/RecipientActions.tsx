import { Suspense, useState } from 'react'
import KeepsakeActions from './KeepsakeActions'
import StationeryArt from './StationeryArt'
import { lazyWithReload } from '../lib/lazyWithReload'
import { buildRemixUrl, type GardenData } from '../garden'
import { trackReplyStarted } from '../lib/analytics'
import { useRecipientKeepsakes } from '../lib/useRecipientKeepsakes'
import styles from './RecipientView.module.css'

const FlowerJournalShelf = lazyWithReload(() => import('./FlowerJournalShelf'))

export default function RecipientActions({
  gardenData,
  gardenId,
  onReplay,
}: {
  gardenData: GardenData
  gardenId: string
  onReplay: () => void
}) {
  const { from } = gardenData
  const keepsakes = useRecipientKeepsakes(gardenData)
  const { shareStatus, shareError, handleShareGarden } = keepsakes
  const [showActions, setShowActions] = useState(false)
  const [journalLoaded, setJournalLoaded] = useState(false)
  const remixHref = buildRemixUrl(gardenId)
  const handleReplyClick = () => trackReplyStarted()
  return (
    <div className={styles.cta}>
      {shareError && (
        <div className={styles.shareFallback}>
          <p role="alert">{shareError}</p>
          <label>
            Garden link
            <input readOnly value={window.location.href} onFocus={(event) => event.currentTarget.select()} />
          </label>
        </div>
      )}
      <a href={remixHref} className={styles.ctaBtn} onClick={handleReplyClick}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M21 20c-1-5-5-7-12-7v4L2 10l7-7v4c9 0 12 5 12 13Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
        </svg>
        <span>{from ? `grow ${from} a garden` : 'grow one back'}</span>
      </a>
      <button
        type="button"
        className={styles.ctaShareBtn}
        onClick={(event) => void handleShareGarden(event.currentTarget)}
        disabled={shareStatus !== null}
      >
        {shareStatus === 'sharing'
          ? 'opening sharing…'
          : shareStatus === 'shared'
            ? 'share sheet closed'
            : shareStatus === 'copied'
              ? 'link copied'
              : 'share this garden'}
      </button>
      <details
        className={styles.keepsake}
        onToggle={(event) => {
          if (event.currentTarget !== event.target) return
          setShowActions(event.currentTarget.open)
          // Keep unfinished journal entries intact when the details close.
          if (event.currentTarget.open) setJournalLoaded(true)
        }}
      >
        <summary>
          <StationeryArt kind="bookmark" />
          <span>Keep this garden</span>
        </summary>
        {showActions && (
          <KeepsakeActions gardenId={gardenId} garden={gardenData} actions={keepsakes} onReplay={onReplay} />
        )}
        {journalLoaded && (
          <Suspense fallback={<p role="status">Opening your journal…</p>}>
            <FlowerJournalShelf currentGardenId={gardenId} />
          </Suspense>
        )}
      </details>
      <p className={styles.ctaSub}>
        <a href="/" className={styles.ctaSubLink}>
          write one for someone else
        </a>
      </p>
    </div>
  )
}
