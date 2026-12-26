import { SELF } from 'cloudflare:test'
import { beforeEach, expect, it } from 'vitest'
import { testEnv } from './helpers.js'

const id = 'AbCdEf'
const url = 'https://x/g/' + id
const uploaded = 'https://x/og/' + id + '.png'

beforeEach(async () => {
  await testEnv.GARDENS.put(
    'g:' + id,
    JSON.stringify({
      to: 'Ari',
      from: 'Drew',
      message: 'private note',
      secret: 'secret words',
      flowers: [],
    }),
  )
})

async function preview(link: string, expected: string) {
  const response = await SELF.fetch(link)
  expect(response.status).toBe(200)
  const body = await response.text()
  expect(body).toContain('property="og:title" content="A garden for Ari · Bloomnote"')
  expect(body).toContain('property="og:image" content="' + expected + '"')
  expect(body).toContain('name="twitter:image" content="' + expected + '"')
  expect(body).not.toContain('private note')
  expect(body).not.toContain('secret words')
  return body
}

it('uses the selected sealed stationery even before a garden image is uploaded', async () => {
  const page = await preview(url + '?wrap=0210', 'https://x/gift-wrap/021.png')
  expect(page).toContain('property="og:url" content="' + url + '?wrap=0210"')
  expect(page).toContain('name="twitter:image:alt" content="A sealed gift with a silk ribbon and wax seal"')
  const png = await SELF.fetch('https://x/gift-wrap/021.png')
  expect(png.headers.get('content-type')).toContain('image/png')
  const bytes = new DataView(await png.arrayBuffer())
  expect([bytes.getUint32(16), bytes.getUint32(20)]).toEqual([1200, 630])
})

it('keeps the original image for unwrapped, garden-cover and invalid links', async () => {
  await testEnv.GARDENS.put('og:' + id, new Uint8Array([1, 2, 3]))
  await preview(url + '?wrap=1020', 'https://x/gift-wrap/102.png')
  for (const suffix of ['', '?wrap=1021', '?wrap=2022', '?wrap=3020']) {
    await preview(url + suffix, uploaded)
  }
})

it('leaves the site default on garden covers without an uploaded image', async () => {
  await preview(url + '?wrap=2211', 'https://bloomnote.aidenjang.com/og.png')
})

it.each(['strawberry', 'picnic', 'lavender', 'midnight', 'matcha', 'classic'])(
  'serves shared stationery for %s while keeping the garden cover available',
  async (design) => {
    const path = 'https://x/gift-wrap/' + design + '.png'
    const link = url + '?wrap=' + design
    const page = await preview(link + '0', path)
    expect(page).toContain('property="og:url" content="' + link + '0"')
    const png = await SELF.fetch(path)
    expect(png.headers.get('content-type')).toContain('image/png')
    const bytes = new DataView(await png.arrayBuffer())
    expect([bytes.getUint32(16), bytes.getUint32(20)]).toEqual([1200, 630])
    await testEnv.GARDENS.put('og:' + id, new Uint8Array([1, 2, 3]))
    await preview(link + '1', uploaded)
  },
)
