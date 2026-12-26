import { expect, test, type Page } from '@playwright/test'

const flowers = ['Dahlia', 'Cosmos', 'Sunflower'].map((name) => ({
  artVersion: 3,
  name,
  meaning: 'For the company.',
  petalColors: ['#d993aa', '#e6b7c5', '#f3d5de'],
  centerColor: '#d9aa52',
  stemColor: '#607d56',
  petalShape: 'round',
  petalCount: 8,
  stemHeight: 95,
}))
async function open(page: Page, occasion = 'birthday', reducedMotion: 'reduce' | 'no-preference' = 'reduce') {
  await page.emulateMedia({ reducedMotion })
  await page.route('**/api/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/api/me') return route.fulfill({ json: { user: null } })
    if (path === '/api/garden')
      return route.fulfill({
        json: {
          garden: {
            from: 'Alex',
            to: 'Sam',
            message: 'Thanks for the company.',
            occasion,
            flowers,
          },
        },
      })
    if (path.endsWith('/response')) return route.fulfill({ json: { waters: 0, feelings: {} } })
    return route.fulfill({ status: 204 })
  })
  await page.goto('/g/AbCdEf')
  await page.getByRole('button', { name: 'open the garden', exact: true }).click()
  await expect(page.getByText('Thanks for the company.', { exact: true })).toBeVisible()
}

test('a full-screen bloom can be explored, replayed and dismissed back to the letter', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 12, 2))
  await open(page)
  const expand = page.getByRole('button', { name: 'Expand garden', exact: true })
  await expect(page.locator('[data-meadow]')).toHaveAttribute('data-time', 'night')
  await expand.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Garden in full screen', exact: true })
  await expect(dialog).toBeVisible()
  const flower = dialog.getByRole('button', { name: 'Dahlia: For the company.', exact: true })
  const meaning = dialog.getByRole('button').filter({ hasText: 'For the company.' })
  await expect(meaning).toHaveCount(0)
  await flower.click()
  await expect(meaning).toBeVisible()
  await dialog.getByRole('button', { name: 'Watch it bloom', exact: true }).click()
  await expect(meaning).toHaveCount(0)
  await expect(flower).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(expand).toBeFocused()
  await expand.click()
  await dialog.getByRole('button', { name: 'Close garden', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expect(expand).toBeFocused()
})

test('watering leaves dew on each flower and keeps reactions available', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 12, 14))
  await open(page)
  let pours = 0
  await page.route('**/api/garden/AbCdEf/water', (route) => {
    expect(route.request().method()).toBe('POST')
    pours++
    return route.fulfill({ json: { waters: 2 } })
  })
  const meadow = page.locator('[data-meadow]')
  await expect(meadow).toHaveAttribute('data-time', 'afternoon')
  const dew = meadow.locator('[data-dew]')
  await expect(dew).toHaveCount(0)
  await page.getByRole('button', { name: 'Water the garden', exact: true }).click()
  await expect(meadow).toHaveAttribute('data-watered', 'true')
  await expect(dew).toHaveCount(flowers.length)
  for (const drop of await dew.all()) await expect(drop).toBeVisible()
  await expect(page.getByText('watered twice', { exact: true })).toBeVisible()
  const done = page.getByRole('button', { name: 'Garden watered', exact: true })
  await expect(done).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Love', exact: true })).toBeEnabled()
  await page.reload()
  await page.getByRole('button', { name: 'open the garden', exact: true }).click()
  await expect(done).toBeDisabled()
  expect(pours).toBe(1)
})

