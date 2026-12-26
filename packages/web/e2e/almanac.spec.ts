import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import type { GardenSummary } from '../src/lib/account'

const november = (day: number) => new Date(2026, 10, day, 12).toISOString()
const colors = ['#ae749a', '#deabc3', '#f8e6eb']
const latest = { id: 'AbCdEf', from: 'Nico', to: 'Rena', createdAt: november(26), swatches: colors }
const other = { ...latest, id: 'BcDeFg', to: 'Vera', createdAt: november(20) }
const older = { ...latest, id: 'CdEfGh', to: 'Esme', createdAt: new Date(2026, 9, 8, 12).toISOString() }
const kept = {
  ...latest,
  id: 'DeFgHj',
  from: 'Ravi',
  to: 'Nico',
  createdAt: november(8),
  receivedAt: november(23),
}
const sealed = { ...latest, id: 'EfGhJk', to: 'Unopened', createdAt: november(27), unlockAt: november(30) }
const sent = [sealed, latest, other, older]
const message = (garden: GardenSummary) => 'The orange kite belongs to ' + garden.to + '.'

async function library(page: Page) {
  const reads = new Set<string>()
  const writes: string[] = []
  await page.clock.setFixedTime(new Date(2026, 10, 29, 12))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/**', (route) => {
    const request = route.request()
    const { pathname, searchParams } = new URL(request.url())
    if (request.method() !== 'GET') {
      if (pathname !== '/api/event') writes.push(pathname)
      return route.fulfill({ status: 204 })
    }
    if (pathname === '/api/me')
      return route.fulfill({
        json: { user: { id: 'almanac-check', displayName: 'Nico', email: 'nico@example.test' } },
      })
    if (pathname === '/api/mine') return route.fulfill({ json: { sent, received: [kept] } })
    if (pathname === '/api/responses')
      return route.fulfill({
        json: {
          responses: {
            [latest.id]: { waters: 0, feelings: { joy: 3 } },
            [other.id]: { waters: 4, feelings: {} },
          },
        },
      })
    if (pathname === '/api/garden') {
      const id = searchParams.get('id')!
      reads.add(id)
      const record = [...sent, kept].find((garden) => garden.id === id)
      if (!record) return route.fulfill({ status: 404 })
      return route.fulfill({
        json: {
          garden: {
            ...record,
            message: message(record),
            secret: 'Last ferry at midnight.',
            flowers: [
              {
                name: 'Rose',
                meaning: 'For the train ride.',
                artVersion: 3,
                petalColors: colors,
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
  const nav = page.getByRole('navigation', { name: 'Garden almanac' })
  return { reads, writes, go: (name: string) => nav.getByRole('button', { name, exact: true }).click() }
}

test('a pinned search cannot hide the received collection when switching tabs', async ({ page }) => {
  const { reads, writes } = await library(page)
  await page.goto('/mine')
  await page.getByRole('button', { name: 'Pin garden for Rena', exact: true }).click()
  await page.getByRole('button', { name: 'pinned (1)', exact: true }).click()
  await page.getByRole('searchbox').fill('Rena')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await page.getByRole('tab', { name: /received/ }).click()
  await expect(page.getByRole('link', { name: /^from Ravi.*kept/ })).toHaveAttribute('href', '/g/' + kept.id)
  await expect(page).not.toHaveURL(/[?&](pinned|q)=/)
  expect(reads.size).toBe(0)
  expect(writes).toEqual([])
})

test('the calendar opens one letter at a time, including gardens kept on a later date', async ({ page }) => {
  const { reads, writes, go } = await library(page)
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/mine')
  const link = page.getByRole('link', { name: 'Garden almanac', exact: true })
  await expect(link).toHaveAttribute('href', '/mine?almanac=calendar')
  await link.click()
  const calendar = page.getByRole('region', { name: 'Bloom calendar' })
  const open = calendar.getByRole('link', { name: 'Open garden' })
  await expect(calendar).toContainText(message(latest))
  await expect(calendar.getByRole('heading', { name: 'For Rena' })).toBeVisible()
  await expect(open).toHaveAttribute('href', '/g/' + latest.id)
  await expect(calendar.locator('button[data-day="27"]')).toHaveCount(0)
  expect([...reads]).toEqual([latest.id])
  const day = calendar.locator('button[data-day="23"]')
  await expect(day).toHaveAttribute('data-kept', 'true')
  await day.click()
  await expect(day).toHaveAttribute('aria-pressed', 'true')
  await expect(calendar.getByRole('heading', { name: 'From Ravi' })).toBeVisible()
  await expect(calendar).toContainText(message(kept))
  await expect(calendar).not.toContainText(message(latest))
  await expect(open).toHaveAttribute('href', '/g/' + kept.id)
  expect([...reads]).toEqual([latest.id, kept.id])
  await calendar.getByRole('button', { name: 'Previous month with gardens' }).click()
  await expect(calendar.getByRole('heading', { name: 'October 2026' })).toBeVisible()
  await expect(calendar).toContainText(message(older))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)

  await go('Postcards')
  const cards = page.getByRole('region', { name: 'Seasonal postcards' })
  // October is the only garden old enough to lead the memory deck.
  await expect(cards).toContainText(message(older))
  await cards.getByRole('button', { name: 'Next postcard' }).press('ArrowRight')
  await expect(cards).toContainText(message(latest))
  await expect(cards.getByRole('link', { name: 'Open garden' })).toHaveAttribute('href', '/g/' + latest.id)
  await expect(cards).not.toContainText('Last ferry at midnight.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  expect([...reads]).toEqual([latest.id, kept.id, older.id])
  expect(writes).toEqual([])
})

test('a device with only a sealed garden shows an empty archive without sample postcards', async ({
  page,
}) => {
  const { reads, writes } = await library(page)
  await page.route('**/api/me', (route) => route.fulfill({ json: { user: null } }))
  await page.addInitScript((gift) => localStorage.setItem('bloomnote:mine', JSON.stringify([gift])), sealed)
  await page.goto('/mine?almanac=postcards')
  await expect(page.getByText('Your gardens will appear here as they open.')).toBeVisible()
  await expect(page.locator('article[data-season], a[href^="/g/"]')).toHaveCount(0)
  await expect(page.getByText(sealed.to, { exact: true })).toHaveCount(0)
  expect(reads.size).toBe(0)
  expect(writes).toEqual([])
})

