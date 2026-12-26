import { resolveSession, type SessionOutcome } from '@aidenjang/auth-client'
import { createAppSession } from '@aidenjang/auth-client/app-session'
import type { Context } from 'hono'
import type { Env } from './env.js'
import { checkRate, clientIp } from './rateLimit.js'

type Ctx = Context<{ Bindings: Env }>
type SessionRequest = Pick<Ctx, 'req' | 'env'>
const appOrigin = 'https://bloomnote.aidenjang.com'
const accountsOrigin = 'https://accounts.aidenjang.com'

function adapter(env: Env) {
  if (env.APP_SESSIONS !== 'isolated' || !env.ACCOUNTS || env.AUTH_URL !== accountsOrigin) return null
  return createAppSession({ clientId: 'bloomnote', appOrigin, accountsOrigin, service: env.ACCOUNTS })
}

export async function callerOf(c: SessionRequest): Promise<SessionOutcome> {
  const { APP_SESSIONS, AUTH_URL } = c.env
  if (APP_SESSIONS === 'legacy') return resolveSession(c.req.raw, AUTH_URL, 'bloomnote')
  const service = adapter(c.env)
  return service ? service.resolve(c.req.raw) : { state: 'unavailable' }
}

// Link creation has a three-second browser budget. A slow identity read must leave time for KV.
export async function senderOf(c: Ctx) {
  if (!c.req.header('X-Bloomnote-Account')) return
  let timer: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => resolve(undefined), 1400)
  })
  try {
    const session = await Promise.race([callerOf(c), deadline])
    return session?.state === 'signed-in' && expectedAccount(c, session.user.id) ? session.user.id : undefined
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

export function expectedAccount(c: SessionRequest, id: string) {
  return c.req.header('X-Bloomnote-Account') === id
}

export function refuse(c: Ctx, caller: Exclude<SessionOutcome, { state: 'signed-in' }>): Response {
  return caller.state === 'unavailable'
    ? c.json({ error: 'AUTH_UNAVAILABLE' }, 503, { 'retry-after': '30' })
    : c.json({ error: 'UNAUTHENTICATED' }, 401)
}

export async function identity(c: Ctx) {
  const session = await callerOf(c)
  if (session.state === 'unavailable') return refuse(c, session)
  const user = session.state === 'signed-in' ? session.user : null
  return c.json({
    user: user ? { id: user.id, email: user.email, displayName: user.displayName } : null,
    ...(c.env.APP_SESSIONS === 'isolated' ? { mode: 'isolated' } : {}),
  })
}

export function sessionAction(action: 'start' | 'callback' | 'logout') {
  return async (c: Ctx): Promise<Response> => {
    const service = adapter(c.env)
    if (!service) return c.json({ error: 'AUTH_UNAVAILABLE' }, 503)
    const limit = await checkRate(c.env, 'auth-' + action, clientIp(c.req.raw.headers), 30)
    if (!limit.ok) return c.json({ error: 'RATE_LIMITED' }, 429, { 'Retry-After': String(limit.retryAfter) })
    return service[action](c.req.raw)
  }
}
