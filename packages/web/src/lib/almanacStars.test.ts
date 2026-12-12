import { describe, expect, it } from 'vitest'
import type { Constellation } from './constellations'
import { starPage } from './almanacStars'

function thread(key: string, ids = [key + '1', key + '2']): Constellation {
  return { key, kind: 'person', label: key, entryIds: ids, entryCount: ids.length, lastSeenAt: '2026-11-28' }
}

const threads = Array.from({ length: 11 }, (_, i) => thread('star' + i))

describe('journal star map', () => {
  it('has no active subject without recurring mentions', () => {
    expect(starPage([], null)).toBeNull()
  })

  it.each([1, 2, 3, 4, 5])('places %i subjects in separate positions inside the chart', (count) => {
    const chart = starPage(threads.slice(0, count), null)!
    const positions = chart.stars.map(({ x, y }) => [x, y])
    expect(new Set(positions.map((pair) => pair.join(','))).size).toBe(count)
    expect(positions.flat().every((v) => v > 10 && v < 90)).toBe(true)
    expect(chart.pages).toBe(1)
  })

  it('links two subjects once when they share entries and never links unrelated ones', () => {
    const subjects = [
      thread('maya', ['a', 'b']),
      thread('riverside', ['a', 'c', 'b']),
      thread('leo', ['d', 'c']),
    ]
    const { lines } = starPage(subjects, null)!
    expect(lines.map(({ start, end }) => [start.key, end.key])).toEqual([
      ['maya', 'riverside'],
      ['riverside', 'leo'],
    ])
  })

  it('distinguishes a person from a place with the same name across reordering and removal', () => {
    const person = thread('paris')
    const place = { ...person, kind: 'place' as const }
    const chosen = starPage([person, place], null)!.stars[1]!.id
    expect(starPage([place, person], chosen)!.active.kind).toBe('place')
    expect(starPage([person], chosen)!.active.kind).toBe('person')
  })

  it('cycles through every subject in both directions, including a short last page', () => {
    const one = starPage(threads, null)!
    const two = starPage(threads, one.next)!
    const three = starPage(threads, two.next)!
    expect([one, two, three].flatMap((p) => p.stars.map((s) => s.key))).toEqual(threads.map((t) => t.key))
    expect(three.stars).toHaveLength(1)
    expect(three.page).toBe(3)
    expect(three.next).toBe(one.active.id)
    expect(one.previous).toBe(three.active.id)
    expect(three.previous).toBe(two.active.id)
    expect(starPage(threads, two.stars[3]!.id)!.active.key).toBe(threads[8]!.key)
  })
})
