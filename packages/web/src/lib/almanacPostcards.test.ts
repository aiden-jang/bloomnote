import { expect, test } from 'vitest'
import { postcardSeason, postcardSwipe } from './almanacPostcards'

test('dates use their local calendar month, including both sides of New Year', () => {
  const seasons = [
    'Winter',
    'Winter',
    'Spring',
    'Spring',
    'Spring',
    'Summer',
    'Summer',
    'Summer',
    'Autumn',
    'Autumn',
    'Autumn',
    'Winter',
  ]
  for (const [month, season] of seasons.entries()) {
    expect(postcardSeason(new Date(2026, month, 1, 0, 1))).toBe(season)
    expect(postcardSeason(new Date(2026, month + 1, 0, 23, 59))).toBe(season)
  }
})

test('horizontal swipes page in either direction without hijacking taps or scrolling', () => {
  expect(postcardSwipe(-50, 14)).toBe(1)
  expect(postcardSwipe(50, -14)).toBe(-1)
  expect(postcardSwipe(9, 0)).toBe(0)
  expect(postcardSwipe(-39, -58)).toBe(0)
  expect(postcardSwipe(45, 45)).toBe(0)
})
