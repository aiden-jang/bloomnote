import { expect, it } from 'vitest'
import type { FlowerJournalEntry } from './flowerJournal'
import { journalBloom } from './journalBloom'

const flower: FlowerJournalEntry = {
  id: 'AbCdEf:1',
  gardenId: 'AbCdEf',
  flowerIndex: 1,
  flowerName: 'Sunflower',
  meaning: 'For the light.',
  colors: ['#e29f2c', '#e9b430', '#edcc64'],
  memory: 'Fresh flowers.',
  savedAt: '2026-11-01T12:00:00.000Z',
}

it('keeps the pressed species and palette without including memory text', () => {
  expect(journalBloom(flower)).toMatchObject({
    name: 'Sunflower',
    petalColors: flower.colors,
    centerColor: '#9d5a2c',
    meaning: '',
  })
})
it('uses drawable tints for older and damaged swatches', () => {
  for (const colors of [[], ['#a75542'], ['bad', '#a75542']]) {
    const { petalColors } = journalBloom({ ...flower, colors })
    expect(petalColors).toHaveLength(3)
    if (colors.length) expect(petalColors[0]).toBe('#a75542')
    for (const color of petalColors) expect(color).toMatch(/^#[a-f\d]{6}$/i)
  }
})
