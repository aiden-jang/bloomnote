import { useId, type CSSProperties, type RefObject } from 'react'
import GiftPacketEnvelope from './GiftPacketEnvelope'
import type { FlowerSpec } from '../garden'
import styles from './GiftPacket.module.css'

export const GIFT_OPEN_MS = 1500

export default function GiftPacket({
  from,
  to,
  count,
  opening,
  onOpen,
  actionLabel = 'open the garden',
  buttonRef,
  flowers,
}: {
  from: string
  to?: string | undefined
  count: number
  opening: boolean
  onOpen: () => void
  actionLabel?: string
  buttonRef?: RefObject<HTMLButtonElement>
  flowers?: FlowerSpec[] | undefined
}) {
  const id = useId()
  return (
    <button
      type="button"
      ref={buttonRef}
      className={styles.packet}
      style={{ '--gift-open-ms': `${GIFT_OPEN_MS}ms` } as CSSProperties}
      data-opening={opening}
      onClick={onOpen}
      disabled={opening}
      aria-label={actionLabel}
      aria-describedby={id}
    >
      <GiftPacketEnvelope flowers={opening && flowers ? flowers : []} />
      <span className={styles.meta}>
        <span id={id} className={styles.address}>
          <span className={styles.to}>for {to || 'you'}</span>
          <span className={styles.from}>
            {count} {count === 1 ? 'flower' : 'flowers'}
            {from ? ' from ' + from : ', chosen for you.'}
          </span>
        </span>
        <span className={styles.cta}>
          {opening ? 'Opening…' : actionLabel}
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
            aria-hidden="true"
          >
            <path d="M3 12H20M13 5l7 7-7 7" />
          </svg>
        </span>
      </span>
    </button>
  )
}
