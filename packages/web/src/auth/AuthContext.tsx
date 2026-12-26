import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { loginUrl, logoutUrl } from '@aidenjang/auth-client'
import { startAppSignIn } from '@aidenjang/auth-client/app-session'

// Identity comes from the same-origin /api/me, never a cross-origin fetch. In dev the auth
// Worker serves login and API from one origin on :34100, so default there rather than sending
// local logins to production. VITE_AUTH_URL overrides either way.
export const AUTH_ORIGIN =
  import.meta.env.VITE_AUTH_URL ??
  (import.meta.env.DEV ? 'http://localhost:34100' : 'https://accounts.aidenjang.com')

interface AuthUser {
  id: string
  email: string
  displayName: string
}

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  sessionError: boolean
  retrySession: () => Promise<void>
  login: () => void
  loginError: boolean
  isolated: boolean
  logout: () => Promise<void>
  globalLogoutUrl: string
  accountUrl: string
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }): ReactNode {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState(false)
  const [isolated, setIsolated] = useState(false)
  const [loginError, setLoginError] = useState(false)
  const request = useRef<AbortController | null>(null)

  const retrySession = useCallback(async () => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setLoading(true)
    setSessionError(false)
    setLoginError(false)
    // Settle the screen even if a browser's aborted fetch never rejects.
    const timeout = window.setTimeout(() => {
      if (request.current !== controller) return
      setUser(null)
      setSessionError(true)
      setLoading(false)
      controller.abort()
    }, 10_000)
    const stopTimeout = () => window.clearTimeout(timeout)
    controller.signal.addEventListener('abort', stopTimeout, { once: true })
    try {
      const response = await fetch('/api/me', {
        credentials: 'same-origin',
        redirect: 'error',
        cache: 'no-store',
        signal: controller.signal,
      })
      if (!response.ok) throw new Error('Session unavailable')
      const data = (await response.json()) as { user: AuthUser | null; mode?: string }
      const { user, mode } = data
      if (
        (mode !== undefined && mode !== 'isolated') ||
        (user !== null &&
          (!user ||
            typeof user.id !== 'string' ||
            !user.id ||
            typeof user.displayName !== 'string' ||
            typeof user.email !== 'string'))
      )
        throw new Error('Invalid session')
      if (request.current === controller && !controller.signal.aborted) {
        setIsolated(mode === 'isolated')
        setUser(user)
      }
    } catch {
      if (request.current === controller && !controller.signal.aborted) {
        setUser(null)
        setSessionError(true)
      }
    } finally {
      stopTimeout()
      controller.signal.removeEventListener('abort', stopTimeout)
      if (request.current === controller) setLoading(false)
    }
  }, [])
  useEffect(() => {
    void retrySession()
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) void retrySession()
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'bloomnote:session') void retrySession()
    }
    window.addEventListener('pageshow', restore)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('pageshow', restore)
      window.removeEventListener('storage', onStorage)
      request.current?.abort()
      request.current = null
    }
  }, [retrySession])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      sessionError,
      retrySession,
      isolated,
      loginError,
      login: () => {
        if (loading || sessionError) return
        setLoginError(false)
        if (isolated) {
          void startAppSignIn().catch(() => setLoginError(true))
          return
        }
        // Legacy redirects can carry the library path, but never gift IDs or private queries.
        const next = window.location.pathname === '/mine' ? '/mine' : '/'
        window.location.assign(loginUrl(AUTH_ORIGIN, window.location.origin + next))
      },
      logout: async () => {
        const res = await fetch('/auth/logout', {
          method: 'POST',
          credentials: 'same-origin',
          redirect: 'error',
          referrerPolicy: 'origin',
          cache: 'no-store',
          signal: AbortSignal.timeout(10_000),
        })
        if (!res.ok || (await res.json()).ok !== true) throw new Error('Sign-out unavailable')
        request.current?.abort()
        setUser(null)
        try {
          window.localStorage.setItem('bloomnote:session', crypto.randomUUID())
        } catch {
          // Site storage may be disabled. The server already revoked the session.
        }
      },
      globalLogoutUrl: typeof window === 'undefined' ? '' : logoutUrl(AUTH_ORIGIN, window.location.origin),
      accountUrl: new URL('/account', AUTH_ORIGIN).toString(),
    }),
    [user, loading, sessionError, retrySession, isolated, loginError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
