import { describe, expect, it } from 'vitest'
import { almanacGardens, almanacDetail, postcardDeck, recapMonths, recapData } from './almanac'
import type { CardData } from './gardenList'
const now = new Date('2026-12-12T12:00:00')
function card(id: string, fields: Partial<CardData> = {}): CardData {
  return { id, to: 'Maya', from: 'June', createdAt: '2026-11-25T18:00:00', swatches: ['#cc6375'], ...fields }
}
describe('Almanac', () => {
  it('uses local dates, prefers received dates for keepsakes and counts each link once', () => {
    const list = almanacGardens(
      [card('ABCDEF'), card('ABCDEF')],
      [
        card('ABCDEF'),
        card('BBCDEE', { receivedAt: '2026-12-01T00:05:00' }),
        card('BCCDEE', { createdAt: '2026-04-03T07:00:00', from: '  ' }),
      ],
      now,
    )
    expect(list.map((g) => [g.id, g.received, g.name, g.date.getMonth()])).toEqual([
      ['BBCDEE', true, 'June', 11],
      ['ABCDEF', false, 'Maya', 10],
      ['BCCDEE', true, 'someone', 3],
    ])
    expect(list[1]?.flowers[0]?.petalColors[0]).toBe('#cc6375')
  })
  it('skips broken, sealed and invalid links, and supplies safe flowers for restored copies', () => {
    const list = almanacGardens(
      [
        card('ABCDEF', { unlockAt: '2027-01-01' }),
        card('bad/id'),
        card('BBCDEE', { createdAt: 'invalid' }),
        card('ABCDEFABCDEF', { swatches: ['url(#x)'], to: '' }),
      ],
      [],
      now,
    )
    expect(list.map((g) => g.id)).toEqual(['ABCDEFABCDEF'])
    expect(list[0]?.flowers[0]?.petalColors[0]).toBe('#cbd6c2')
    expect(list[0]?.name).toBe('someone')
  })
  it('shows anniversaries first and keeps the recent gardens available', () => {
    const list = almanacGardens(
      [
        card('ABCDEF', { createdAt: '2026-12-10T12:00:00' }),
        card('BBCDEE', { createdAt: '2025-12-12T11:00:00' }),
        card('BCCDEE'),
      ],
      [],
      now,
    )
    expect(postcardDeck(list, now).map((g) => g.id)).toEqual(['BBCDEE', 'BCCDEE', 'ABCDEF'])
  })
  it('keeps hidden notes out of summaries and ignores stale preview content', () => {
    const gift = { flowers: [], message: 'hello', secret: 'no', from: 'Friend', bouquetNote: 'text' }
    expect(almanacDetail(null, now)).toEqual({ status: 'missing' })
    expect(almanacDetail({ ...gift, unlockAt: '2027-01-01' }, now)).toEqual({ status: 'sealed' })
    expect(almanacDetail(gift, now)).toEqual({ status: 'ready', message: 'hello', flowers: [] })
  })
  it('groups sent gardens by local month including gardens without replies and strips private fields from artwork', () => {
    const list = almanacGardens(
      [
        card('ABCDEF'),
        card('ABCDEFABCDEF', { createdAt: '2025-11-26T12:00:00' }),
        card('BBCDEE', { createdAt: '2026-11-26T12:00:00' }),
      ],
      [card('BCCDEE')],
      now,
    )
    const months = recapMonths(list)
    expect(months.map((m) => m.ids.length)).toEqual([2, 1])
    const print = recapData(months[0]!, {
      ABCDEF: { waters: 3, feelings: { love: 1, hug: 1 } },
      BCCDEE: { waters: 100, feelings: {} },
      ABCDEFABCDEF: { waters: 7, feelings: { joy: 2 } },
    })
    expect(print).toEqual({ month: 'November', year: 2026, gardens: 2, waterings: 3, feelings: 2 })
  })
})
