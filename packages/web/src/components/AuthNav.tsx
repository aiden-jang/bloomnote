import { SessionExit } from './SessionExit'
import { useAuth } from '../auth/AuthContext'
import styles from './AuthNav.module.css'

export function AuthNav() {
  const {
    user,
    loading,
    sessionError,
    retrySession,
    login,
    loginError,
    isolated,
    globalLogoutUrl,
    accountUrl,
  } = useAuth()

  return (
    <div className={styles.links}>
      <nav className={user ? styles.signedIn : styles.navigation} aria-label="Bloomnote">
        <a href="/">write a note</a>
        <a href="/mine">your gardens</a>
      </nav>
      {loginError && <span role="alert">Couldn’t start sign-in. Try again.</span>}
      {!loading &&
        (user ? (
          <>
            <a className={styles.account} href={accountUrl} title={user.displayName}>
              <span>{user.displayName}</span>
            </a>
            {isolated ? (
              <SessionExit />
            ) : (
              <button type="button" onClick={() => window.location.assign(globalLogoutUrl)}>
                sign out
              </button>
            )}
          </>
        ) : (
          <button type="button" onClick={() => (sessionError ? void retrySession() : login())}>
            {sessionError ? 'retry sign-in check' : 'sign in'}
          </button>
        ))}
    </div>
  )
}
