import { expect, test } from '@playwright/test'

const user = { id: 'session-owner', displayName: 'Ava', email: 'ava@example.test' }
const entry = {
  id: 'AbCdEf',
  createdAt: '2026-10-10T12:00:00Z',
  to: 'Sam',
  from: 'Ava',
  swatches: ['#d993aa'],
}

test('an app sign-in sends the private location only to Bloomnote', async ({ page }) => {
  const ref = 'r'.repeat(43)
  const location = '/mine?return=AbCdEf#local'
  const target = 'https://accounts.aidenjang.com/authorize?request=' + ref
  await page.route('**/api/me', (route) => route.fulfill({ json: { mode: 'isolated', user: null } }))
  await page.route('**/auth/start', (route) => {
    expect(route.request().postDataJSON()).toEqual({ returnTo: location })
    return route.fulfill({ json: { request: ref } })
  })
  await page.route('https://accounts.aidenjang.com/**', (route) => {
    expect(route.request().url()).toBe(target)
    expect(route.request().headers().referer).toBeUndefined()
    return route.fulfill({ contentType: 'text/html', body: '<h1>Continue</h1>' })
  })
  await page.goto(location)
  await expect(page.getByRole('heading', { name: 'Your gardens.' })).toBeVisible()
  await page.getByRole('button', { name: 'sign in', exact: true }).click()
  await expect(page).toHaveURL(target)
})

test('device records require confirmation for the named account and survive a failed claim', async ({
  page,
}) => {
  let claims = 0
  let saved = false
  await page.addInitScript(
    (record) => localStorage.setItem('bloomnote:mine', JSON.stringify([record])),
    entry,
  )
  await page.route('**/api/me', (route) => route.fulfill({ json: { user, mode: 'isolated' } }))
  await page.route('**/api/mine', (route) => {
    expect(route.request().headers()['x-bloomnote-account']).toBe(user.id)
    return route.fulfill({ json: { sent: saved ? [entry] : [], received: [] } })
  })
  await page.route('**/api/mine/claim', (route) => {
    claims++
    expect(route.request().headers()['x-bloomnote-account']).toBe(user.id)
    expect(route.request().postDataJSON()).toEqual({ ids: [entry.id] })
    if (claims === 1) return route.fulfill({ status: 409 })
    saved = true
    return route.fulfill({ json: { claimed: 1 } })
  })
  await page.goto('/mine')
  await page.getByText('Gardens on this device (1)').click()
  expect(claims).toBe(0)
  const save = page.getByRole('button', { name: 'save to ' + user.email })
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Your device copy is safe')
  expect(await page.evaluate(() => localStorage.getItem('bloomnote:mine'))).toContain(entry.id)
  await save.click()
  await expect(page.getByRole('link', { name: /^for Sam/ })).toBeVisible()
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bloomnote:mine'))).toBe('[]')
  expect(claims).toBe(2)
})

test('local sign-out survives a retry and leaves Accounts as a separate choice', async ({ page }) => {
  let signedIn = true
  let attempts = 0
  await page.route('**/api/me', (route) =>
    route.fulfill({ json: { mode: 'isolated', user: signedIn ? user : null } }),
  )
  await page.route('**/api/mine', (route) => route.fulfill({ json: { sent: [], received: [] } }))
  await page.route('**/auth/logout', (route) => {
    expect(route.request().method()).toBe('POST')
    if (++attempts === 1) return route.fulfill({ status: 503 })
    signedIn = false
    return route.fulfill({ json: { ok: true } })
  })
  await page.goto('/mine')
  await expect(page.getByRole('heading', { name: 'Your gardens.' })).toBeVisible()
  await page.getByRole('button', { name: 'sign out', exact: true }).click()
  await expect(page.getByRole('link', { name: /sign out of Accounts/ })).toHaveAttribute(
    'href',
    /\/logout\?return_to=/,
  )
  const local = page.getByRole('button', { name: 'sign out of Bloomnote' })
  await local.click()
  await expect(page.getByRole('alert')).toContainText('Couldn’t confirm sign-out')
  await local.click()
  await expect(page.getByRole('button', { name: 'sign in', exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: 'sign in', exact: true })).toBeVisible()
  expect(attempts).toBe(2)
})

test('restoring an opened gift under a different account does not file it there', async ({ page }) => {
  let owner = user
  const saves: string[] = []
  const flowers = ['Dahlia', 'Cosmos', 'Sunflower'].map((name) => ({
    name,
    meaning: 'For showing up.',
    petalColors: ['#d993aa', '#e6b7c5', '#f3d5de'],
    centerColor: '#d9aa52',
    stemColor: '#607d56',
    petalShape: 'round',
    petalCount: 8,
    stemHeight: 88,
  }))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/api/me') return route.fulfill({ json: { user: owner, mode: 'isolated' } })
    if (path === '/api/garden')
      return route.fulfill({ json: { garden: { from: 'Sam', to: 'Ava', message: 'Thank you!', flowers } } })
    if (path.endsWith('/receive')) {
      saves.push(route.request().headers()['x-bloomnote-account'] ?? '')
      return route.fulfill({ json: { saved: true } })
    }
    return route.fulfill({ status: 204 })
  })
  await page.goto('/g/AbCdEf')
  await page.getByRole('button', { name: 'open the garden', exact: true }).click()
  const saved = page.getByRole('link', { name: 'saved to your gardens' })
  await expect(saved).toBeVisible()
  owner = { id: 'second-owner', displayName: 'Sam', email: 'sam@example.test' }
  await page.evaluate(() => window.dispatchEvent(new StorageEvent('storage', { key: 'bloomnote:session' })))
  await expect(saved).toBeHidden()
  expect(saves.length).toBeGreaterThan(0)
  expect([...new Set(saves)]).toEqual([user.id])
})
