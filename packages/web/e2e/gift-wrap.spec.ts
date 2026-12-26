import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const first = {
  id: 'AbCdEf',
  to: 'Rena',
  from: 'Nico',
  createdAt: '2026-11-26T12:00:00Z',
  swatches: ['#ae749a', '#deabc3', '#f8e6eb'],
}
const second = { ...first, id: 'BcDeFg', to: 'Vera' }
const secret = 'The secret is a blue kite.'
const note = 'The orange kite belongs to Vera.'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function setup(page: Page, local = false) {
  const state = { reads: new Set<string>(), writes: [] as string[], mine: false, offline: false }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(
    (records) => {
      if (records.length) localStorage.setItem('bloomnote:mine', JSON.stringify(records))
      let text = ''
      Object.defineProperty(navigator, 'share', { configurable: true, value: undefined })
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (value: string) => {
            text = value
          },
          readText: async () => text,
        },
      })
    },
    local ? [first, second] : [],
  )
  await page.route('**/api/**', (route) => {
    const request = route.request()
    const { pathname, searchParams } = new URL(request.url())
    if (request.method() !== 'GET') {
      if (pathname !== '/api/event') state.writes.push(pathname)
      return route.fulfill({ status: 204 })
    }
    if (pathname === '/api/me')
      return route.fulfill({
        json: { user: local ? null : { id: 'sender', displayName: 'Nico', email: 'nico@example.test' } },
      })
    if (pathname === '/api/mine') {
      state.mine = true
      return route.fulfill({
        json: { sent: [first, second], received: [{ ...first, id: 'CdEfGh', to: 'Nico' }] },
      })
    }
    if (pathname === '/api/responses') return route.fulfill({ json: { responses: {} } })
    if (pathname === '/api/garden') {
      const id = searchParams.get('id')!
      state.reads.add(id)
      if (state.offline) return route.fulfill({ status: 503 })
      if (id !== second.id) return route.fulfill({ status: 404 })
      return route.fulfill({
        json: {
          garden: {
            ...second,
            message: note,
            secret,
            bouquetNote: '',
            flowers: [
              {
                name: 'Rose',
                meaning: 'A warm welcome.',
                artVersion: 3,
                petalColors: first.swatches,
                centerColor: '#dea653',
                stemColor: '#547542',
                stemHeight: 92,
                petalShape: 'round',
                petalCount: 8,
              },
            ],
          },
        },
      })
    }
    return route.fulfill({ status: 404 })
  })
  return state
}

async function search(page: Page) {
  const find = page.getByRole('searchbox', { name: 'Find a recipient' })
  await expect(page.getByRole('button', { name: /For Rena/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /For Nico/ })).toHaveCount(0)
  await find.fill(' vERa ')
  await expect(page.getByRole('button', { name: /For Rena/ })).toHaveCount(0)
  return page.getByRole('button', { name: /For Vera/ })
}

test('wrapping a sent garden carries the chosen paper, ribbon and seal to the recipient', async ({
  page,
}) => {
  const state = await setup(page)
  await page.goto('/mine')
  await page.getByRole('link', { name: 'Gift wrap', exact: true }).click()
  const gift = await search(page)
  expect(state.reads.size).toBe(0)
  await gift.click()
  for (const material of ['Sage', 'Honey', 'Sun']) await button(page, material).click()
  await expect(page.locator('[data-parcel]')).toHaveAttribute('data-parcel', '121')
  await button(page, 'Preview opening').click()
  const dialog = page.getByRole('dialog', { name: 'Opened garden' })
  await expect(dialog).toContainText(note)
  await expect(dialog).not.toContainText(secret)
  await dialog.getByRole('button', { name: 'Close preview' }).click()
  await button(page, 'Preview message').click()
  const caption = 'I saved this one for you.'
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill(caption)
  await button(page, 'Garden').click()
  await expect(page.locator('[data-parcel]')).toHaveCount(0)
  await button(page, 'Sealed gift').click()
  await expect(page.locator('[data-parcel]')).toHaveAttribute('data-parcel', '121')
  await button(page, 'Copy message').click()
  const url = new URL('/g/' + second.id + '?wrap=1210', page.url()).href
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(caption + '\n' + url)
  expect([...state.reads]).toEqual([second.id])
  expect(state.writes).toEqual([])

  await page.goto(url)
  const open = button(page, 'open the garden')
  await expect(page.locator('[data-delivery] [data-parcel]')).toHaveAttribute('data-parcel', '121')
  await expect(page.getByText(note)).toHaveCount(0)
  await open.click()
  await expect(page.getByText(note, { exact: true })).toBeVisible()
  await expect(page.getByText(secret)).toHaveCount(0)
})

async function savePng(page: Page, side: 'story' | 'back', width: number, height: number) {
  const download = page.waitForEvent('download')
  await button(page, 'Save ' + side).click()
  const file = await download
  expect(file.suggestedFilename()).toBe(
    side === 'story' ? 'bloomnote-story.png' : 'bloomnote-postcard-back.png',
  )
  const bytes = await readFile(await file.path())
  expect(bytes.toString('ascii', 1, 4)).toBe('PNG')
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([width, height])
}

