import { useEffect, useMemo, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/motion'
import { graphemes } from '../lib/graphemes'
import styles from './BouquetNote.module.css'

interface Props {
  note: string
  instant?: boolean
}

// ~22ms reads as a brisk stream: fast enough not to test patience, slow enough to feel written.
const TYPE_MS = 22

export default function BouquetNote({ note, instant = false }: Props) {
  const text = note.trim()
  const parts = useMemo(() => graphemes(text), [text])
  const reduced = instant || prefersReducedMotion()
  const [count, setCount] = useState(reduced ? parts.length : 0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!parts.length) return
    if (reduced) {
      setCount(parts.length)
      return
    }
    setCount(0)
    timerRef.current = setInterval(() => {
      setCount((c) => {
        if (c >= parts.length) {
          if (timerRef.current) clearInterval(timerRef.current)
          return c
        }
        return c + 1
      })
    }, TYPE_MS)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [parts, reduced])

  if (!text) return null

  const typing = count < parts.length

  return (
    <div className={styles.wrap}>
      <p className={styles.label}>
        <span className={styles.sparkle} aria-hidden>
          ✦
        </span>
        why these flowers
      </p>
      <p className={styles.text}>
        <span className={styles.stream} aria-hidden>
          {parts.slice(0, count).join('')}
        </span>
        {typing && <span className={styles.cursor} aria-hidden />}
        {/* Full text for screen readers. The visible stream is hidden from them, because a character at
            a time reads as gibberish. */}
        <span className={styles.srOnly}>{text}</span>
      </p>
    </div>
  )
}
