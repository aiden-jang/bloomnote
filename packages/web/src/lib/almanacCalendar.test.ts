import { describe, expect, test } from 'vitest'
import { calendarMonth } from './almanacCalendar'

const card = (date: string, received = false) => ({ date: new Date(date), received })

describe('calendarMonth', () => {
  test('keeps a leap day, the Sunday offset and enough space for every week', () => {
    const leap = card('2024-02-29T11:48:00')
    const feb = calendarMonth([leap], leap.date)
    expect(feb.cells).toHaveLength(35)
    expect(feb.cells.slice(0, 5)).toEqual([null, null, null, null, 1])
    expect(feb.cells.slice(-3)).toEqual([29, null, null])
    expect(feb.days.get(29)).toEqual([leap])
    const march = calendarMonth([], new Date(2025, 2, 1))
    expect(march.cells).toHaveLength(42)
    expect(march.cells[6]).toBe(1)
    expect(march.cells[36]).toBe(31)
  })

  test('does not append an empty week to a full four-week month', () => {
    const feb = calendarMonth([], new Date(2026, 1, 14))
    expect(feb.cells).toHaveLength(28)
    expect(feb.cells[0]).toBe(1)
    expect(feb.cells.at(-1)).toBe(28)
    expect(feb.previous).toBeUndefined()
    expect(feb.next).toBeUndefined()
  })

  test('uses local calendar dates and keeps every sent and received note in order', () => {
    const tomorrow = card('2026-12-01T00:01:00')
    const late = card('2026-11-30T23:59:00', true)
    const early = card('2026-11-30T00:01:00')
    const other = card('2026-11-02T11:00:00')
    const nov = calendarMonth([tomorrow, late, early, other], early.date)
    expect(nov.days.get(30)).toEqual([late, early])
    expect(nov.days.get(1)).toBeUndefined()
    expect(nov.sent).toBe(2)
    expect(nov.received).toBe(1)
  })

  test('jumps to the newest garden of the adjacent occupied month even across years', () => {
    const newest = card('2026-11-23T13:00:00')
    const later = card('2026-01-21T12:00:00')
    const alsoLater = card('2026-01-03T18:00:00')
    const selected = card('2025-10-31T21:00:00')
    const earlier = card('2025-03-27T22:00:00')
    const oldest = card('2024-10-31T10:00:00')
    const gardens = [newest, later, alsoLater, selected, earlier, oldest]
    const month = calendarMonth(gardens, selected.date)
    expect(month.previous).toBe(earlier)
    expect(month.next).toBe(later)
    expect(month.days.get(31)).toEqual([selected])
    expect(calendarMonth(gardens, newest.date).next).toBeUndefined()
    expect(calendarMonth(gardens, oldest.date).previous).toBeUndefined()
  })
})
