// Server-backed account gardens, read cross-device. Anonymous users don't use this; they read
// the on-device archive in lib/mine.ts.

export interface GardenSummary {
  id: string
  from: string
  to: string
  occasion?: string
  createdAt: string
  unlockAt?: string
  swatches: string[]
  receivedAt?: string
  restored?: boolean
}

export async function fetchMine(
  accountId: string,
): Promise<{ sent: GardenSummary[]; received: GardenSummary[] }> {
  const r = await fetch('/api/mine', {
    headers: { 'X-Bloomnote-Account': accountId },
    cache: 'no-store',
    credentials: 'same-origin',
    signal: AbortSignal.timeout(10_000),
  })
  if (!r.ok) throw new Error('Could not load your gardens.')
  return (await r.json()) as { sent: GardenSummary[]; received: GardenSummary[] }
}

/** Count confirms accepted claims. Preserve local records on partial, refused or ambiguous results. */
export async function claimGardens(ids: string[], accountId: string): Promise<number | null> {
  if (ids.length === 0) return 0
  try {
    const r = await fetch('/api/mine/claim', {
      method: 'POST',
      credentials: 'include',
      signal: AbortSignal.timeout(10_000),
      headers: { 'content-type': 'application/json', 'X-Bloomnote-Account': accountId },
      body: JSON.stringify({ ids }),
    })
    if (!r.ok) return null
    const { claimed } = (await r.json()) as { claimed: number }
    return Number.isInteger(claimed) && claimed >= 0 && claimed <= ids.length ? claimed : null
  } catch {
    return null
  }
}

export async function recordReceived(id: string, accountId: string): Promise<boolean> {
  try {
    const r = await fetch(`/api/garden/${id}/receive`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Bloomnote-Account': accountId },
    })
    if (!r.ok) return false
    return ((await r.json()) as { saved?: boolean }).saved === true
  } catch {
    return false
  }
}

export async function removeFromAccount(id: string, accountId: string): Promise<void> {
  const response = await fetch(`/api/garden/${id}`, {
    method: 'DELETE',
    headers: { 'X-Bloomnote-Account': accountId },
    credentials: 'include',
    keepalive: true,
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) throw new Error('Could not remove the garden.')
}
