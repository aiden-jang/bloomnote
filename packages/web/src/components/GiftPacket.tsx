import { useId, type CSSProperties, type RefObject } from 'react'
import GiftPacketEnvelope, { PacketBunch } from './GiftPacketEnvelope'
import { lazyWithReload } from '../lib/lazyWithReload'
import type { GiftWrap } from '../lib/giftWrap'
import type { FlowerSpec } from '../garden'
import styles from './GiftPacket.module.css'

const Parcel = lazyWithReload(() => import('./gift/Parcel'))

export const GIFT_OPEN_MS = 1500

export default function GiftPacket({
  from,
  to,
  count,
  opening,
  onOpen,
  preview = false,
  buttonRef,
  flowers,
  wrap,
}: {
  from: string
  to?: string | undefined
  count: number
  opening: boolean
  onOpen: () => void
  preview?: boolean
  buttonRef?: RefObject<HTMLButtonElement>
  flowers?: FlowerSpec[] | undefined
  wrap?: GiftWrap | null
}) {
  const id = useId()
  const actionLabel = preview ? 'preview the opening' : 'open the garden'
  const bunch = opening && flowers ? flowers : []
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
      {wrap ? (
        <span className={styles.picture} aria-hidden="true">
          <span className={styles.light} />
          <span className={styles.envelope}>
            <Parcel {...wrap} name={to || 'you'} motion={styles}>
              <g fill="none" transform="translate(-10 0)">
                <PacketBunch flowers={bunch} />
              </g>
            </Parcel>
          </span>
        </span>
      ) : (
        <GiftPacketEnvelope flowers={bunch} />
      )}
      <span className={styles.meta}>
        <span id={id} className={styles.address}>
          <span className={styles.to}>for {to || 'you'}</span>
          <span className={styles.from}>
            {count} {count === 1 ? 'flower' : 'flowers'}
            {from ? ' from ' + from : ', chosen for you.'}
          </span>
        </span>
        <span className={`${styles.cta} ${preview ? styles.preview : styles.open}`}>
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
