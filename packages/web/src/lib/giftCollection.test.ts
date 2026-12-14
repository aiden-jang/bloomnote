import { describe, expect, it } from 'vitest'
import { giftCollection } from './giftCollection'

const maya = { id: 'AbCdEF', to: ' Maya ', createdAt: '2026-12-11T10:00:00' }
const june = { id: 'ABCDEFABCDEF', to: 'June', createdAt: '2026-12-10T10:00:00' }

describe('gift collection', () => {
  it('keeps the archive order and includes a newly sent gift before the account index catches up', () => {
    const current = { id: 'GARDEN', garden: { to: 'Alex', message: 'private', secret: 'hidden' } }
    expect(giftCollection([maya, june], current)).toEqual([
      { id: 'GARDEN', name: 'Alex', date: null },
      { id: maya.id, name: 'Maya', date: expect.any(String) },
      { id: june.id, name: 'June', date: expect.any(String) },
    ])
    expect(giftCollection([maya, june, maya], { id: june.id, garden: june }).map((g) => g.id)).toEqual([
      maya.id,
      june.id,
    ])
  })

  it('skips invalid links but keeps gifts with missing names or unreadable dates', () => {
    expect(
      giftCollection(
        [
          { ...maya, id: 'bad/id' },
          { ...june, to: ' ', createdAt: '?' },
        ],
        { id: 'bad-id', garden: maya },
      ),
    ).toEqual([{ id: june.id, name: 'you', date: null }])
  })

  it('matches recipients across the entire collection without searching a private message', () => {
    const sent = Array.from({ length: 24 }, (_, n) => ({
      ...maya,
      id: 'ABCDE' + 'ABCDEFGHJKLMNPQRSTUVWXYZ'[n],
    }))
    const current = { id: 'GARDEN', garden: { to: 'Alex', message: 'June and me' } }
    expect(giftCollection([...sent, june], current, ' jUnE ').map((g) => g.id)).toEqual([june.id])
  })
})
