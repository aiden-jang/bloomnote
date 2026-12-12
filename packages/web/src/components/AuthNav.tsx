import { useAuth } from '../auth/AuthContext'
import styles from './AuthNav.module.css'

export function AuthNav() {
  const { user, loading, sessionError, retrySession, login, logout, accountUrl } = useAuth()

  return (
    <div className={styles.links}>
      <nav className={user ? styles.signedIn : styles.navigation} aria-label="Bloomnote">
        <a href="/">write a note</a>
        <a href="/mine">your gardens</a>
      </nav>
      {!loading &&
        (user ? (
          <>
            <a className={styles.account} href={accountUrl} title={user.displayName}>
              <span>{user.displayName}</span>
            </a>
            <button type="button" onClick={() => logout()}>
              sign out
            </button>
          </>
        ) : (
          <button type="button" onClick={() => (sessionError ? void retrySession() : login())}>
            {sessionError ? 'retry sign-in check' : 'sign in'}
          </button>
        ))}
    </div>
  )
}
