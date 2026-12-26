import type { MiddlewareHandler } from 'hono'

/** Conservative CSP the Vite SPAs run under unchanged. 'unsafe-inline' is on style-src only,
    because Vite inlines critical CSS and React sets inline styles. Anonymous analytics uses the same-origin aggregate endpoint.
    Ambient URL beacons are blocked to keep private paths out of traffic reports. */
export const DEFAULT_CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob:",
  "font-src 'self' https://fonts.gstatic.com data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  'upgrade-insecure-requests',
].join('; ')

/** Optional voice keepsakes need a same-origin microphone; other device APIs stay disabled. */
const DEFAULT_PERMISSIONS_POLICY =
  'camera=(), microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=()'

export interface SecurityHeaderOptions {
  csp?: string
  permissionsPolicy?: string
}

export function securityHeaders(opts: SecurityHeaderOptions = {}): Record<string, string> {
  return {
    'Content-Security-Policy': opts.csp ?? DEFAULT_CSP,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
    'Permissions-Policy': opts.permissionsPolicy ?? DEFAULT_PERMISSIONS_POLICY,
  }
}

export function applySecurityHeaders(headers: Headers, opts: SecurityHeaderOptions = {}): Headers {
  for (const [key, value] of Object.entries(securityHeaders(opts))) headers.set(key, value)
  return headers
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/** Sibling apps are same-site. Compare browser write origins before resolving identity. */
export function enforceSameOrigin(request: Request): Response | null {
  if (SAFE_METHODS.has(request.method)) return null
  const origin = request.headers.get('Origin')
  if (origin === null) return null
  let originUrl: URL
  try {
    originUrl = new URL(origin)
  } catch {
    return forbidden()
  }
  const target = new URL(request.url)
  const local = (host: string) => host === 'localhost' || host === '127.0.0.1'
  if (local(target.hostname) && local(originUrl.hostname)) return null
  if (origin !== target.origin) return forbidden()
  return null
}

function forbidden(): Response {
  return new Response(JSON.stringify({ error: 'cross-origin request rejected' }), {
    status: 403,
    headers: { 'Content-Type': 'application/json' },
  })
}

export interface HardenOptions extends SecurityHeaderOptions {
  csrf?: boolean
}

export function harden(opts: HardenOptions = {}): MiddlewareHandler {
  const { csrf = true, ...headerOpts } = opts
  return async (c, next) => {
    if (csrf) {
      const blocked = enforceSameOrigin(c.req.raw)
      if (blocked) return blocked
    }
    await next()
    const res = c.res
    if (res.status === 101) return
    const headers = new Headers(res.headers)
    applySecurityHeaders(headers, headerOpts)
    c.res = new Response(res.body, { status: res.status, statusText: res.statusText, headers })
  }
}
