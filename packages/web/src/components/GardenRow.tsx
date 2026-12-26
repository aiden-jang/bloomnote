import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Bouquet } from './ScrapbookArt'
import { buildShareUrl, fetchGarden, type GardenData } from '../garden'
import { saveGardenImage } from '../lib/gardenImage'
import { trackCardDownloaded, trackGardenReshared } from '../lib/analytics'
import { watersLabel, type Feeling } from '../lib/water'
import { labelFor as occasionLabel } from '../lib/occasions'
import { formatGardenDate } from '../lib/formatDate'
import styles from './GardenRow.module.css'
import type { CardData, Tab } from '../lib/gardenList'

export interface RowProps {
  record: CardData
  kind: Tab
  waters?: number
  feelings?: Partial<Record<Feeling, number>>
  pinned?: boolean
  onPin?: () => void
  onRemove?: () => void
}

export default function GardenRow({
  record,
  kind,
  waters = 0,
  feelings = {},
  pinned = false,
  onPin,
  onRemove,
}: RowProps) {
  const { id, from, to, occasion, createdAt, unlockAt, receivedAt, swatches } = record
  const [imageStatus, setImageStatus] = useState<'saving' | 'shared' | 'downloaded' | null>(null)
  const [shareStatus, setShareStatus] = useState<'sharing' | 'shared' | 'copied' | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  // The list summary only has colour swatches, not full flower specs, so the garden must be fetched
  // before its share image can be built. Prefetch on interaction-intent and cache the promise, so
  // the click-to-share gap stays inside the user-activation window navigator.share requires.
  const gardenRef = useRef<Promise<GardenData | null> | null>(null)
  const prefetch = (): void => {
    if (gardenRef.current) return
    const p = fetchGarden(id)
    gardenRef.current = p
    p.catch(() => {
      if (gardenRef.current === p) gardenRef.current = null
    })
  }
  const handleSaveImage = async (): Promise<void> => {
    if (imageStatus) return
    setActionError(null)
    setImageStatus('saving')
    try {
      const data = await (gardenRef.current ?? (gardenRef.current = fetchGarden(id)))
      if (data?.flowers?.length) {
        const result = await saveGardenImage({
          flowers: data.flowers,
          from: data.from,
          to: data.to,
          occasion: data.occasion,
        })
        if (result === 'dismissed') {
          setImageStatus(null)
          return
        }
        setImageStatus(result)
        if (result === 'downloaded') trackCardDownloaded('mine', 'square')
        window.setTimeout(() => setImageStatus(null), 2500)
      } else {
        gardenRef.current = null
        setActionError('Couldn’t load this garden. Check your connection or try again.')
        setImageStatus(null)
      }
    } catch {
      // Drop the cached fetch so the next tap retries rather than re-awaiting a rejected promise.
      gardenRef.current = null
      setActionError('Couldn’t save the image. Try again, or use the garden link.')
      setImageStatus(null)
    }
  }

  const handleShare = async (): Promise<void> => {
    if (shareStatus) return
    setActionError(null)
    setShareStatus('sharing')
    const url = buildShareUrl(id)
    const shareData: ShareData = {
      title: 'bloomnote',
      text:
        kind === 'received' && from
          ? `A garden from ${from}`
          : to.trim()
            ? `A garden for ${to.trim()}`
            : 'A garden for you',
      url,
    }
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share(shareData)
        setShareStatus('shared')
        trackGardenReshared('native')
      } else {
        await navigator.clipboard.writeText(url)
        setShareStatus('copied')
        trackGardenReshared('copy')
      }
      window.setTimeout(() => setShareStatus(null), 2500)
    } catch (err) {
      setShareStatus(null)
      if (err instanceof Error && err.name === 'AbortError') return
      setActionError('Couldn’t open sharing. Copy the link instead.')
    }
  }

  const sealedUntil =
    unlockAt && new Date(unlockAt).getTime() > Date.now() ? formatGardenDate(unlockAt) : null
  const grownOn = formatGardenDate(createdAt)
  const keptOn = receivedAt ? formatGardenDate(receivedAt) : null
  const recipientLine = to.trim() ? `for ${to.trim()}` : 'for someone'
  const receivedLine = from?.trim() ? `from ${from.trim()}` : 'a garden for you'
  const cardLabel = kind === 'received' ? receivedLine : recipientLine
  const strongestFeeling = (Object.entries(feelings) as [Feeling, number][])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])[0]
  const received = kind === 'received'
  const date = received ? (keptOn ?? grownOn) : grownOn
  const accent = record.id.charCodeAt(0) % 3

  return (
    <li className={styles.card} data-paper={received ? 'lilac' : accent}>
      <a href={`/g/${id}`} className={styles.cardMain}>
        <span className={styles.picture} aria-hidden>
          <Bouquet id={id} swatches={swatches} sealed={!!sealedUntil} received={received} />
        </span>
        <span className={styles.recipient}>{cardLabel}</span>
        <span className={styles.meta}>
          {record.restored && <span>restored copy</span>}
          {occasion && <span>{occasionLabel(occasion)}</span>}
          {waters > 0 && <span>{watersLabel(waters)}</span>}
          {strongestFeeling && (
            <span title={`${strongestFeeling[1]} felt ${strongestFeeling[0]}`}>
              sent back {strongestFeeling[0] === 'hug' ? 'a hug' : strongestFeeling[0]}
            </span>
          )}
        </span>
        <span className={styles.date} data-sealed={!!sealedUntil}>
          {(sealedUntil || date) && (
            <svg
              width="23"
              height="15"
              viewBox="0 0 23 15"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M1 4q5-4 10-1t11-1M1 9q5-4 10-1t11-1M1 14q5-4 10-1t11-1" />
            </svg>
          )}
          {sealedUntil ? `opens ${sealedUntil}` : received && keptOn ? `kept ${keptOn}` : date}
        </span>
      </a>
      {onPin && (
        <button
          type="button"
          className={styles.pin}
          onClick={onPin}
          aria-pressed={pinned}
          aria-label={`${pinned ? 'Unpin' : 'Pin'} garden ${cardLabel}`}
          title={pinned ? 'Unpin garden' : 'Pin garden'}
        >
          <svg width="27" height="30" viewBox="0 0 30 32" aria-hidden>
            {pinned ? (
              <>
                <path d="M6 28L18 12" stroke="#6d644b" strokeWidth="2.4" strokeLinecap="round" />
                <ellipse cx="19" cy="14" rx="10" ry="9" fill="#b05349" />
                <circle cx="19" cy="12" r="9.8" fill="#e87568" />
                <ellipse cx="17" cy="9" rx="5.5" ry="4.5" fill="#fca696" />
                <circle cx="15" cy="8" r="2.1" fill="#ffebe0" />
              </>
            ) : (
              <path
                d="M6 26l7-8m-5-5 9 9M9 14c5 0 7-4 9-6l-1-2 2-2 8 8-2 2-2-1c-2 2-6 4-6 9Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      )}
      <div className={styles.cardActions}>
        <button
          type="button"
          className={styles.share}
          onClick={() => void handleShare()}
          disabled={shareStatus !== null}
          aria-label={`Share garden ${cardLabel}`}
          title="Share garden"
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            aria-hidden
          >
            <path d="M12 15V3m-4 4 4-4 4 4M7 10H4v11h16V10h-3" />
          </svg>
        </button>
        <CardOptions label={cardLabel}>
          <button
            type="button"
            className={styles.actionBtn}
            onClick={() => void handleSaveImage()}
            onPointerEnter={prefetch}
            onPointerDown={prefetch}
            onFocus={prefetch}
            aria-disabled={imageStatus !== null}
          >
            {imageStatus === 'saving'
              ? 'making image…'
              : imageStatus === 'shared'
                ? 'share sheet closed'
                : imageStatus === 'downloaded'
                  ? 'download started'
                  : 'save image'}
          </button>
          {onRemove && (
            <button
              type="button"
              className={styles.removeBtn}
              onClick={onRemove}
              aria-label={`remove garden ${cardLabel} from library`}
              title="This removes it from your library. Its shared link will still work."
            >
              remove from library
            </button>
          )}
        </CardOptions>
      </div>
      {shareStatus && (
        <p role="status" className={styles.status}>
          {shareStatus === 'sharing'
            ? 'opening sharing…'
            : shareStatus === 'shared'
              ? 'share sheet closed'
              : 'link copied'}
        </p>
      )}
      {actionError && (
        <div className={styles.cardError} role="alert">
          <p>{actionError}</p>
          <input
            readOnly
            value={buildShareUrl(id)}
            aria-label={`Garden link ${cardLabel}`}
            onFocus={(event) => event.currentTarget.select()}
          />
        </div>
      )}
    </li>
  )
}

function CardOptions({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    function outside(event: Event) {
      if (event.target instanceof Node && !wrapper.current?.contains(event.target)) setOpen(false)
    }
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', dismiss)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', dismiss)
    }
  }, [open])
  return (
    <div className={styles.options} ref={wrapper}>
      <button
        ref={trigger}
        className={styles.more}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`More actions ${label}`}
        title="More actions"
        onClick={() => setOpen(!open)}
      >
        <svg width="24" height="20" fill="currentColor" aria-hidden>
          {[4, 12, 20].map((x) => (
            <circle key={x} cx={x} cy="10" r="2" />
          ))}
        </svg>
      </button>
      <div hidden={!open} id={id} className={styles.popover}>
        {children}
      </div>
    </div>
  )
}
