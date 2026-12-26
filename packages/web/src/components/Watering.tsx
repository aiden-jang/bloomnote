import { useEffect, type CSSProperties, useRef, useState } from 'react'
import {
  fetchGardenResponse,
  hasWatered,
  rememberedFeeling,
  rememberWatered,
  sendFeeling,
  sendWater,
  watersLabel,
  type Feeling,
} from '../lib/water'
import { playWater } from '../sound'
import { occasionTone } from '../lib/occasions'
import FeelingMark from './FeelingMark'
import styles from './Watering.module.css'

interface Props {
  gardenId: string
  from?: string | undefined
  onWatered: () => void
  occasion?: string | undefined
}

export default function Watering({ gardenId, from, onWatered, occasion }: Props) {
  const [waters, setWaters] = useState(0)
  const [watered, setWatered] = useState<'saved' | 'poured' | null>(() =>
    hasWatered(gardenId) ? 'saved' : null,
  )
  const [pending, setPending] = useState<Feeling | 'water' | null>(null)
  const [feeling, setFeeling] = useState<{ kind: Feeling; fresh: boolean } | null>(() => {
    const saved = rememberedFeeling(gardenId)
    return saved ? { kind: saved, fresh: false } : null
  })
  const [feelings, setFeelings] = useState<Partial<Record<Feeling, number>>>({})
  const [error, setError] = useState<string | null>(null)
  const busyRef = useRef(false)
  const interacted = useRef(false)
  const name = from?.trim() || 'them'
  const gentle = occasionTone(occasion) === 'sensitive'
  const choices: Feeling[] = gentle ? ['love', 'comfort', 'hug'] : ['love', 'comfort', 'joy', 'hug']

  useEffect(() => {
    let cancelled = false
    void fetchGardenResponse(gardenId).then((response) => {
      if (!cancelled && !interacted.current) {
        setWaters(response.waters)
        setFeelings(response.feelings)
      }
    })
    return () => {
      cancelled = true
    }
  }, [gardenId])

  const water = async (): Promise<void> => {
    if (watered || busyRef.current) return
    busyRef.current = true
    interacted.current = true
    setPending('water')
    // The gesture and drops happen on tap; a failed count update never asks for another watering.
    setWatered('poured')
    playWater()
    rememberWatered(gardenId)
    onWatered()
    const n = await sendWater(gardenId)
    if (n !== null) setWaters(n)
    busyRef.current = false
    setPending(null)
  }

  const respond = async (next: Feeling): Promise<void> => {
    if (feeling || busyRef.current) return
    busyRef.current = true
    interacted.current = true
    setPending(next)
    setError(null)
    const response = await sendFeeling(gardenId, next)
    if (response) {
      setFeeling({ kind: next, fresh: true })
      setFeelings(response.feelings)
      setWaters((current) => Math.max(current, response.waters))
    } else setError('Couldn’t send that feeling. Try again.')
    busyRef.current = false
    setPending(null)
  }

  const echoes = Object.entries(feelings).filter(
    (entry): entry is [Feeling, number] =>
      Object.hasOwn(FEELING_COPY, entry[0]) && typeof entry[1] === 'number' && entry[1] > 0,
  )

  return (
    <div className={styles.row} data-gentle={gentle}>
      <div className={styles.main}>
        {feeling ? (
          <div className={styles.sent} role="status" style={tone(feeling.kind)} data-fresh={feeling.fresh}>
            <div className={styles.flight} aria-hidden>
              {feeling.fresh &&
                !gentle &&
                Array.from({ length: 6 }, (_, i) => (
                  <i
                    key={i}
                    style={
                      {
                        '--feeling-deg': `${i * 60 + 8}deg`,
                        '--feeling-delay': `${(i % 3) * 0.07}s`,
                      } as CSSProperties
                    }
                  />
                ))}
              <FeelingMark kind={feeling.kind} />
            </div>
            <p>
              Sent {name} <em>{FEELING_COPY[feeling.kind].sent}.</em>
            </p>
          </div>
        ) : (
          <div role="group" aria-label="send a feeling back">
            <div className={styles.prompt}>
              <span aria-live="polite">
                {pending && pending !== 'water'
                  ? `Sending ${FEELING_COPY[pending].sent}…`
                  : `Send ${name} a feeling`}
              </span>
            </div>
            <div className={styles.feelingsChips}>
              {choices.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  disabled={pending !== null}
                  aria-busy={pending === kind}
                  onClick={() => void respond(kind)}
                  style={tone(kind)}
                >
                  <FeelingMark kind={kind} />
                  <span>{FEELING_COPY[kind].label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <div className={styles.watering}>
        <button
          type="button"
          className={styles.btn}
          onClick={() => void water()}
          disabled={pending !== null || !!watered}
          data-poured={watered === 'poured'}
        >
          <FeelingMark kind="water" />
          <span aria-live="polite">{watered ? 'Garden watered' : 'Water the garden'}</span>
          {watered && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="m4 10 4 4 8-9" />
            </svg>
          )}
        </button>
        {waters > 0 && <span className={styles.count}>{watersLabel(waters)}</span>}
      </div>
      {(watered || feeling) && echoes.length > 0 && (
        <p className={styles.feelingEcho}>
          {echoes.map(([kind, count]) => `${FEELING_COPY[kind].emoji} ${count}`).join('  ·  ')}
        </p>
      )}
    </div>
  )
}

const FEELING_COPY: Record<Feeling, { emoji: string; label: string; sent: string; hue: string }> = {
  love: { emoji: '♡', label: 'Love', sent: 'a little love', hue: '#dc7389' },
  comfort: { emoji: '☁', label: 'Comfort', sent: 'some comfort', hue: '#849ecd' },
  joy: { emoji: '✦', label: 'Joy', sent: 'a spark of joy', hue: '#e2ad3b' },
  hug: { emoji: 'ʕっ•ᴥ•ʔっ', label: 'A hug', sent: 'a warm hug', hue: '#c08256' },
}

function tone(kind: Feeling): CSSProperties {
  return { '--feeling-tone': FEELING_COPY[kind].hue } as CSSProperties
}
