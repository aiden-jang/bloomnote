import { expect, test, type Page } from '@playwright/test'

const flower = {
  name: 'Cosmos',
  meaning: 'For the company.',
  petalColors: ['#d993aa', '#e6b7c5', '#f3d5de'],
  centerColor: '#d9aa52',
  stemColor: '#607d56',
  petalShape: 'round',
  petalCount: 8,
  stemHeight: 88,
}

async function openJournal(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() =>
    localStorage.setItem(
      'bloomnote.flower-journal.v1',
      JSON.stringify([
        {
          id: 'AbCdEf:0',
          gardenId: 'AbCdEf',
          flowerIndex: 0,
          flowerName: 'Cosmos',
          meaning: 'For the company.',
          colors: ['#d993aa'],
          memory: 'Soup and company.',
          savedAt: '2026-11-01T12:00:00Z',
        },
      ]),
    ),
  )
  await page.route('**/api/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/api/me') return route.fulfill({ json: { user: null } })
    if (path === '/api/garden')
      return route.fulfill({
        json: { garden: { from: 'Alex', to: 'Sam', message: 'Thanks.', flowers: [flower] } },
      })
    if (path.endsWith('/response')) return route.fulfill({ json: { waters: 0, feelings: {} } })
    return route.fulfill({ status: 204 })
  })
  await page.goto('/g/AbCdEf')
  await page.getByRole('button', { name: /open the garden/i }).click()
  await page.getByText('Keep this garden', { exact: true }).click()
  return page.getByRole('region', { name: 'my flower journal', exact: true })
}

test('a refused journal write keeps the draft and offers a retry', async ({ page }) => {
  const journal = await openJournal(page)
  await page.evaluate(() => {
    const original = Storage.prototype.setItem
    Object.assign(window, {
      restoreJournalWrites: () => {
        Storage.prototype.setItem = original
      },
    })
    Storage.prototype.setItem = function (key, value) {
      if (key === 'bloomnote.flower-journal.v1') throw new DOMException('Full', 'QuotaExceededError')
      return original.call(this, key, value)
    }
  })
  await journal.getByRole('button', { name: /what would you like to remember about this flower/ }).click()
  const draft = journal.getByRole('textbox', { name: 'What Cosmos means to you' })
  await draft.fill('The afternoon we stayed in.')
  await journal.getByRole('button', { name: 'save', exact: true }).click()
  await expect(draft).toHaveValue('The afternoon we stayed in.')
  await expect(journal.getByRole('alert')).toContainText('could not save')
  await page.evaluate(() =>
    (window as unknown as { restoreJournalWrites: () => void }).restoreJournalWrites(),
  )
  await journal.getByRole('button', { name: 'save', exact: true }).click()
  await expect(draft).toHaveCount(0)
  await expect(
    journal.getByRole('button', { name: 'The afternoon we stayed in.', exact: true }),
  ).toBeVisible()
  await expect(journal.getByRole('alert')).toHaveCount(0)
})

async function requestDelayedRecording(page: Page) {
  await page.addInitScript(() => {
    const state = { stopped: 0, release: () => {} }
    Object.assign(window, { recordingProbe: state })
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: () =>
          new Promise((resolve) => {
            state.release = () => resolve({ getTracks: () => [{ stop: () => state.stopped++ }] })
          }),
      },
    })
    class Recorder extends EventTarget {
      static isTypeSupported() {
        return true
      }
      state = 'inactive'
      start() {
        this.state = 'recording'
      }
      stop() {
        this.state = 'inactive'
        this.dispatchEvent(new Event('stop'))
      }
    }
    Object.assign(window, { MediaRecorder: Recorder })
  })
  const journal = await openJournal(page)
  await journal.getByRole('button', { name: 'record a memory', exact: true }).click()
  await expect(journal.getByRole('button', { name: /waiting for microphone/ })).toBeVisible()
  return journal
}

async function releaseAndCheckStopped(page: Page) {
  await page.evaluate(() =>
    (window as unknown as { recordingProbe: { release: () => void } }).recordingProbe.release(),
  )
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { recordingProbe: { stopped: number } }).recordingProbe.stopped,
      ),
    )
    .toBe(1)
}

test('closing the keepsake stops a recording even if microphone permission arrives late', async ({
  page,
}) => {
  await requestDelayedRecording(page)
  await page.getByText('Keep this garden', { exact: true }).click()
  await releaseAndCheckStopped(page)
})

test('filtering a flower out stops its pending recording while the journal stays open', async ({ page }) => {
  const journal = await requestDelayedRecording(page)
  await journal.getByRole('button', { name: 'I survived', exact: true }).click()
  await expect(journal.getByRole('button', { name: 'Manage Cosmos' })).toBeHidden()
  await expect(journal).toBeVisible()
  await releaseAndCheckStopped(page)
  await journal.getByRole('button', { name: 'All', exact: true }).click()
  await expect(journal.getByRole('button', { name: 'record a memory', exact: true })).toBeEnabled()
})

