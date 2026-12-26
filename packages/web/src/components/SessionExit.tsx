import { useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import styles from './SessionExit.module.css'

export function SessionExit() {
  const { logout, globalLogoutUrl, user } = useAuth()
  const dialog = useRef<HTMLDialogElement>(null)
  const [state, setState] = useState<'ready' | 'pending' | 'error'>('ready')
  const pending = state === 'pending'
  async function leave() {
    if (pending) return
    setState('pending')
    try {
      await logout()
      dialog.current?.close()
    } catch {
      setState('error')
    }
  }
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()}>
        sign out
      </button>
      <dialog aria-labelledby="exit-title" className={styles.exit} ref={dialog}>
        <h2 id="exit-title">Sign out of Bloomnote?</h2>
        <p>
          Your account gardens stay saved for {user?.email}. You’ll still be signed in to Accounts and other
          apps.
        </p>
        {state === 'error' && <p role="alert">Couldn’t confirm sign-out. Try again.</p>}
        <button type="button" disabled={pending} onClick={leave}>
          {pending ? 'signing out…' : 'sign out of Bloomnote'}
        </button>
        {!pending && (
          <a href={globalLogoutUrl} rel="noreferrer">
            sign out of Accounts and apps…
          </a>
        )}
        <button type="button" onClick={() => dialog.current?.close()}>
          cancel
        </button>
      </dialog>
    </>
  )
}