test('a feeling sends before watering and a late initial read cannot erase it', async ({ page }) => {
  let release: () => void = () => {}
  const pending = new Promise<void>((resolve) => {
    release = resolve
  })
  let feelings = 0
  let waters = 0
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().endsWith('/water')) waters++
  })
  await open(page)
  // Reload before opening so the response lookup can be held until after the feeling succeeds.
  await page.route('**/api/garden/AbCdEf/response', async (route) => {
    await pending
    await route.fulfill({ json: { waters: 0, feelings: {} } })
  })
  await page.route('**/api/garden/AbCdEf/feeling', async (route) => {
    feelings++
    expect(route.request().postDataJSON()).toEqual({ feeling: 'love' })
    await route.fulfill({ json: { waters: 0, feelings: { love: 1 } } })
  })
  await page.reload()
  await page.getByRole('button', { name: 'open the garden', exact: true }).click()
  await page.getByRole('button', { name: 'Love', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Sent Alex a little love.' })).toBeVisible()
  const readFinished = page.waitForResponse('**/api/garden/AbCdEf/response')
  release()
  await readFinished
  await expect(page.getByText('♡ 1', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Water the garden', exact: true })).toBeVisible()
  expect(feelings).toBe(1)
  expect(waters).toBe(0)
})

test('a pending hug is confirmed only after the server records it', async ({ page }) => {
  await open(page)
  let release!: () => void
  const pending = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/garden/AbCdEf/feeling', async (route) => {
    await pending
    await route.fulfill({ json: { waters: 0, feelings: { hug: 1 } } })
  })
  const hug = page.getByRole('button', { name: 'A hug', exact: true })
  try {
    await hug.click()
    await expect(hug).toHaveAttribute('aria-busy', 'true')
    await expect(page.getByText('Sending a warm hug…')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Love', exact: true })).toBeDisabled()
    await expect(page.getByText('Sent Alex a warm hug.')).toHaveCount(0)
  } finally {
    release()
  }
  await expect(page.getByRole('status').filter({ hasText: 'Sent Alex a warm hug.' })).toBeVisible()
  await expect(page.locator('[data-feeling="hug"]')).toBeVisible()
})

test('all reaction targets fit a narrow phone after the note', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await open(page)
  const choices = page.getByRole('group', { name: 'send a feeling back', exact: true })
  await expect(choices.getByRole('button')).toHaveCount(4)
  const note = (await page.getByText('Thanks for the company.', { exact: true }).boundingBox())!
  for (const button of await choices.getByRole('button').all()) {
    const box = (await button.boundingBox())!
    expect(box.width).toBeGreaterThanOrEqual(44)
    expect(box.height).toBeGreaterThanOrEqual(44)
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(320)
    expect(box.y).toBeGreaterThan(note.y)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('the bee hat supports keyboard, settles automatically and writes nothing', async ({ page }) => {
  const writes: string[] = []
  page.on('request', (request) => {
    if (request.method() === 'POST') writes.push(request.url())
  })
  await open(page)
  const bee = page.getByRole('button', { name: 'give the bee a petal hat', exact: true })
  await expect(bee).toBeVisible()
  const box = (await bee.boundingBox())!
  expect(box.width).toBeGreaterThanOrEqual(44)
  expect(box.height).toBeGreaterThanOrEqual(44)
  const before = writes.length
  await bee.press('Enter')
  await expect(bee).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-petal-hat]')).toHaveCount(1)
  await expect(page.getByText('management.', { exact: true })).toBeVisible()
  await expect(bee).toHaveAttribute('aria-pressed', 'false', { timeout: 6000 })
  await expect(bee).toBeFocused()
  await bee.press('Space')
  await expect(bee).toHaveAttribute('aria-pressed', 'true')
  await bee.press('Space')
  await expect(bee).toHaveAttribute('aria-pressed', 'false')
  expect(writes.length).toBe(before)
})

test('the bee pauses in place while focused during a flight', async ({ page }) => {
  await page.clock.install()
  await open(page, 'birthday', 'no-preference')
  const bee = page.getByRole('button', { name: 'give the bee a petal hat', exact: true })
  await expect(bee).toBeVisible()
  await page.clock.runFor(4100)
  const inFlight = (await bee.boundingBox())!
  await bee.focus()
  const first = (await bee.boundingBox())!
  expect(Math.abs(first.x - inFlight.x) + Math.abs(first.y - inFlight.y)).toBeLessThan(2)
  await page.clock.runFor(8000)
  await expect
    .poll(async () => {
      const box = (await bee.boundingBox())!
      return Math.abs(box.x - first.x) + Math.abs(box.y - first.y)
    })
    .toBeLessThan(1)
  await bee.press('Enter')
  await expect(page.getByText('management.', { exact: true })).toBeVisible()
})

for (const occasion of ['sympathy', 'get-well', 'unknown']) {
  test(`${occasion} has no petal-hat joke`, async ({ page }) => {
    await open(page, occasion)
    await expect(page.getByRole('button', { name: 'give the bee a petal hat' })).toHaveCount(0)
    await expect(page.getByText('management.', { exact: true })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Comfort', exact: true })).toBeVisible()
    if (occasion !== 'unknown') {
      await expect(page.getByRole('button', { name: 'Joy', exact: true })).toHaveCount(0)
    }
  })
}
