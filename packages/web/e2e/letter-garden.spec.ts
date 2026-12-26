import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const flowers = ['Dahlia', 'Cosmos', 'Sunflower'].map((name, i) => ({
  name,
  artVersion: 3,
  meaning: ['For showing up, every time.', 'For the very specific jokes.', 'For the brighter days.'][i],
  petalColors: [
    ['#d993aa', '#e6b7c5', '#f3d5de'],
    ['#a9a1cf', '#c4bddd', '#e2def0'],
    ['#e8b653', '#f1cd78', '#f8dea7'],
  ][i],
  centerColor: '#d9aa52',
  stemColor: '#607d56',
  petalShape: 'round',
  petalCount: 8,
  stemHeight: 88 + i * 8,
}))
const garden = {
  from: 'Alex',
  to: 'Sam',
  message: 'Thanks for showing up with soup and absolutely no useful advice. Exactly what I needed.',
  flowers,
  secret: 'The soup was excellent. The jokes were fine.',
}

async function mockApp(page: Page) {
  await page.route('**/api/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/api/me') return route.fulfill({ json: { user: null } })
    if (path === '/api/garden' && route.request().method() === 'POST')
      return route.fulfill({ json: { id: 'AbCdEf' } })
    if (path === '/api/garden') return route.fulfill({ json: { garden } })
    if (path.endsWith('/response')) return route.fulfill({ json: { waters: 0, feelings: {} } })
    if (path === '/api/design-garden')
      return route.fulfill({
        contentType: 'text/event-stream',
        body: `event: complete\ndata: ${JSON.stringify({ garden: { flowers, bouquet_note: 'For the company.' } })}\n\n`,
      })
    return route.fulfill({ status: 204 })
  })
}

test('read now and Escape both go straight to the letter without waiting for a bloom', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install()
  await mockApp(page)
  for (const interrupt of [false, true]) {
    await page.goto('/g/AbCdEf')
    const open = page.getByRole('button', { name: 'open the garden', exact: true })
    await expect(open).toBeVisible()
    await expect(page.getByText(garden.message, { exact: true })).toHaveCount(0)
    if (interrupt) {
      await open.press('Enter')
      await expect(open).toBeDisabled()
      await page.keyboard.press('Escape')
    } else {
      await page.getByRole('button', { name: 'read the note now' }).press('Enter')
    }
    const letter = page.getByRole('region', { name: 'The letter', exact: true })
    await expect(letter).toBeFocused()
    await expect(letter.getByText(garden.message, { exact: true })).toBeInViewport()
    await expect(page.getByText(garden.secret, { exact: true })).toHaveCount(0)
    await expect(page.locator('[data-meadow] [data-clay]')).toHaveCount(garden.flowers.length)
    await page.clock.runFor(1600)
    await expect(letter).toBeFocused()
  }
})

test('a reply carries the visible garden and only the new secret', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await mockApp(page)
  await page.route('**/api/garden?*', (route) =>
    route.fulfill({
      json: { garden: { ...garden, previous: { ...garden, message: 'An earlier exchange.' } } },
    }),
  )
  await page.goto('/g/AbCdEf')
  await page.getByRole('button', { name: 'open the garden', exact: true }).click()
  await page.getByRole('link', { name: 'grow Alex a garden', exact: true }).click()
  await expect(page.getByLabel('to', { exact: true })).toHaveValue('Alex')
  await expect(page.getByPlaceholder('your name')).toHaveValue('Sam')
  await expect(page.getByText(garden.secret, { exact: true })).toHaveCount(0)
  await page.getByLabel('your note', { exact: true }).fill('Same time next week?')
  await page.getByText('add a secret', { exact: true }).click()
  await page.getByLabel('a little aside they can tap to reveal', { exact: true }).fill('I kept the recipe.')
  const saving = page.waitForRequest(
    (request) => new URL(request.url()).pathname === '/api/garden' && request.method() === 'POST',
  )
  await page.getByRole('button', { name: 'grow one back', exact: true }).click()
  const saved = (await saving).postDataJSON()
  expect(saved).toMatchObject({
    secret: 'I kept the recipe.',
    previous: { message: garden.message, flowers: garden.flowers },
  })
  expect(saved.previous).not.toHaveProperty('secret')
  expect(saved.previous).not.toHaveProperty('previous')
  await expect(page.getByText(/link includes the original note/)).toBeVisible()
})

