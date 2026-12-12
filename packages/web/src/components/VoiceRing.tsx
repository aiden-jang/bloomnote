import { useEffect, useRef, useState } from 'react'
import { MAX_SECONDS } from '../lib/voiceMemory'
import styles from './VoiceRing.module.css'

// Decorative bars. Their fill tracks the audio element without connecting a second audio source.
const bars = [
  4, 8, 6, 13, 19, 12, 6, 9, 14, 10, 15, 20, 25, 17, 12, 18, 9, 5, 8, 12, 7, 4, 8, 15, 21, 15, 9, 7, 17, 24,
  19, 12, 9, 5, 8, 6, 11, 20, 16, 8, 12, 5, 9, 4,
]

function Clock({ seconds }: { seconds: number }) {
  return (
    <span role="timer">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
    </span>
  )
}

export function VoiceRecording({ onStop }: { onStop: () => void }) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const timer = setInterval(() => {
      setSeconds(Math.min(MAX_SECONDS, Math.floor((Date.now() - start) / 1000)))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.stop}
        aria-label="stop recording"
        title="stop recording"
        onClick={onStop}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      </button>
      <span role="status">recording…</span>
      <Clock seconds={seconds} />
    </div>
  )
}

export function VoiceRing({
  blob,
  seconds,
  onDelete,
}: {
  blob: Blob
  seconds: number
  onDelete: () => void
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const url = URL.createObjectURL(blob)
    audio.src = url
    return () => {
      audio.pause()
      audio.removeAttribute('src')
      URL.revokeObjectURL(url)
    }
  }, [blob])

  async function toggle(): Promise<void> {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      return
    }
    setFailed(false)
    try {
      await audio.play()
    } catch {
      setPlaying(false)
      setFailed(true)
    }
  }

  const action = playing ? 'Pause this voice memory' : 'Play this voice memory'
  return (
    <>
      <div className={styles.wrap}>
        <button
          type="button"
          className={styles.play}
          onClick={() => void toggle()}
          aria-label={action}
          title={action}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="currentColor">
            <path d={playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4 20 12 7 20Z'} />
          </svg>
        </button>
        <span className={styles.wave} aria-hidden>
          {bars.map((height, index) => (
            <i key={index} style={{ height, opacity: index * seconds < elapsed * bars.length ? 1 : 0.52 }} />
          ))}
        </span>
        <Clock seconds={Math.max(0, Math.ceil(seconds - elapsed))} />
        <button
          type="button"
          className={styles.remove}
          onClick={onDelete}
          aria-label="Delete this voice memory"
          title="Delete this voice memory"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            fill="none"
            aria-hidden
          >
            <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />
          </svg>
        </button>
        {/* The recording belongs to the listener and has no separate caption track. */}
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <audio
          ref={audioRef}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
          onEnded={() => {
            setPlaying(false)
            setElapsed(0)
          }}
        />
      </div>
      {failed && <p role="status">couldn’t play this recording. Try again.</p>}
    </>
  )
}
