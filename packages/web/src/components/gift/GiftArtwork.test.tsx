import { renderToStaticMarkup as render } from 'react-dom/server'
import { expect, it } from 'vitest'
import type { GardenData } from '../../garden'
import { lilac } from '../almanacFlowers'
import Postcard from './Postcard'
import { wrapDesigns } from '../../lib/giftWrap'
import { stationery } from './stationery'
import Story from './Story'

const garden: GardenData = {
  flowers: [{ ...lilac, centerColor: '#dc35a7', meaning: 'Private meaning' }],
  to: 'Ari',
  from: 'Remy',
  message: 'Private note',
  bouquetNote: 'Private bouquet',
  secret: 'Private secret',
  previous: { flowers: [], from: 'Private sender', message: '', bouquetNote: '' },
}
const code = { size: 21, cells: 'M0 0h7v7h-7z' }
const story = (signed: boolean, sky = 0) => render(<Story garden={garden} signed={signed} sky={sky} />)
const card = (back: boolean, signed: boolean, qr = false) =>
  render(<Postcard garden={garden} signed={signed} back={back} code={qr ? code : null} />)

it.each([0, 1, 2])('uses the real garden colors for sky %i and keeps the dedication optional', (sky) => {
  const anonymous = story(false, sky)
  const signed = story(true, sky)
  expect(anonymous).not.toContain('Ari')
  expect(signed).toContain('Ari')
  for (const svg of [anonymous, signed]) {
    expect(svg).toContain('width="1080" height="1920"')
    expect(svg).toContain('#dc35a7')
    expect(svg).not.toMatch(/Remy|Private|\/g\/|<image|<script/)
  }
})

it('uses distinct skies and the same light for a repeated export', () => {
  const skies = [0, 1, 2].map((sky) => story(false, sky))
  expect(new Set(skies).size).toBe(3)
  expect(story(false, 1)).toBe(skies[1])
})

it('includes the optional QR only on the address side, independently of names', () => {
  for (const back of [true, false]) {
    const hidden = card(back, false, true)
    const signed = card(back, true)
    expect(hidden).not.toMatch(/Ari|Remy/)
    expect(signed).toContain('Ari')
    expect(signed.includes('Remy')).toBe(back)
    expect(hidden.includes(code.cells)).toBe(back)
    expect(hidden.includes('SCAN TO OPEN')).toBe(back)
    expect(signed).not.toContain('SCAN TO OPEN')
    expect(signed).not.toContain(code.cells)
    for (const svg of [hidden, signed]) {
      expect(svg).toContain('width="1800" height="1200"')
      expect(svg).toContain('#dc35a7')
      expect(svg).not.toMatch(/Private|\/g\/|<image|<script/)
    }
  }
})

it('fits long names at grapheme boundaries and tolerates incomplete old gardens', () => {
  const old = { ...garden, to: '꽃🌷'.repeat(20), flowers: [] }
  const print = render(
    <>
      <Story garden={old} signed sky={0} />
      <Postcard garden={old} signed back={false} code={null} />
      <Postcard garden={old} signed back code={null} />
    </>,
  )
  expect(print).toContain('꽃🌷'.repeat(5) + '…')
  expect(print).not.toContain(old.to)
  expect(print).not.toMatch(/NaN|undefined|\p{Surrogate}/u)
})

it.each(wrapDesigns)('keeps the %s stationery and garden colors on anonymous exports', (design) => {
  const images = [
    render(<Story garden={garden} signed={false} sky={0} design={design} />),
    render(<Postcard garden={garden} signed={false} back={false} code={null} design={design} />),
    render(<Postcard garden={garden} signed={false} back code={null} design={design} />),
  ]
  for (const svg of images) {
    expect(svg).toContain(stationery[design].paper[1])
    expect(svg).toContain('#dc35a7')
    expect(svg).not.toMatch(/Private|Ari|Remy|SCAN TO OPEN|\/g\/|<image|<script/)
  }
})

it('keeps each copy’s gradients, filters and reusable paths local to that artwork', () => {
  const print = render(
    <>
      {[0, 1].map((i) => (
        <Story key={'s' + i} design="lavender" garden={garden} signed={false} sky={0} />
      ))}
      {[0, 1].map((i) => (
        <Postcard key={'p' + i} design="lavender" garden={garden} signed back={false} code={null} />
      ))}
    </>,
  )
  const ids = Array.from(print.matchAll(/ id="([^"]+)"/g), (m) => m[1])
  expect(new Set(ids).size).toBe(ids.length)
  for (const svg of print.split('</svg>').filter(Boolean)) {
    const defined = new Set(Array.from(svg.matchAll(/ id="([^"]+)"/g), (m) => m[1]))
    const refs = new Set(Array.from(svg.matchAll(/(?:url\(#|href="#)([\w-]+)/g), (m) => m[1]))
    expect(refs.size).toBeGreaterThan(0)
    expect([...refs].filter((ref) => !defined.has(ref))).toEqual([])
  }
})
