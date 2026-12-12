import { gardenImpact } from './gardenImpact'
import type { Feeling, GardenResponse } from './water'

export type ResponseKind = Feeling | 'water'
export const responseKinds: readonly ResponseKind[] = ['love', 'joy', 'comfort', 'hug', 'water']

interface Group<T> {
  total: number
  entries: { garden: T; count: number }[]
}

type Groups<T> = Record<ResponseKind, Group<T>>

export function almanacResponses<T extends { id: string }>(
  gardens: T[],
  responses: Record<string, GardenResponse>,
) {
  const groups: Groups<T> = {
    love: { total: 0, entries: [] },
    joy: { total: 0, entries: [] },
    comfort: { total: 0, entries: [] },
    hug: { total: 0, entries: [] },
    water: { total: 0, entries: [] },
  }
  const counted: Record<string, GardenResponse> = Object.create(null)
  for (const garden of gardens) {
    const response = responses[garden.id]
    if (!response) continue
    const valid: GardenResponse = { waters: 0, feelings: {} }
    for (const kind of responseKinds) {
      const count = kind === 'water' ? response.waters : (response.feelings?.[kind] ?? 0)
      if (!Number.isSafeInteger(count) || count <= 0) continue
      if (kind === 'water') valid.waters = count
      else valid.feelings[kind] = count
      groups[kind].total += count
      groups[kind].entries.push({ garden, count })
    }
    counted[garden.id] = valid
  }
  return {
    groups,
    impact: gardenImpact(
      gardens.map((g) => g.id),
      counted,
    ),
  }
}

export function selectedResponse<T>(groups: Groups<T>, preferred: ResponseKind): ResponseKind | null {
  if (groups[preferred].total) return preferred
  return responseKinds.find((kind) => groups[kind].total > 0) ?? null
}