test('stars follow the local journal and open only matching gardens', async ({ page }) => {
  const { reads, writes } = await library(page)
  const journal = [latest, kept, other].map(({ id }, index) => ({
    id: id + ':0',
    gardenId: id,
    flowerIndex: 0,
    flowerName: 'Rose',
    colors,
    meaning: 'For the train ride.',
    memory: ['Ravi at Auburn.', 'met Ravi at Auburn.', 'back at Auburn.'][index],
    savedAt: november(index + 2),
  }))
  await page.addInitScript(
    (entries) => localStorage.setItem('bloomnote.flower-journal.v1', JSON.stringify(entries)),
    journal,
  )
  await page.goto('/mine?almanac=stars')
  const stars = page.getByRole('region', { name: 'Constellations' })
  const links = stars.getByRole('link')
  await stars.getByRole('button', { name: 'Auburn', exact: true }).click()
  await expect(links).toHaveCount(3)
  const person = stars.getByRole('button', { name: 'Ravi', exact: true })
  await person.click()
  await expect(person).toHaveAttribute('aria-pressed', 'true')
  await expect(links).toHaveCount(2)
  for (const { id } of [latest, kept]) await expect(stars.locator('a[href="/g/' + id + '"]')).toBeVisible()
  expect(reads.size).toBe(0)
  expect(writes).toEqual([])
})

