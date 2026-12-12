import { describe, expect, it } from 'vitest'
import { meadowTime, meadowPlacement } from './meadow'

describe('garden light', () => {
  it('uses the reader’s local time, including the hours before midnight', () => {
    const light = (hour: number) => meadowTime(new Date(2026, 1, 3, hour))
    expect([0, 4, 5, 11, 12, 17, 18, 20, 21, 23].map(light)).toEqual([
      'night',
      'night',
      'morning',
      'morning',
      'afternoon',
      'afternoon',
      'evening',
      'evening',
      'night',
      'night',
    ])
  })
})

describe('meadow composition', () => {
  it('keeps every plant inside the garden at desktop, portrait and landscape ratios', () => {
    for (const ratio of [320 / 844, 390 / 844, 1, 1.5, 16 / 9, 844 / 390]) {
      for (const height of [108, 175, 256]) {
        for (let count = 1; count <= 5; count++) {
          const places = Array.from({ length: count }, (_, i) => meadowPlacement(i, count, height, ratio))
          expect(places[0]!.left + places[count - 1]!.left).toBeCloseTo(100)
          for (const { left, base, width, top } of places) {
            expect(left - width / 2).toBeGreaterThanOrEqual(0)
            expect(left + width / 2).toBeLessThanOrEqual(100)
            expect(top).toBeGreaterThanOrEqual(10)
            expect(base).toBeLessThan(90)
            expect((width * ratio) / (base - top)).toBeCloseTo(80 / height)
          }
        }
      }
    }
  })
  it('centers a single flower and alternates foreground and background stems', () => {
    expect(meadowPlacement(0, 1, 175, 1.5).left).toBe(50)
    expect(meadowPlacement(0, 3, 175, 1.5).base).toBeGreaterThan(meadowPlacement(1, 3, 175, 1.5).base)
  })
})
