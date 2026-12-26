const KEY = 'bloomnote.watered.v1'
/** Plenty for one person's gardens, and small enough that the key can never grow unbounded. */
const REMEMBER_LIMIT = 200
const FEELING_KEY = 'bloomnote.feeling.v1'
export type Feeling = 'love' | 'comfort' | 'joy' | 'hug'
export type GardenResponse = { waters: number; feelings: Partial<Record<Feeling, number>> }

/**
 * Write, or don't.
 *
 * Private mode and disabled storage both throw here, and forgetting is harmless: the button comes
 * back and the server still holds the real count.
 */
function remember(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // See above.
  }
}

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    // Junk in the key reads as nothing watered, which is the safe direction.
    return []
  }
}

export function hasWatered(id: string): boolean {
  return read().includes(id)
}

export function rememberWatered(id: string): void {
  const ids = read().filter((x) => x !== id)
  ids.push(id)
  remember(KEY, ids.slice(-REMEMBER_LIMIT))
}

export function rememberedFeeling(id: string): Feeling | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(FEELING_KEY) ?? '{}') as Record<string, unknown>
    const value = parsed[id]
    return value === 'love' || value === 'comfort' || value === 'joy' || value === 'hug' ? value : null
  } catch {
    return null
  }
}

export function rememberFeeling(id: string, feeling: Feeling): void {
  let parsed: Record<string, unknown> = {}
  try {
    const value: unknown = JSON.parse(localStorage.getItem(FEELING_KEY) ?? '{}')
    if (value !== null && typeof value === 'object' && !Array.isArray(value))
      parsed = value as Record<string, unknown>
  } catch {
    // A junk key reads as no memory at all, which is the same as never having answered.
  }
  const entries = Object.entries(parsed)
    .filter(([gardenId]) => gardenId !== id)
    .slice(-(REMEMBER_LIMIT - 1))
  remember(FEELING_KEY, Object.fromEntries([...entries, [id, feeling]]))
}

export async function fetchGardenResponse(id: string): Promise<GardenResponse> {
  try {
    const response = await fetch(`/api/garden/${id}/response`)
    if (!response.ok) return { waters: 0, feelings: {} }
    const result: unknown = await response.json()
    return validResponse(result) ? result : { waters: 0, feelings: {} }
  } catch {
    return { waters: 0, feelings: {} }
  }
}

export async function sendFeeling(id: string, feeling: Feeling): Promise<GardenResponse | null> {
  try {
    const response = await fetch(`/api/garden/${id}/feeling`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ feeling }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) return null
    const result: unknown = await response.json()
    if (!validResponse(result) || !result.feelings[feeling]) return null
    rememberFeeling(id, feeling)
    return result
  } catch {
    return null
  }
}

function validResponse(value: unknown): value is GardenResponse {
  if (!value || typeof value !== 'object') return false
  const { waters, feelings } = value as Partial<GardenResponse>
  const count = (n: unknown) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
  if (!count(waters) || !feelings || typeof feelings !== 'object' || Array.isArray(feelings)) return false
  return Object.entries(feelings).every(
    ([kind, n]) => ['love', 'comfort', 'joy', 'hug'].includes(kind) && count(n),
  )
}

export async function loadResponses(
  ids: string[],
  signal?: AbortSignal,
): Promise<Record<string, GardenResponse> | null> {
  const unique = [...new Set(ids)]
  const responses: Record<string, GardenResponse> = {}
  try {
    // The API accepts 40 ids per lookup. Keep the entire library, including older gifts.
    for (let offset = 0; offset < unique.length; offset += 40) {
      if (signal?.aborted) return null
      const batch = unique.slice(offset, offset + 40)
      const response = await fetch(`/api/responses?ids=${encodeURIComponent(batch.join(','))}`, {
        signal: signal ?? null,
      })
      if (!response.ok) return null
      const page = (await response.json()) as { responses?: Record<string, unknown> }
      if (!page.responses || typeof page.responses !== 'object' || Array.isArray(page.responses)) return null
      for (const [id, entry] of Object.entries(page.responses)) {
        if (!batch.includes(id)) continue
        if (!validResponse(entry)) return null
        responses[id] = entry
      }
    }
    return signal?.aborted ? null : responses
  } catch {
    return null
  }
}

export async function fetchResponsesBatch(
  ids: string[],
  signal?: AbortSignal,
): Promise<Record<string, GardenResponse>> {
  return (await loadResponses(ids, signal)) ?? {}
}

export async function sendWater(id: string): Promise<number | null> {
  try {
    const r = await fetch(`/api/garden/${id}/water`, { method: 'POST', signal: AbortSignal.timeout(10_000) })
    if (!r.ok) return null
    const n = ((await r.json()) as { waters?: unknown }).waters
    return typeof n === 'number' && Number.isFinite(n) ? n : null
  } catch {
    return null
  }
}

export function watersLabel(n: number): string {
  if (n <= 0) return ''
  if (n === 1) return 'watered once'
  if (n === 2) return 'watered twice'
  return `watered ${n} times`
}
