import { describe, expect, it } from 'vitest'
import { almanacResponses, selectedResponse } from './almanacResponses'

describe('garden responses in the almanac', () => {
  const gardens = [{ id: 'new' }, { id: 'quiet' }, { id: 'old' }]
  it('keeps the sent order and counts every gesture but each responding garden only once', () => {
    const { impact, groups } = almanacResponses(gardens, {
      old: { waters: 2, feelings: { love: 3, hug: 1 } },
      new: { waters: 1, feelings: { love: 1, joy: 3 } },
      quiet: { waters: 0, feelings: {} },
      elsewhere: { waters: 20, feelings: { comfort: 10 } },
    })
    expect(impact).toMatchObject({ totalWaters: 3, totalFeelings: 8, respondedGardens: 2 })
    expect(groups.love.total).toBe(4)
    expect(groups.joy.total).toBe(3)
    expect(groups.comfort.total).toBe(0)
    expect(groups.water.entries).toEqual([
      { garden: gardens[0], count: 1 },
      { garden: gardens[2], count: 2 },
    ])
    expect(selectedResponse(groups, 'hug')).toBe('hug')
  })
  it('falls back to a populated filter if the selected reaction is no longer available', () => {
    const { groups } = almanacResponses(gardens, { old: { waters: 2, feelings: { comfort: 1 } } })
    expect(selectedResponse(groups, 'love')).toBe('comfort')
    expect(selectedResponse(groups, 'water')).toBe('water')
    const watered = almanacResponses(gardens, { old: { waters: 2, feelings: {} } })
    expect(selectedResponse(watered.groups, 'comfort')).toBe('water')
  })
  it('treats missing and invalid counts as quiet gardens', () => {
    const { groups, impact } = almanacResponses(gardens, {
      new: { waters: -1, feelings: { joy: NaN, hug: -3 } },
      old: { waters: Infinity, feelings: { love: 0.1 } },
    })
    expect(impact.respondedGardens).toBe(0)
    expect(impact.totalWaters).toBe(0)
    expect(impact.totalFeelings).toBe(0)
    expect(selectedResponse(groups, 'love')).toBeNull()
    expect(selectedResponse(almanacResponses([], {}).groups, 'water')).toBeNull()
  })
})
