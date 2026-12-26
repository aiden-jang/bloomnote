import type { GardenData } from '../garden'
import { useResultHeading } from '../lib/useResultHeading'
import { supportsViewTransition } from '../lib/viewTransition'
import { occasionTone } from '../lib/occasions'
import DeskPlant from './DeskPlant'
import { Suspense } from 'react'
import { lazyWithReload } from '../lib/lazyWithReload'
import styles from './GardenResult.module.css'

const RecipientView = lazyWithReload(() => import('./RecipientView'))

interface Props {
  garden: GardenData
  gardenId: string
  shareUrl: string
  copied: boolean
  shareStatus: 'sharing' | 'shared' | null
  imageStatus: 'saving' | 'shared' | 'downloaded' | null
  canShare: boolean
  shareError: string | null
  isRerolling: boolean
  errorText: string | null
  statusText: string
  onShare: () => void
  onCopy: () => void
  onSaveImage: () => void
  onReroll: () => void
  onStartOver: () => void
}

export default function ShareCard({
  garden,
  gardenId,
  shareUrl,
  copied,
  shareStatus,
  imageStatus,
  canShare,
  shareError,
  isRerolling,
  errorText,
  statusText,
  onShare,
  onCopy,
  onSaveImage,
  onReroll,
  onStartOver,
}: Props) {
  const recipient = garden.to?.trim() || ''
  const unlockAt = garden.unlockAt
  const headingRef = useResultHeading(gardenId)
  return (
    <div className={styles.shareCard} data-result-entrance={!supportsViewTransition()}>
      <h2 className={styles.shareTitle} ref={headingRef} tabIndex={-1}>
        {recipient ? `${recipient}’s garden` : 'Your garden'} <br />
        {unlockAt ? 'opens later.' : 'is ready.'}
      </h2>
      <p className={styles.scheduleConfirm} id="link-access">
        Share the link with care. Anyone with it can read the note{garden.secret ? ' and its secret' : ''}
        {unlockAt ? ', even before the envelope opens.' : '.'}
        {garden.previous && ' The link includes the original note and flowers too.'}
      </p>
      {unlockAt && (
        <p className={styles.scheduleConfirm}>
          Their link opens the envelope on{' '}
          {new Date(unlockAt).toLocaleString(undefined, {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            year: 'numeric',
            timeZoneName: 'short',
          })}
          . You can preview the opening now.
        </p>
      )}
      {isRerolling ? (
        <div className={styles.replacing}>
          <DeskPlant stage="bud" playful={occasionTone(garden.occasion) === 'ordinary'} />
          <p role="status">{statusText || 'choosing different flowers…'}</p>
        </div>
      ) : (
        <section key={gardenId} className={styles.recipientPreview} aria-label="Recipient preview">
          <Suspense fallback={<p role="status">Opening the preview…</p>}>
            <RecipientView gardenData={garden} gardenId={gardenId} preview />
          </Suspense>
        </section>
      )}
      <div className={styles.paper}>
        {/* Re-roll failures land here; idle-phase errors render in a different slot during composition. */}
        {(errorText || shareError) && (
          <p className={styles.shareError} role="alert">
            {errorText || shareError}
          </p>
        )}
        {canShare ? (
          <button
            className={styles.shareBtn}
            onClick={onShare}
            aria-describedby="link-access"
            aria-live="polite"
            disabled={isRerolling || shareStatus !== null}
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M8 7l4-4 4 4m-4-4v12M6 10H4v11h16V10h-2" />
            </svg>
            {shareStatus === 'sharing'
              ? 'opening sharing…'
              : shareStatus === 'shared'
                ? 'share sheet closed'
                : 'share garden'}
          </button>
        ) : (
          <button
            className={styles.shareBtn}
            aria-describedby="link-access"
            aria-live="polite"
            onClick={onCopy}
            disabled={isRerolling}
          >
            <svg
              aria-hidden="true"
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M10 14a5 5 0 0 1 0-7l3-3a5 5 0 0 1 7 7l-2 2M14 10a5 5 0 0 1 0 7l-3 3a5 5 0 0 1-7-7l2-2" />
            </svg>
            {copied ? 'link copied' : 'copy link'}
          </button>
        )}
        {!isRerolling && (
          <div className={styles.urlBox}>
            {canShare ? (
              <button
                className={styles.inlineCopy}
                onClick={onCopy}
                aria-live="polite"
                aria-describedby="link-access"
              >
                {copied ? 'link copied' : 'copy link'}
              </button>
            ) : (
              <label htmlFor="share-url" className={styles.urlLabel}>
                Garden link
              </label>
            )}
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-describedby="external-link-hint"
              className={styles.fullRevealPreview}
            >
              open recipient link <span aria-hidden>↗</span>
            </a>
            <input
              id="share-url"
              aria-label={canShare ? 'Garden link' : undefined}
              aria-describedby="link-access"
              className={styles.urlText}
              value={shareUrl}
              readOnly
              onFocus={(event) => event.currentTarget.select()}
            />
          </div>
        )}
        <div className={styles.shareActions}>
          {!isRerolling && (
            <a className={styles.wrapLink} href={'/mine?gift=wrap#' + gardenId}>
              <svg viewBox="0 0 38 36" width="32" height="32" fill="none" aria-hidden="true">
                <rect x="5" y="12" width="28" height="21" rx="3" fill="#f4b6a9" stroke="#ca8174" />
                <rect x="3" y="10" width="32" height="7" rx="2" fill="#ffd9c6" stroke="#ca8174" />
                <path d="M19 11V33" stroke="#337558" strokeWidth="5" />
                <path
                  d="M19 10Q8 11 8 6C8 1 15 2 19 10Q23 2 28 3C34 7 28 11 19 10Z"
                  stroke="#337558"
                  strokeWidth="3"
                />
                <circle cx="19" cy="10" r="3.5" fill="#efb34e" />
              </svg>
              Gift wrap
            </a>
          )}
          <button
            type="button"
            className={styles.saveImage}
            aria-live="polite"
            onClick={onSaveImage}
            disabled={isRerolling || imageStatus === 'saving'}
          >
            <svg viewBox="0 0 38 36" width="32" height="32" aria-hidden="true">
              <g transform="rotate(7 19 18)">
                <rect x="5" y="3" width="28" height="30" rx="3" fill="#fffdf7" stroke="#bda680" />
                <path d="M8 6h22v20H8z" fill="#c6e3e4" />
                <circle cx="23" cy="12" r="4" fill="#ffca56" />
                <path d="M8 17Q14 16 30 25V26H8Z" fill="#93b86d" />
                <path d="M8 25Q20 16 30 17V26H8Z" fill="#55855d" />
              </g>
            </svg>
            {imageStatus === 'saving'
              ? 'making image…'
              : imageStatus === 'shared'
                ? 'share sheet closed'
                : imageStatus === 'downloaded'
                  ? 'download started'
                  : 'save as image'}
          </button>

          <div className={styles.shareMore}>
            <button
              type="button"
              className={styles.rerollBtn}
              onClick={onReroll}
              disabled={isRerolling}
              aria-busy={isRerolling}
            >
              different flowers
            </button>

            <button className={styles.resetBtn} onClick={onStartOver} disabled={isRerolling}>
              make another
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
