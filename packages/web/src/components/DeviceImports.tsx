import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { loadSentGardens } from '../lib/mine'
import { claimGardens } from '../lib/account'
import styles from './MyGardens.module.css'

export function DeviceImports({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth()
  const [local] = useState(() => loadSentGardens())
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState('')
  if (!local.length || !user) return null

  async function adopt(id: string, accountId: string) {
    if (pending) return
    setPending(id)
    setError('')
    const count = await claimGardens([id], accountId)
    setPending(null)
    if (count === 1) onSaved()
    else
      setError(
        count === null
          ? 'Couldn’t confirm the save. Your device copy is safe. Check your account and try again.'
          : 'This garden couldn’t be added. It may already belong to an account. The device copy is unchanged.',
      )
  }

  return (
    <details className={styles.notice}>
      <summary>Gardens on this device ({local.length})</summary>
      <p>Choose which gardens to save to {user.email}. Leave the others on this device.</p>
      {error && <p role="alert">{error}</p>}
      {local.map((garden) => (
        <div key={garden.id}>
          <a href={'/g/' + encodeURIComponent(garden.id)}>{garden.to ? 'for ' + garden.to : 'open garden'}</a>{' '}
          <button
            className={styles.emptyLink}
            type="button"
            disabled={pending !== null}
            onClick={() => adopt(garden.id, user.id)}
          >
            {pending === garden.id ? 'saving…' : 'save to ' + user.email}
          </button>
        </div>
      ))}
    </details>
  )
}
