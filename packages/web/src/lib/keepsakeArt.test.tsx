import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { FlowerSpec } from '../garden'
import { GardenDuetImage, OgCard, PressedFlowerImage, ShareImage } from './imageCards'
import { warmKey } from './gardenImage'

const flower: FlowerSpec = {
  artVersion: 3,
  name: 'Dahlia',
  meaning: 'For sharing a window seat.',
  stemHeight: 92,
  centerColor: '#d79b44',
  stemColor: '#567551',
  petalCount: 8,
  petalShape: 'round',
  petalColors: ['#dc8293', '#efa5b4', '#f3c9ba'],
}
const garden = {
  from: 'Alex',
  to: 'Sam',
  occasion: 'thank-you',
  flowers: [flower],
  message: 'For you only.',
  bouquetNote: 'Private note.',
  secret: 'Secret.',
}
const wide = '金'.repeat(60)

describe('keepsake artwork', () => {
  it('keeps personal writing off the square, paired and link images', () => {
    for (const card of [
      <ShareImage key="share" {...garden} />,
      <OgCard key="og" {...garden} />,
      <GardenDuetImage key="duet" previous={garden} current={{ ...garden, from: 'Sam', to: 'Alex' }} />,
    ]) {
      const markup = renderToStaticMarkup(card)
      expect(markup).toContain('bloomnote')
      expect(markup).toContain('Alex')
      expect(markup).toContain('Sam')
      expect(markup).toContain('stroke-dasharray')
      for (const text of [garden.message, garden.secret, garden.bouquetNote, flower.meaning])
        expect(markup).not.toContain(text)
    }
  })
  it.each(['get-well', 'sympathy'])(
    'omits the flight path for %s, including a reply to a sensitive garden',
    (occasion) => {
      const quiet = { ...garden, occasion }
      expect(warmKey(quiet)).not.toBe(warmKey(garden))
      for (const card of [
        <ShareImage key="share" {...quiet} />,
        <OgCard key="og" {...quiet} />,
        <GardenDuetImage key="duet" previous={quiet} current={garden} />,
      ]) {
        expect(renderToStaticMarkup(card)).not.toContain('stroke-dasharray')
      }
    },
  )
  it('fits a full bouquet, long names, and mixed art generations', () => {
    const flowers = Array.from({ length: 7 }, (_, i) => ({ ...flower, stemHeight: i % 2 ? 40 : 160 }))
    const full = { ...garden, flowers, from: wide, to: wide }
    const older = { ...garden, flowers: [{ ...flower, artVersion: 2 as const }] }
    const pair = renderToStaticMarkup(<GardenDuetImage previous={older} current={full} />)
    expect(pair).toContain('data-botanical=')
    expect(pair.match(/data-clay="dahlia"/g)).toHaveLength(7)
    expect(pair).toContain('one little story.')
    for (const svg of [
      pair,
      renderToStaticMarkup(<OgCard {...full} />),
      renderToStaticMarkup(<ShareImage {...full} />),
    ]) {
      expect(svg).not.toMatch(/NaN|Infinity|undefined/)
      expect(svg).not.toContain(wide)
      expect(svg).toContain('…')
    }
  })
  it('keeps the pressed flower and its caption together without adding the journal', () => {
    const svg = renderToStaticMarkup(<PressedFlowerImage flower={flower} meaning={flower.meaning} />)
    expect(svg).toContain('Dahlia')
    expect(svg).toContain(flower.meaning)
    expect(svg).toContain('bloomnote')
    expect(svg).not.toContain('NaN')
  })
  it('retains earlier gift compositions', () => {
    const earlier = { ...garden, flowers: [{ ...flower, artVersion: undefined }] }
    expect(renderToStaticMarkup(<ShareImage {...earlier} />)).toContain('bnSky')
    expect(renderToStaticMarkup(<OgCard {...earlier} />)).toContain('ogSky')
    expect(renderToStaticMarkup(<GardenDuetImage previous={earlier} current={earlier} />)).toContain(
      'duetSky',
    )
    expect(renderToStaticMarkup(<PressedFlowerImage flower={earlier.flowers[0]!} meaning="Hi" />)).toContain(
      'pressedPaper',
    )
  })
})
