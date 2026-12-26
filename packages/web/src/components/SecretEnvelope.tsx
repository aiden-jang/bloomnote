import { useId, useState } from 'react'
import { Sprig, Star, WaxSeal } from './WaxSeal'
import styles from './GiftPacket.module.css'

function SecretEnvelope() {
  const id = 'secret' + useId().replace(/:/g, '')
  return (
    <svg className={styles.mini} viewBox="0 0 128 96" fill="none" aria-hidden="true" focusable="false">
      <rect x="5" y="12" width="118" height="74" rx="4" fill="#ca8467" />
      <path d="M5 14L64 59 123 14V83Q123 86 120 86H8Q5 86 5 83Z" fill="#efd1b4" stroke="#d8aa84" />
      <path d="M6 85L61 43Q64 41 67 43L122 85Z" fill="#f9dec9" stroke="#d4a386" />
      <g className={styles.miniLid}>
        <path d="M5 14Q5 12 9 12H119Q123 12 123 14L67 60Q64 62 61 60Z" fill="#ffe4ce" stroke="#d4a386" />
        <path d="M15 17H113L64 55Z" stroke="#ce9473" strokeWidth=".7" />
      </g>
      <g transform="translate(64 55) scale(.47)">
        <defs>
          <clipPath id={id + '-left'}>
            <path d="M-50-50H3L-5-8 5 6 -3 50H-50Z" />
          </clipPath>
          <clipPath id={id + '-right'}>
            <path d="M50-50H3L-5-8 5 6 -3 50H50Z" />
          </clipPath>
        </defs>
        <g className={styles.waxL}>
          <g clipPath={`url(#${id}-left)`}>
            <WaxSeal red />
          </g>
        </g>
        <g className={styles.waxR}>
          <g clipPath={`url(#${id}-right)`}>
            <WaxSeal red />
          </g>
        </g>
      </g>
    </svg>
  )
}
export function SecretNote({ secret }: { secret: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className={styles.secret} data-open={open}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? 'Fold it back' : 'a secret for you'}
        aria-describedby={id + '-hint'}
        onClick={() => setOpen((current) => !current)}
      >
        <SecretEnvelope />
        <span className={styles.label}>
          <span>{open ? 'Fold it back' : 'A secret for you'}</span>
          <small id={id + '-hint'}>{open ? 'Close the note' : 'Break the seal'}</small>
        </span>
        <svg
          className={styles.chevron}
          viewBox="0 0 18 18"
          width="17"
          height="17"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="none"
          aria-hidden="true"
        >
          <path d="m3 6 6 6 6-6" />
        </svg>
      </button>
      <div className={styles.note} id={id} hidden={!open}>
        {open && (
          <p dir="auto">
            {secret}
            <svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">
              <Sprig x={28} y={70} s={0.75} angle={20} />
              <Star x={56} y={44} r={6} />
            </svg>
          </p>
        )}
      </div>
    </div>
  )
}