for (const width of [320, 1440]) {
  test(`the recipient's open garden leads into a readable letter at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await mockApp(page)
    await page.goto('/g/AbCdEf')
    const packet = page.getByRole('button', { name: 'open the garden', exact: true })
    await expect(packet).toHaveAccessibleDescription(/for Sam.*from Alex/)
    await packet.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { name: /Just for you/ })).toBeFocused()
    await expect(page.locator('[class*="gardenPlot"] [data-clay]')).toHaveCount(3)
    const note = page.getByText(garden.message, { exact: true })
    await expect(note).toBeVisible()
    const textControl = (await page.getByRole('button', { name: 'Larger text', exact: true }).boundingBox())!
    const paperMark = (await page.locator('[class*="paperMark"]').boundingBox())!
    expect(textControl.x + textControl.width).toBeLessThanOrEqual(paperMark.x)
    const scene = page.locator('[data-meadow]')
    await expect(page.locator('#flower-peek')).toHaveCount(0)
    const meanings = page.getByRole('region', { name: 'What each flower means' })
    await page.getByRole('button', { name: 'flower meanings' }).click()
    await expect(meanings).toBeInViewport()
    await expect(meanings.getByRole('listitem')).toHaveCount(garden.flowers.length)
    const cosmos = meanings.getByRole('button', { name: /Cosmos/ })
    await cosmos.press('Enter')
    const peek = page.locator('#flower-peek')
    await expect(peek).toBeFocused()
    await expect(peek).toContainText('For the very specific jokes.')
    await page.keyboard.press('Escape')
    await expect(cosmos).toBeFocused()
    await expect(peek).toHaveCount(0)
    if (width === 320) {
      const love = page.getByRole('button', { name: 'Love', exact: true })
      expect((await meanings.boundingBox())!.y).toBeLessThan((await love.boundingBox())!.y)
      await meanings.getByRole('button').last().focus()
      await page.keyboard.press('Tab')
      await expect(love).toBeFocused()
    }
    const plot = (await scene.boundingBox())!
    const letter = (await note.boundingBox())!
    if (width > 800) {
      expect(letter.x).toBeGreaterThan(plot.x + plot.width)
      expect(letter.y).toBeLessThan(plot.y + plot.height)
    } else {
      expect(letter.y).toBeGreaterThan(plot.y + plot.height)
    }
    await expect(scene).toHaveCSS('border-top-width', '0px')
    const slots = scene.getByRole('button', { name: /^(Dahlia|Cosmos|Sunflower):/ })
    await expect(slots).toHaveCount(flowers.length)
    for (const flower of await slots.all()) {
      const box = (await flower.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(plot.x - 1)
      expect(box.x + box.width).toBeLessThanOrEqual(plot.x + plot.width + 1)
    }
    const seal = page.getByRole('button', { name: 'A secret for you Break the seal', exact: true })
    const fold = page.getByRole('button', { name: 'Fold it back Close the note', exact: true })
    const secret = page.getByText(garden.secret, { exact: true })
    await expect(secret).toHaveCount(0)
    await seal.click()
    await expect(fold).toHaveAttribute('aria-expanded', 'true')
    await expect(secret).toBeVisible()
    await fold.click()
    await expect(seal).toHaveAttribute('aria-expanded', 'false')
    await expect(secret).toHaveCount(0)
    await page.getByText('Keep this garden', { exact: true }).click()
    await expect(page.getByRole('button', { name: 'Watch it bloom again', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Save this garden as an image' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Save both gardens as an image' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Print garden', exact: true })).toBeVisible()
    await seal.click()
    const larger = page.getByRole('button', { name: 'Larger text', exact: true })
    await larger.click()
    await page.getByRole('button', { name: 'Watch it bloom again', exact: true }).click()
    await expect(note).toBeVisible()
    await expect(secret).toBeVisible()
    await expect(larger).toHaveAttribute('aria-pressed', 'true')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: test.info().outputPath(`recipient-${width}.png`), fullPage: true })
  })
}

for (const width of [320, 1440]) {
  test(`the writing desk reads as a letter and still grows a shareable garden at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await mockApp(page)
    await page.goto('/')
    const note = page.getByLabel('your note', { exact: true })
    const recipient = page.getByLabel('to', { exact: true })
    await note.fill(garden.message)
    await recipient.fill('Sam')
    await page.getByPlaceholder('your name').fill('Alex')
    const toBox = (await recipient.boundingBox())!
    const noteBox = (await note.boundingBox())!
    expect(toBox.y + toBox.height).toBeLessThan(noteBox.y)
    await expect(note).toHaveCSS('border-top-width', '0px')
    await expect(page.getByText('Dear', { exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: test.info().outputPath(`writing-${width}.png`), fullPage: true })
    await page.getByRole('button', { name: /grow .* garden/i }).click()
    await expect(page.getByRole('button', { name: 'copy link', exact: true })).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Garden link', exact: true })).toHaveValue(/\/g\/AbCdEf$/)
  })
}

