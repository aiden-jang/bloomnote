import { afterEach, describe, expect, it, vi } from 'vitest'
import { claimGardens, removeFromAccount } from './account'

afterEach(() => vi.unstubAllGlobals())

const respond = (init: ResponseInit, body: unknown = {}) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(body), init)),
  )

describe('claimGardens', () => {
  it('reports how many were adopted', async () => {
    respond({ status: 200 }, { claimed: 3 })
    expect(await claimGardens(['a', 'b', 'c'], 'owner')).toBe(3)
  })

  it('retains the local entry on an ambiguous success', async () => {
    respond({ status: 200 }, { claimed: 2 })
    expect(await claimGardens(['a'], 'owner')).toBeNull()
    expect(fetch).toHaveBeenCalledWith(
      '/api/mine/claim',
      expect.objectContaining({ headers: expect.objectContaining({ 'X-Bloomnote-Account': 'owner' }) }),
    )
  })

  it('reports null when the server refuses, rather than zero', async () => {
    respond({ status: 401 })
    expect(await claimGardens(['a'], 'owner')).toBeNull()
  })

  it('reports null when the request never lands', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('offline')
      }),
    )
    expect(await claimGardens(['a'], 'owner')).toBeNull()
  })

  it('asks nothing when there is nothing to claim', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    expect(await claimGardens([], 'owner')).toBe(0)
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

describe('removing an account garden', () => {
  it('confirms a successful removal', async () => {
    respond({ status: 200 }, { ok: true })
    await expect(removeFromAccount('AbCdEf', 'owner')).resolves.toBeUndefined()
    expect(fetch).toHaveBeenCalledWith(
      '/api/garden/AbCdEf',
      expect.objectContaining({
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-Bloomnote-Account': 'owner' },
      }),
    )
  })

  it.each([401, 429, 503])('reports a refused removal (%i)', async (status) => {
    respond({ status })
    await expect(removeFromAccount('AbCdEf', 'owner')).rejects.toThrow('Could not remove the garden.')
  })

  it('reports a request that never reached the account', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Offline')))
    await expect(removeFromAccount('AbCdEf', 'owner')).rejects.toThrow()
  })
})