test('a kept voice memory has a playable source with reduced motion', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(window, { voicePaused: false })
    HTMLMediaElement.prototype.play = function () {
      this.dispatchEvent(new Event('play'))
      return Promise.resolve()
    }
    HTMLMediaElement.prototype.pause = function () {
      Object.assign(window, { voicePaused: true })
      this.dispatchEvent(new Event('pause'))
    }
  })
  const journal = await openJournal(page)
  await page.evaluate(async () => {
    const path = '/src/lib/voiceMemory.ts'
    const { saveVoiceMemory } = await import(path)
    if (
      !(await saveVoiceMemory({
        entryId: 'AbCdEf:0',
        blob: new Blob(['synthetic audio'], { type: 'audio/webm' }),
        seconds: 2,
        savedAt: new Date().toISOString(),
      }))
    )
      throw new Error('fixture save failed')
  })
  await page.reload()
  await page.getByRole('button', { name: /open the garden/i }).click()
  await page.getByText('Keep this garden', { exact: true }).click()
  await journal.getByRole('button', { name: 'a voice memory is kept here' }).click()
  await expect(journal.locator('audio')).toHaveAttribute('src', /^blob:/)
  await journal.getByRole('button', { name: 'Play this voice memory', exact: true }).click()
  await expect(journal.getByRole('button', { name: 'Pause this voice memory', exact: true })).toBeVisible()
  await page.getByText('Keep this garden', { exact: true }).click()
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { voicePaused: boolean }).voicePaused))
    .toBe(true)
})

test('flower share and export failures give a usable next step', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined })
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('denied')) },
    })
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await openJournal(page)
  await page.getByRole('button', { name: /^Cosmos:/ }).click()
  const panel = page.locator('#flower-peek')
  await panel.getByRole('button', { name: 'share flower', exact: true }).click()
  await expect(panel.getByRole('alert')).toContainText('couldn’t share')
  await expect(panel.getByRole('textbox', { name: 'Flower meaning to copy' })).toHaveValue(
    'Cosmos: For the company.',
  )
  await panel.getByRole('button', { name: 'save card' }).click()
  await expect(panel.getByRole('alert')).toContainText('couldn’t make the card')
})

test('on a narrow phone the journal shelves filter saved memories without exposing counts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  const journal = await openJournal(page)
  const shelves = journal.getByRole('group', { name: 'Shelves' })
  const all = shelves.getByRole('button', { name: 'All', exact: true })
  const saved = shelves.getByRole('button', { name: 'To remember', exact: true })
  const survived = shelves.getByRole('button', { name: 'I survived', exact: true })
  await expect(all).toHaveAttribute('aria-pressed', 'true')
  await expect(shelves).not.toHaveText(/\d/)
  const manage = journal.getByRole('button', { name: 'Manage Cosmos', exact: true })
  const remember = journal.getByRole('checkbox', { name: 'things i want to remember', exact: true })
  const save = journal.getByRole('button', { name: 'save', exact: true })
  await manage.click()
  const meaning = journal.getByRole('textbox', { name: 'What Cosmos means to you' })
  await expect(meaning).toBeFocused()
  await meaning.fill('The day everything felt a little easier.')
  await remember.check()
  await expect(journal.getByRole('checkbox', { name: 'things i survived', exact: true })).not.toBeChecked()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await save.click()
  const edited = journal.getByRole('button', {
    name: 'The day everything felt a little easier.',
    exact: true,
  })
  await expect(edited).toBeVisible()
  await survived.click()
  await expect(survived).toHaveAttribute('aria-pressed', 'true')
  await expect(edited).toBeHidden()
  await saved.click()
  await expect(saved).toHaveAttribute('aria-pressed', 'true')
  await expect(edited).toBeVisible()
  await expect(journal).toContainText('Soup and company.')
  await expect(shelves).not.toHaveText(/\d/)
  await manage.click()
  await meaning.fill('A draft that should disappear.')
  await remember.uncheck()
  await expect(meaning).toHaveValue('A draft that should disappear.')
  await journal.getByRole('button', { name: 'cancel', exact: true }).click()
  await expect(meaning).toBeHidden()
  await expect(edited).toBeVisible()
  await journal.getByRole('button', { name: /show the tallies/i }).click()
  await expect(shelves.getByRole('button')).toHaveText([/All\s*1/, /To remember\s*1/, /I survived\s*0/])
  await journal.getByRole('button', { name: /hide the tallies/i }).click()
  await manage.click()
  await expect(meaning).toHaveValue('The day everything felt a little easier.')
  await expect(remember).toBeChecked()
  await remember.uncheck()
  await save.click()
  await expect(manage).toBeHidden()
  await all.click()
  await expect(edited).toBeVisible()
  await journal.getByRole('button', { name: /show the tallies/i }).click()
  await expect(shelves.getByRole('button')).toHaveText([/All\s*1/, /To remember\s*0/, /I survived\s*0/])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
