import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup as render } from 'react-dom/server'
import FlowerJournalShelf from '../components/FlowerJournalShelf'
import { VoiceRing } from '../components/VoiceRing'
import type { FlowerJournalEntry } from './flowerJournal'

const flower: FlowerJournalEntry = {
  id: 'AbCdEf:0',
  gardenId: 'AbCdEf',
  flowerIndex: 0,
  flowerName: 'Sunflower',
  colors: ['#ffbc33', '#f6bb43', '#e49028'],
  meaning: 'You brought the sun.',
  memory: 'Rain on the way home.',
  savedAt: '2026-11-01T12:00:00.000Z',
  shelves: ['survived', 'remember'],
}

function journal(entries: FlowerJournalEntry[], optIn = false) {
  const localStorage = {
    getItem(key: string) {
      if (key === 'bloomnote.flower-journal.v1') return JSON.stringify(entries)
      return key === 'bloomnote.quiet.v1' && optIn ? 'off' : null
    },
  }
  vi.stubGlobal('window', { localStorage })
  vi.stubGlobal('localStorage', localStorage)
  return render(<FlowerJournalShelf currentGardenId={flower.gardenId} />)
}

afterEach(() => vi.unstubAllGlobals())

describe('private journal presentation', () => {
  it('keeps new journals quiet and identifies the current garden', () => {
    const html = journal([flower])
    expect(html).toContain('Kept only on this device')
    expect(html).toContain('aria-current="page"')
    expect(html).toContain('Manage Sunflower')
    expect(html).toContain(flower.memory)
    expect(html).toContain(flower.meaning)
    expect(html).not.toContain('<small>1</small>')
    expect(html).not.toContain('1 flower')
    expect(journal([])).toBe('')
  })

  it('counts an entry on both shelves only after opting in and supports single-color memories', () => {
    const html = journal([{ ...flower, colors: ['#de7192'], mine: 'A rainy drive.' }], true)
    expect(html.match(/<small>1<\/small>/g)).toHaveLength(3)
    expect(html).toContain('A rainy drive.')
    expect(html).not.toContain(flower.meaning)
    expect(html).toContain('#de7192')
    expect(html).not.toMatch(/NaN|undefined/)
  })

  it('shows the saved duration, playback and removal without exposing the recorded bytes', () => {
    const html = render(<VoiceRing seconds={60} blob={new Blob(['private message'])} onDelete={() => {}} />)
    expect(html).toContain('Play this voice memory')
    expect(html).toContain('Delete this voice memory')
    expect(html).toContain('1:00')
    expect(html).not.toContain('private message')
  })
})
