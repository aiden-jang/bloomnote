import { isShortId, type FlowerSpec, type GardenData } from '../garden'
import { cardBloom } from './cardBloom'
import { gardenImpact } from './gardenImpact'
import type { CardData } from './gardenList'
import { gardenMemoryDeck } from './gardenMemories'
import type { GardenResponse } from './water'

export interface AlmanacGarden extends CardData {
  received: boolean
  date: Date
  name: string
  flowers: FlowerSpec[]
}

function isSealed(value: string | undefined, now: Date) {
  if (!value) return false
  const timestamp = Date.parse(value)
  return !Number.isFinite(timestamp) || timestamp > now.getTime()
}

export function almanacGardens(sent: CardData[], received: CardData[], now = new Date()): AlmanacGarden[] {
  const seen = new Set<string>()
  const all: AlmanacGarden[] = []
  function add(card: CardData, kept: boolean) {
    if (!isShortId(card.id) || seen.has(card.id) || isSealed(card.unlockAt, now)) return
    const date = new Date(kept ? (card.receivedAt ?? card.createdAt) : card.createdAt)
    if (!Number.isFinite(date.getTime())) return
    seen.add(card.id)
    const name = (kept ? card.from : card.to)?.trim() || 'someone'
    const colors = card.swatches.filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 7)
    const flowers = (colors.length ? colors : ['#cbd6c2']).map((color, i) => cardBloom(color, card.id, i))
    all.push({ ...card, received: kept, date, name, flowers })
  }
  sent.forEach((card) => add(card, false))
  received.forEach((card) => add(card, true))
  return all.sort((a, b) => b.date.getTime() - a.date.getTime())
}

// Anniversaries lead the deck, but a new collection can have a postcard on day one.
export function postcardDeck(gardens: AlmanacGarden[], now = new Date()) {
  const memories = gardenMemoryDeck(gardens, now)
  const picked = new Set(memories.map((g) => g.id))
  return [...memories, ...gardens.filter((g) => !picked.has(g.id))]
}

export function almanacDetail(garden: GardenData | null, now = new Date()) {
  if (!garden) return { status: 'missing' } as const
  if (isSealed(garden.unlockAt, now)) return { status: 'sealed' } as const
  return {
    status: 'ready' as const,
    message: typeof garden.message === 'string' ? garden.message : '',
    flowers: garden.flowers,
  }
}

interface Month {
  key: string
  date: Date
  ids: string[]
}
export function recapMonths(gardens: AlmanacGarden[]) {
  const months = new Map<string, Month>()
  for (const { id, date, received } of gardens) {
    if (received) continue
    const key = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0')
    const month = months.get(key) ?? { key, date, ids: [] as string[] }
    month.ids.push(id)
    months.set(key, month)
  }
  return [...months.values()]
}

// Responses are cumulative. The month selects when the gardens were sent.
export function recapData(month: Month, responses: Record<string, GardenResponse>) {
  const { totalWaters, totalFeelings } = gardenImpact(month.ids, responses)
  return {
    month: month.date.toLocaleString('en-US', { month: 'long' }),
    year: month.date.getFullYear(),
    gardens: month.ids.length,
    waterings: totalWaters,
    feelings: totalFeelings,
  }
}