test('responses filter the real gardens and the recap exports an anonymous PNG without sharing', async ({
  page,
}) => {
  const { reads, writes, go } = await library(page)
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }),
  )
  await page.goto('/mine?almanac=recap')
  await go('Responses')
  const responses = page.getByRole('region', { name: 'What came back' })
  await expect(responses.locator('[data-kind="hug"]')).toBeDisabled()
  for (const [kind, id] of [
    ['joy', latest.id],
    ['water', other.id],
  ] as const) {
    const filter = responses.locator('button[data-kind="' + kind + '"]')
    await filter.click()
    await expect(filter).toHaveAttribute('aria-pressed', 'true')
    await expect(responses.getByRole('link')).toHaveAttribute('href', '/g/' + id)
  }

  await go('Recap')
  const print = page.locator('svg[aria-label^="Illustrated garden recap"]')
  const toggle = page.getByRole('switch', { name: 'Show counts on the card' })
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
  await expect(print).not.toContainText(/waterings|feelings/i)
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  const title = 'Illustrated garden recap for November 2026'
  await expect(print).toHaveAccessibleName(title + ', 2 gardens, 4 waterings, 3 feelings')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
  await expect(print).not.toContainText(/waterings|feelings/i)
  await page.getByRole('button', { name: 'Preview share card' }).click()
  const preview = page.getByRole('dialog', { name: 'Preview share card' })
  const artwork = preview.getByRole('img', { name: title, exact: true })
  await expect(artwork).toBeVisible()
  const save = preview.getByRole('button', { name: 'Save PNG', exact: true })
  await expect(save).toBeVisible()
  await expect(preview.getByRole('button', { name: 'Share card', exact: true })).toHaveCount(0)
  const source = await artwork.evaluate((svg) => svg.outerHTML)
  for (const record of [...sent, kept]) {
    expect(source).not.toContain(record.id)
    expect(source).not.toContain(record.to)
    expect(source).not.toContain(record.from)
  }
  expect(source).not.toMatch(/orange kite|Last ferry|\/g\//)
  const downloading = page.waitForEvent('download')
  await save.click()
  const file = await downloading
  expect(file.suggestedFilename()).toBe('bloomnote-2026-11.png')
  const png = await readFile(await file.path())
  expect(png.toString('ascii', 1, 4)).toBe('PNG')
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([960, 1200])
  expect(reads.size).toBe(0)
  expect(writes).toEqual([])
})

test('the flower journal can be opened and edited from the library without reading gardens', async ({
  page,
}) => {
  const { reads, writes, go } = await library(page)
  await page.setViewportSize({ width: 320, height: 740 })
  await page.addInitScript(
    (entry) => localStorage.setItem('bloomnote.flower-journal.v1', JSON.stringify([entry])),
    {
      id: kept.id + ':0',
      gardenId: kept.id,
      flowerName: 'Cosmos',
      flowerIndex: 0,
      colors,
      savedAt: november(23),
      meaning: 'For an old friend.',
      memory: 'Ravi in the rain.',
    },
  )
  await page.goto('/mine')
  await page.getByRole('link', { name: 'Flower journal' }).click()
  const journal = page.getByRole('region', { name: 'my flower journal' })
  await expect(journal).toContainText('Ravi in the rain.')
  await expect(journal.locator('time')).toHaveAttribute('datetime', november(23))
  await journal.getByRole('button', { name: 'Manage Cosmos' }).click()
  await journal.getByRole('textbox').fill('Our first walk by the lake.')
  await journal.getByRole('button', { name: 'save', exact: true }).click()
  await go('Stars')
  await go('Journal')
  await expect(journal).toContainText('Our first walk by the lake.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await journal.getByRole('button', { name: 'Manage Cosmos' }).click()
  await journal.getByRole('button', { name: 'Remove Cosmos from flower journal' }).click()
  await expect(journal).toContainText('Keep in my flower journal')
  expect(reads.size).toBe(0)
  expect(writes).toEqual([])
})

test('postcards mark the anniversary of the day a garden was kept', async ({ page }) => {
  const { reads } = await library(page)
  await page.clock.setFixedTime(new Date(2028, 10, 23, 12))
  await page.goto('/mine?almanac=postcards')
  const deck = page.getByRole('region', { name: 'Seasonal postcards' })
  await expect(deck).toContainText('on this day, 2 years ago')
  await expect(deck.getByRole('heading')).toContainText('From Ravi')
  await deck.getByRole('button', { name: 'Next postcard' }).click()
  await expect(deck).not.toContainText('on this day,')
  expect([...reads]).toContain(kept.id)
})