test('the flower follows the note through editing, undo and recovery', async ({ page }) => {
  await mockApp(page)
  await page.goto('/')
  const note = page.getByLabel('your note', { exact: true })
  const pot = page.getByRole('img', { name: 'A little terracotta pot' })
  const bud = page.getByRole('img', { name: 'A pink bud on the sprout' })
  const bee = page.getByRole('button', { name: 'give the bee a petal hat' })
  await bee.focus()
  await page.keyboard.press('Space')
  await expect(bee).toHaveAttribute('aria-pressed', 'true')
  await expect(bee.locator('[data-petal-hat]')).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(bee).toHaveAttribute('aria-pressed', 'false')
  await page.getByPlaceholder('your name').fill('Alex')
  await note.fill('   ')
  await expect(pot).toBeVisible()
  await note.fill('x')
  await expect(bud).toBeVisible()
  await page.getByRole('button', { name: 'clear draft' }).click()
  await expect(pot).toBeVisible()
  await page.getByRole('button', { name: 'undo', exact: true }).click()
  await expect(bud).toBeVisible()
  await expect(note).toBeFocused()
  await page.reload()
  await expect(note).toHaveValue('x')
  await expect(bud).toBeVisible()
  await page.getByLabel('to', { exact: true }).fill('Sam')
  await note.clear()
  await expect(page.getByRole('img', { name: 'A sprout with two leaves' })).toBeVisible()
  await page.getByLabel('to', { exact: true }).clear()
  await expect(pot).toBeVisible()
})

