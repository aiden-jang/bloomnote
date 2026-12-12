import { describe, expect, test } from 'vitest'
import { forecastFlowers, gardenForecast } from './gardenForecast'

describe('gardenForecast', () => {
  test('lets an explicit mood outrank the occasion fallback', () => {
    const forecast = gardenForecast('you did it!', 'wistful', 'congrats')
    expect(forecast.tone).toBe('quietly nostalgic')
    expect(forecast.light).toBe('bright afternoon light')
  })

  test('uses the occasion when no mood direction was chosen', () => {
    expect(gardenForecast('happy birthday', 'none', 'birthday').tone).toBe('big & buoyant')
    expect(gardenForecast('thinking of you', 'none', 'sympathy').tone).toBe('grounded & reassuring')
  })

  test('rewards specific notes without sending or retaining their text', () => {
    const thin = gardenForecast('love you', 'tender', 'just-because')
    const rich = gardenForecast(
      'remember that time in Lisbon? you still laugh before the punchline every time.',
      'tender',
      'just-because',
    )
    expect(thin.detailLevel).toBe(1)
    expect(rich.detailLevel).toBe(3)
    expect(rich).not.toHaveProperty('message')
  })

  test('always returns a complete safe fallback for old draft values', () => {
    const forecast = gardenForecast(
      'a note with enough words to grow from',
      'retired-mood',
      'retired-occasion',
    )
    expect(forecast.colors).toHaveLength(3)
    expect(forecast.tone).toBe('warm & unforced')
    expect(forecast.light).toBe('easy sunlit warmth')
  })
})

describe('illustrated forecast', () => {
  test.each([
    ['none', 'anniversary', 'evening', ['Cosmos', 'Dahlia', 'Rose']],
    ['playful', 'birthday', 'afternoon', ['Cosmos', 'Sunflower', 'Dahlia']],
    ['wistful', 'just-because', 'night', ['Bluebell', 'Hydrangea', 'Bluebell']],
    ['wistful', 'sympathy', 'morning', ['Bluebell', 'Hydrangea', 'Bluebell']],
    ['none', 'get-well', 'morning', ['Cosmos', 'Dahlia', 'Rose']],
    ['constructor', '__proto__', 'afternoon', ['Cosmos', 'Dahlia', 'Bluebell']],
  ] as const)('shows %s for %s under %s light', (mood, occasion, time, names) => {
    const forecast = gardenForecast('a short note', mood, occasion)
    expect(forecast.time).toBe(time)
    const flowers = forecastFlowers(forecast)
    expect(flowers.map((flower) => flower.name)).toEqual(names)
    expect(flowers.map((flower) => flower.petalColors[1]).sort()).toEqual([...forecast.colors].sort())
    for (const flower of flowers) {
      expect(flower.artVersion).toBe(3)
      expect(flower.meaning).toBe('')
      expect(flower.petalColors.every((color) => /^#[0-9a-f]{6}$/.test(color))).toBe(true)
    }
  })
})
