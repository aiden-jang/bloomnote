import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { afterEach, expect, it, vi } from 'vitest'
import app from '../src/index.js'
import type { Env } from '../src/env.js'
import { listMine } from '../src/gardens.js'
import { testEnv } from './helpers.js'

const origin = 'https://bloomnote.aidenjang.com'
const legacy = 'platform_session=legacy'
const token = 'b'.repeat(43)
const cookie = '__Host-bloomnote-session=' + token + '; ' + legacy
const user = { id: 'owner', email: 'owner@example.test', displayName: 'Ava', emailVerified: true }
const isolated = { ...testEnv, APP_SESSIONS: 'isolated' }
const fixture = (reply: () => Response): Env => ({ ...isolated, ACCOUNTS: { fetch: async () => reply() } })
const active = fixture(() => Response.json({ user }))
const garden = {
  flowers: [
    {
      name: 'Rose',
      meaning: 'Kindness',
      petalColors: ['#e11d48', '#f43f5e', '#fb7185'],
      centerColor: '#ffc53d',
      stemColor: '#7c9a6e',
      petalShape: 'round',
      petalCount: 8,
      stemHeight: 92,
    },
  ],
  message: 'Hi',
  from: 'Aria',
  to: 'Bo',
}

async function send(
  path: string,
  env: Env,
  method = 'GET',
  body?: unknown,
  account = 'owner',
  credential = cookie,
  source = origin,
) {
  const ctx = createExecutionContext()
  const response = await app.fetch(
    new Request(origin + path, {
      method,
      headers: {
        cookie: credential,
        origin: source,
        'Content-Type': 'application/json',
        'X-Bloomnote-Account': account,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }),
    env,
    ctx,
  )
  await waitOnExecutionContext(ctx)
  return response
}

afterEach(() => vi.unstubAllGlobals())

it('does not consult a shared session on a missing or invalid app cookie, outage or configuration error', async () => {
  const legacyLookup = vi.fn(async () => Response.json({ user }))
  vi.stubGlobal('fetch', legacyLookup)
  const me = await send('/api/me', active, 'GET', undefined, 'owner', legacy)
  expect(await me.json()).toEqual({ user: null, mode: 'isolated' })
  expect(
    (
      await send(
        '/api/mine',
        fixture(() => Response.json({ error: 'INVALID_SESSION' }, { status: 401 })),
      )
    ).status,
  ).toBe(401)
  for (const bad of [
    { ...active, APP_SESSIONS: 'typo' },
    { ...active, APP_SESSIONS: '' },
    { ...active, AUTH_URL: 'https://wrong.test' },
    fixture(() => Response.json({ error: 'INVALID_CLIENT' }, { status: 403 })),
    fixture(() => Response.json({ user: { id: 'owner' } })),
    fixture(() => Response.json({ error: 'UNAVAILABLE' }, { status: 503 })),
  ]) {
    expect((await send('/api/me', bad)).status).toBe(503)
    expect((await send('/api/backup/export', bad)).status).toBe(503)
  }
  expect(legacyLookup).not.toHaveBeenCalled()
})

it('keeps gift paths local and revokes the app session using only its assigned binding', async () => {
  const calls: Array<{ path: string; body: Record<string, string> }> = []
  const auth: Env = {
    ...isolated,
    ACCOUNTS: {
      async fetch(req) {
        const path = new URL(req.url).pathname
        const body = await req.json<Record<string, string>>()
        calls.push({ path, body })
        if (path === '/begin') return Response.json({ request: 'r'.repeat(43) })
        if (path === '/exchange')
          return Response.json({ token, expiresAt: new Date(Date.now() + 60_000).toISOString() })
        if (path === '/resolve') return Response.json({ user })
        return Response.json({ ok: true })
      },
    },
  }
  const returnTo = '/g/AbCdEf?wrap=private#private'
  const start = await send('/auth/start', auth, 'POST', { returnTo }, 'owner', legacy)
  expect(start.status).toBe(303)
  expect(start.headers.get('location')).toBe(
    'https://accounts.aidenjang.com/authorize?request=' + 'r'.repeat(43),
  )
  const flow = start.headers.get('set-cookie')!.split(';')[0]!
  const state = calls[0]!.body.state
  const callback = await send(
    '/auth/callback?state=' + state + '&code=' + 'c'.repeat(43),
    auth,
    'GET',
    undefined,
    'owner',
    flow,
  )
  expect(callback.status).toBe(303)
  expect(callback.headers.get('cache-control')).toContain('no-store')
  expect(callback.headers.get('referrer-policy')).toBe('no-referrer')
  expect(callback.headers.get('location')).toBe(origin + returnTo)
  expect(callback.headers.get('set-cookie')).toContain('__Host-bloomnote-session=')
  expect(await (await send('/api/me', auth)).json()).toEqual({
    mode: 'isolated',
    user: { id: user.id, email: user.email, displayName: user.displayName },
  })
  expect(
    (await send('/auth/logout', auth, 'POST', undefined, 'owner', cookie, 'https://worth.aidenjang.com'))
      .status,
  ).toBe(403)
  const end = await send('/auth/logout', auth, 'POST')
  expect(end.status).toBe(200)
  expect(end.headers.get('set-cookie')).toContain('__Host-bloomnote-session=;')
  expect(end.headers.get('set-cookie')).not.toContain('platform_session')
  expect(calls.map((call) => call.path)).toEqual(['/begin', '/exchange', '/resolve', '/revoke'])
  expect(calls.every((call) => call.body.clientId === 'bloomnote')).toBe(true)
  expect(JSON.stringify(calls)).not.toMatch(/AbCdEf|private|legacy/)
})

it('refuses stale account reads and mutations before touching a switched account', async () => {
  for (const [path, method] of [
    ['/api/mine', 'GET'],
    ['/api/backup/export', 'GET'],
    ['/api/mine/claim', 'POST'],
    ['/api/garden/AbCdEf/receive', 'POST'],
    ['/api/garden/AbCdEf', 'DELETE'],
    ['/api/backup/restore', 'POST'],
  ] as const) {
    expect((await send(path, active, method, undefined, 'previous')).status).toBe(409)
  }
})

it('sends anonymously through an outage or account switch and accepts a later confirmed claim', async () => {
  const ids = []
  for (const [service, expected] of [
    [fixture(() => Response.json({}, { status: 503 })), 'owner'],
    [active, 'previous'],
    [active, ''],
  ] as const) {
    const sent = await send('/api/garden', service, 'POST', garden, expected)
    expect(sent.status).toBe(200)
    ids.push((await sent.json<{ id: string }>()).id)
  }
  expect((await listMine(testEnv, user.id)).sent).toEqual([])
  const claimed = await send('/api/mine/claim', active, 'POST', { ids: [ids[0]] })
  expect(await claimed.json()).toEqual({ claimed: 1 })
  expect((await listMine(testEnv, user.id)).sent.map((g) => g.id)).toEqual([ids[0]])
  const owned = await send('/api/garden', active, 'POST', garden)
  const { id } = await owned.json<{ id: string }>()
  expect((await listMine(testEnv, user.id)).sent.map((g) => g.id)).toContain(id)
})