for (const width of [320, 390, 840, 1440]) {
  test(`the desk fits the garden preview and writing area with one hint at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await mockApp(page)
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const preview = page.getByRole('complementary', { name: 'Garden preview' })
    const recipient = page.getByLabel('to', { exact: true })
    const note = page.getByLabel('your note', { exact: true })
    const hint = page.locator('#note-hint')
    const previewBox = (await preview.boundingBox())!
    const toBox = (await recipient.boundingBox())!
    const greetingTop = await recipient.evaluate((el) => el.getBoundingClientRect().top + scrollY)
    await expect(page.getByRole('img', { name: 'A little terracotta pot' })).toBeVisible()
    const bee = page.getByRole('button', { name: 'give the bee a petal hat' })
    const beeBox = (await bee.boundingBox())!
    expect(Math.min(beeBox.width, beeBox.height)).toBeGreaterThanOrEqual(44)
    const signIn = page.getByRole('button', { name: 'sign in', exact: true })
    await expect(signIn).toBeVisible()
    await expect(signIn).toHaveCSS('white-space', 'nowrap')
    const navigation = page.getByRole('navigation', { name: 'Bloomnote', exact: true })
    if (width > 800) {
      await expect(navigation.getByRole('link', { name: 'write a note' })).toHaveAttribute('href', '/')
      await expect(navigation.getByRole('link', { name: 'your gardens' })).toHaveAttribute('href', '/mine')
      expect(previewBox.x + previewBox.width).toBeLessThan(toBox.x)
    } else {
      await expect(navigation).toBeHidden()
      expect(previewBox.y + previewBox.height).toBeLessThanOrEqual(toBox.y)
    }
    const noteBox = (await note.boundingBox())!
    expect(noteBox.y).toBeGreaterThan(0)
    expect(noteBox.y + noteBox.height).toBeLessThanOrEqual(page.viewportSize()!.height)
    expect(noteBox.height).toBeLessThanOrEqual(width <= 600 ? 160 : 180)
    await expect(hint).toHaveCount(1)
    const invitation = await hint.innerText()
    await note.focus()
    await expect(hint).toHaveText('One specific detail goes a long way.')
    await recipient.focus()
    await expect(hint).toHaveText(invitation)
    for (const name of ['use this thought', 'another thought ↻']) {
      expect(
        (await page.getByRole('button', { name, exact: true }).boundingBox())!.height,
      ).toBeGreaterThanOrEqual(44)
    }
    await recipient.fill('Sam')
    await expect(page.getByRole('img', { name: 'A sprout with two leaves' })).toBeVisible()
    expect(await recipient.evaluate((el) => el.getBoundingClientRect().top + scrollY)).toBeCloseTo(
      greetingTop,
      0,
    )
    await note.fill('My note stays exactly as written.')
    await expect(page.getByRole('img', { name: 'A pink bud on the sprout' })).toBeVisible()
    expect(
      await page.locator('[data-plant]').evaluate((el) => el.getAnimations({ subtree: true }).length),
    ).toBe(0)
    await expect(preview).toHaveCount(0)
    await expect(hint).toHaveText('One specific detail goes a long way.')
    await expect(note).toHaveValue('My note stays exactly as written.')
    await recipient.fill('W'.repeat(60))
    const stamp = page.locator('[class*="paperMark"]')
    const nameBox = (await recipient.boundingBox())!
    expect(nameBox.x + nameBox.width).toBeLessThanOrEqual((await stamp.boundingBox())!.x)
    await note.fill('A little longer. '.repeat(23))
    await expect(page.getByRole('img', { name: 'A pink bud on the sprout' })).toBeVisible()
    await page.getByPlaceholder('your name').focus()
    expect(await note.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true)
    await expect(page.getByRole('button', { name: /grow .* garden/i })).toHaveCSS('transition-duration', '0s')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

test('a connected garden keeps each note with its flowers and saves the pair', async ({ page }) => {
  const reply = {
    from: 'Sam',
    to: 'Alex',
    message: 'Next time I will bring bread too.',
    bouquetNote: 'A little sunshine for the walk home.',
    flowers: flowers.slice(2),
    previous: garden,
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false })
  })
  await mockApp(page)
  await page.route('**/api/garden?*', (route) => route.fulfill({ json: { garden: reply } }))
  await page.goto('/g/AbCdEf')
  await page.getByRole('button', { name: 'open the garden', exact: true }).click()
  const summary = page.locator('summary').filter({ hasText: 'Both gardens' })
  const notes = page.locator('details').filter({ has: summary }).locator('ol > li')
  await expect(summary).toBeVisible()
  await expect(notes).toHaveCount(2)
  await expect(notes.first()).toBeHidden()
  await summary.focus()
  await page.keyboard.press('Enter')
  await expect(notes.first()).toBeVisible()
  for (const [i, entry] of [garden, reply].entries()) {
    const note = notes.nth(i)
    await expect(note.getByRole('heading')).toHaveText(entry.from + ' to ' + entry.to)
    await expect(note.getByText(entry.message, { exact: true })).toBeVisible()
    await expect(note.locator('[data-clay]')).toHaveCount(entry.flowers.length)
  }
  await page.getByText('Keep this garden', { exact: true }).click()
  await expect(page.getByRole('button', { name: 'Save this garden as an image' })).toBeVisible()
  const pair = page.getByRole('button', { name: 'Save both gardens as an image' })
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(pair).toBeVisible()
    await expect(pair.locator('[data-clay]')).toHaveCount(garden.flowers.length + reply.flowers.length)
    const first = (await notes.first().boundingBox())!
    const last = (await notes.last().boundingBox())!
    if (width > 800) {
      expect(last.x).toBeGreaterThanOrEqual(first.x + first.width - 1)
      expect(last.y).toBeCloseTo(first.y, 0)
    } else {
      expect(last.y).toBeGreaterThanOrEqual(first.y + first.height - 1)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  const download = page.waitForEvent('download')
  await pair.click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/^bloomnote-duet-alex-.*\.png$/)
  const png = await readFile(await file.path())
  expect(png.toString('ascii', 1, 4)).toBe('PNG')
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2160, 2160])

  await page.getByRole('link', { name: 'grow Sam a garden', exact: true }).click()
  const context = page.getByRole('complementary', { name: 'replying to Sam', exact: true })
  await expect(context.getByText(reply.message, { exact: true })).toBeVisible()
  await expect(context.getByText(reply.bouquetNote)).toBeHidden()
  await context.getByText('Why these flowers').click()
  await expect(context.getByText(reply.bouquetNote)).toBeVisible()
  const recipient = page.getByLabel('to', { exact: true })
  await expect(recipient).toHaveValue('Sam')
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 })
    const original = (await context.boundingBox())!
    const address = (await recipient.boundingBox())!
    if (width > 800) expect(original.x + original.width).toBeLessThanOrEqual(address.x)
    else expect(original.y + original.height).toBeLessThanOrEqual(address.y)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
})

test('the desk keeps guidance and keyboard targets available as a draft replaces the examples', async ({
  page,
}) => {
  await mockApp(page)
  await page.setViewportSize({ width: 320, height: 700 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const examples = page.getByRole('region', { name: 'example gardens' })
  await expect(examples).toBeVisible()
  await expect
    .poll(() =>
      examples.evaluate(
        (el) =>
          el.getAnimations({ subtree: true }).filter((a) => a.effect?.getTiming().iterations === Infinity)
            .length,
      ),
    )
    .toBe(0)
  await page.getByLabel('your note', { exact: true }).fill('한🌿A'.repeat(100))
  await expect(page.locator('[aria-label="example gardens"] svg')).toHaveCount(0)
  const secret = page.getByText('add a secret', { exact: true })
  await secret.press('Enter')
  const aside = page.getByLabel('a little aside they can tap to reveal')
  await expect(aside).toHaveAccessibleDescription(/anyone with the link/i)
  await aside.fill('A secret')
  await aside.fill('')
  await expect(aside).toBeVisible()
  await page.getByText('occasion & mood', { exact: true }).press('Enter')
  const row = page.getByRole('radiogroup', { name: 'occasion' })
  const final = row.getByRole('radio').last()
  await row.getByRole('radio').first().press('End')
  await expect(final).toBeFocused()
  await expect(final).toBeChecked()
  await expect(final).toBeInViewport({ ratio: 0.95 })
  for (const el of [
    final,
    page.getByRole('button', { name: 'clear draft' }),
    page.getByRole('link', { name: 'bloomnote home' }),
  ]) {
    const rect = await el.boundingBox()
    expect(rect?.height).toBeGreaterThanOrEqual(44)
  }
  const schedule = page.getByRole('button', { name: 'choose when it opens' })
  await schedule.press('Enter')
  const title = page.getByText('when should it open?', { exact: true })
  await expect(title).toBeFocused()
  await expect(title).toHaveAccessibleDescription(/anyone with the link/i)
  await page.getByRole('button', { name: 'cancel schedule' }).press('Enter')
  await expect(schedule).toBeFocused()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
  ).toBe(true)
})

test('garden motion rests outside the viewport and responds to changing motion preferences', async ({
  page,
}) => {
  await mockApp(page)
  await page.setViewportSize({ width: 375, height: 580 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/g/AbCdEf')
  await page.getByRole('button', { name: 'read the note now' }).click()
  const scene = page.locator('[data-meadow]')
  const running = () =>
    scene.evaluate(
      (el) =>
        el
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).length,
    )
  await scene.scrollIntoViewIfNeeded()
  await expect.poll(running).toBeGreaterThan(0)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(scene).not.toBeInViewport()
  await expect.poll(running).toBe(0)
  await scene.scrollIntoViewIfNeeded()
  await expect.poll(running).toBeGreaterThan(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(running).toBe(0)
  await expect(scene.getByRole('button', { name: /Dahlia/ })).toBeEnabled()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(running).toBeGreaterThan(0)
})
