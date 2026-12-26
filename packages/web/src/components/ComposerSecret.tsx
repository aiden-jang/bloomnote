import { useState } from 'react'
import { occasionTone } from '../lib/occasions'
import styles from './Composer.module.css'

export default function ComposerSecret({
  occasion,
  value,
  onChange,
}: {
  occasion: string
  value: string
  onChange: (value: string) => void
}) {
  const [expanded, setExpanded] = useState(!!value)
  return (
    <details
      className={styles.secretNote}
      open={expanded}
      onToggle={(e) => setExpanded(e.currentTarget.open)}
    >
      <summary>
        <svg viewBox="0 0 32 24" width="26" height="20" aria-hidden="true">
          <rect x="1" y="2" width="30" height="20" rx="3" fill="#ffd9c8" stroke="#c68173" />
          <path d="M2 4L16 15L30 4" stroke="#c68173" fill="none" />
          <circle cx="16" cy="14" r="4" fill="var(--green-mid)" />
        </svg>
        add a secret
      </summary>
      <div className={styles.secretNoteField}>
        <label htmlFor="secret-note">a little aside they can tap to reveal</label>
        <p id="secret-access">Anyone with the link can read this, even before a scheduled opening.</p>
        <textarea
          id="secret-note"
          aria-describedby="secret-access"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            occasionTone(occasion) === 'ordinary'
              ? 'p.s. there was one more thing.'
              : 'One more thing you’d like them to know.'
          }
          rows={2}
          maxLength={140}
        />
        <span>{value.length}/140</span>
      </div>
    </details>
  )
}
