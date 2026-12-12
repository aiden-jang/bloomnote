import { cardBloom } from './cardBloom'
import type { FlowerJournalEntry } from './flowerJournal'

export function journalBloom({ colors, flowerName, flowerIndex, gardenId }: FlowerJournalEntry) {
  const [first, second, third] = colors.filter(
    (color) => typeof color === 'string' && /^#[a-f\d]{6}$/i.test(color),
  )
  const flower = cardBloom(first ?? '#cbd6c2', gardenId, flowerIndex)
  flower.name = flowerName
  if (first && second && third) flower.petalColors = [first, second, third]
  if (/sunflower/i.test(flowerName)) flower.centerColor = '#9d5a2c'
  return flower
}