test('a device garden exports story and postcard PNGs with independent name and link controls', async ({
  page,
}) => {
  const state = await setup(page, true)
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/mine?gift=collection')
  const gift = await search(page)
  await gift.click()
  await button(page, 'Story').click()
  await button(page, 'Midnight').click()
  await expect(button(page, 'Midnight')).toHaveAttribute('aria-pressed', 'true')
  const story = page.locator('.gw-art').filter({ has: button(page, 'View full story') })
  await expect(story).toBeVisible()
  expect(await story.evaluate((el) => el.innerHTML)).not.toMatch(
    /Vera|Nico|orange kite|blue kite|BcDeFg|\/g\//,
  )
  await savePng(page, 'story', 1080, 1920)
  await page.getByRole('switch', { name: /Add .*Vera/ }).click()
  await expect(story).toContainText('Vera')
  await button(page, 'Postcard').click()
  const flip = button(page, 'Turn postcard over')
  const card = page.locator('.gw-art').filter({ has: flip })
  await flip.press('Enter')
  await expect(flip).toBeFocused()
  await expect(card).toContainText('SCAN TO OPEN')
  const matrix = card.locator('path[shape-rendering="crispEdges"]')
  await expect(matrix).toHaveCount(1)
  await expect(card).toContainText('Vera')
  await page.getByRole('switch', { name: 'Include names' }).click()
  await expect(card).not.toContainText(/Vera|Nico/)
  await expect(card).toContainText('SCAN TO OPEN')
  const qr = page.getByRole('switch', { name: 'QR code on the back' })
  await expect(qr).toHaveAccessibleDescription(/anyone with the code/i)
  await qr.click()
  await expect(qr).toHaveAccessibleDescription(/won’t include a link/i)
  await expect(card).not.toContainText('SCAN TO OPEN')
  await expect(matrix).toHaveCount(0)
  await savePng(page, 'back', 1800, 1200)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  expect(state.mine).toBe(false)
  expect(state.writes).toEqual([])
})

test('failed reads can retry or return to the collection without showing a stale gift', async ({ page }) => {
  const state = await setup(page)
  state.offline = true
  await page.goto('/mine?gift=wrap#' + second.id)
  await expect(page.getByRole('alert')).toContainText('Couldn’t load this garden.')
  state.offline = false
  await button(page, 'Try again').click()
  await expect(button(page, 'Preview message')).toBeVisible()
  await button(page, 'Collection').click()
  await page.getByRole('button', { name: /For Rena/ }).click()
  await expect(page.getByRole('alert')).toContainText('This garden couldn’t be found.')
  await expect(button(page, 'Preview message')).toHaveCount(0)
  await button(page, 'Choose another garden').click()
  await expect(page.getByRole('button', { name: /For Vera/ })).toBeVisible()
})

test('Flower Post keeps the chosen design through exports, sharing and reopening', async ({ page }) => {
  const state = await setup(page, true)
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/mine?gift=wrap#' + second.id)
  for (const label of [
    'Strawberry Milk',
    'Sunday Picnic',
    'Lavender Letter',
    'Matcha Garden',
    'Classic Bloomnote',
    'Midnight Meadow',
  ]) {
    await button(page, label).click()
    await expect(button(page, label)).toHaveAttribute('aria-pressed', 'true')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  }
  await expect(page).toHaveURL(/wrap=midnight0#BcDeFg$/)
  await page.reload()
  await expect(button(page, 'Midnight Meadow')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Story').click()
  const story = page.locator('.gw-art').filter({ has: button(page, 'View full story') })
  await expect(story.locator('[data-design="midnight"]')).toHaveCount(1)
  await expect(story).not.toContainText(/Vera|Nico|kite/)
  await savePng(page, 'story', 1080, 1920)
  await button(page, 'Postcard').click()
  const flip = button(page, 'Turn postcard over')
  const card = page.locator('.gw-art').filter({ has: flip })
  await expect(card.locator('[data-design="midnight"]')).toHaveCount(1)
  await flip.press('Enter')
  await expect(flip).toBeFocused()
  await expect(card.locator('[data-design="midnight"]')).toHaveCount(1)
  await expect(card).toContainText('SCAN TO OPEN')
  await button(page, 'Message').click()
  await expect(page.locator('[data-parcel]')).toHaveAttribute('data-parcel', 'midnight')
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('')
  await button(page, 'Copy link').click()
  const url = new URL('/g/' + second.id + '?wrap=midnight0', page.url()).href
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(url)
  await button(page, 'Wrap').click()
  await button(page, 'Honey').click()
  await expect(page.locator('[data-parcel]')).toHaveAttribute('data-parcel', '020')
  expect(state.writes).toEqual([])
  await page.goto(url)
  await expect(page.locator('[data-delivery] [data-parcel]')).toHaveAttribute('data-parcel', 'midnight')
  await expect(page.getByText(note)).toHaveCount(0)
})
