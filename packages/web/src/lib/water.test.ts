import { afterEach, expect, it, vi } from 'vitest'
import { loadResponses, fetchResponsesBatch, hasWatered, rememberedFeeling, sendFeeling } from './water'

afterEach(() => vi.unstubAllGlobals())

it.each(['null', '[]', '7', '"old data"'])(
  'records a successful response with malformed feeling memory %s',
  async (raw) => {
    const storage = new Map([['bloomnote.feeling.v1', raw]])
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    })
    const response = { waters: 1, feelings: { love: 1 } }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(response)))
    expect(await sendFeeling('AbCdEf', 'love')).toEqual(response)
    expect(rememberedFeeling('AbCdEf')).toBe('love')
    expect(JSON.parse(storage.get('bloomnote.feeling.v1')!)).toEqual({ AbCdEf: 'love' })
  },
)

it('reads every response in a large library without exceeding the API batch limit', async () => {
  const ids = Array.from({ length: 180 }, (_, index) => `garden-${index}`)
  const requests: string[][] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const batch = new URL(url, 'https://bloomnote.test').searchParams.get('ids')!.split(',')
      requests.push(batch)
      return Response.json({
        responses: Object.fromEntries(batch.slice(0, 40).map((id) => [id, { waters: 3, feelings: {} }])),
      })
    }),
  )
  const responses = await fetchResponsesBatch([...ids, ids[0]!])
  expect(Object.keys(responses)).toEqual(ids)
  expect(requests.every((batch) => batch.length <= 40)).toBe(true)
  expect(requests.flat()).toEqual(ids)
})

it('does not publish partial totals when a later response batch fails', async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ responses: { first: { waters: 9, feelings: {} } } }))
    .mockResolvedValueOnce(new Response('', { status: 503 }))
  vi.stubGlobal('fetch', fetcher)
  expect(await fetchResponsesBatch(Array.from({ length: 81 }, (_, index) => String(index)))).toEqual({})
  expect(fetcher).toHaveBeenCalledTimes(2)
})

it('stops remaining lookups when the library is left', async () => {
  const controller = new AbortController()
  const fetcher = vi.fn(async (_url: string, options: RequestInit) => {
    expect(options.signal).toBe(controller.signal)
    controller.abort()
    return Response.json({ responses: { old: { waters: 8, feelings: {} } } })
  })
  vi.stubGlobal('fetch', fetcher)
  expect(
    await fetchResponsesBatch(
      Array.from({ length: 100 }, (_, i) => String(i)),
      controller.signal,
    ),
  ).toEqual({})
  expect(fetcher).toHaveBeenCalledTimes(1)
})

it('sends a feeling without creating a watering gesture', async () => {
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  })
  const fetcher = vi.fn().mockResolvedValue(Response.json({ waters: 0, feelings: { hug: 1 } }))
  vi.stubGlobal('fetch', fetcher)
  expect(await sendFeeling('AbCdEf', 'hug')).toEqual({ waters: 0, feelings: { hug: 1 } })
  expect(fetcher).toHaveBeenCalledTimes(1)
  expect(fetcher).toHaveBeenCalledWith(
    '/api/garden/AbCdEf/feeling',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ feeling: 'hug' }),
      signal: expect.any(AbortSignal),
    }),
  )
  expect(rememberedFeeling('AbCdEf')).toBe('hug')
  expect(hasWatered('AbCdEf')).toBe(false)
})

it.each([
  new Response('', { status: 503 }),
  new Response('invalid json'),
  Response.json({ waters: 3, feelings: { comfort: 1 } }),
  Response.json({ waters: 3, feelings: { love: 0 } }),
  Response.json({ waters: 3, feelings: { love: 'yes' } }),
])('does not remember a feeling after an unsuccessful response', async (response) => {
  const setItem = vi.fn()
  vi.stubGlobal('localStorage', { getItem: () => null, setItem })
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))
  expect(await sendFeeling('AbCdEf', 'love')).toBeNull()
  expect(setItem).not.toHaveBeenCalled()
})

it('distinguishes an empty recap from an incomplete one', async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ responses: {} }))
    .mockResolvedValueOnce(Response.json({ responses: { AbCdEf: { waters: 9, feelings: {} } } }))
    .mockResolvedValueOnce(new Response('', { status: 503 }))
    .mockResolvedValueOnce(Response.json({}))
  vi.stubGlobal('fetch', request)
  expect(await loadResponses(['AbCdEf'])).toEqual({})
  expect(await loadResponses(Array.from({ length: 41 }, (_, j) => String(j)))).toBeNull()
  expect(await loadResponses(['AbCdEf'])).toBeNull()
})

it.each([
  { waters: 2 },
  { waters: -1, feelings: {} },
  { waters: 3, feelings: [] },
  { waters: 0, feelings: { joy: 0.5 } },
  { waters: 0, feelings: { unknown: 1 } },
])('offers a retry instead of rendering malformed counts for %j', async (entry) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ responses: { AbCdEf: entry } })))
  expect(await loadResponses(['AbCdEf'])).toBeNull()
})
