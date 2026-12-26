import { expect, it } from 'vitest'
import { deskSeason } from './deskSeason'

it('changes the desk at local season boundaries, including the new year', () => {
  const seasons = [
    'winter',
    'winter',
    'spring',
    'spring',
    'spring',
    'summer',
    'summer',
    'summer',
    'autumn',
    'autumn',
    'autumn',
    'winter',
  ]
  seasons.forEach((season, month) => {
    expect(deskSeason(new Date(2026, month, 1))).toBe(season)
    expect(deskSeason(new Date(2026, month + 1, 0, 23, 59))).toBe(season)
  })
})
