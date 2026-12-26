import { describe, expect, it } from 'vitest'
import { postcardLink, materialsFor, readGiftWrap, wrapLink } from './giftWrap'

describe('wrapping a garden', () => {
  it('round-trips the materials and cover without changing the garden path', () => {
    const links = new Set()
    for (let paper = 0; paper < 3; paper++)
      for (let ribbon = 0; ribbon < 3; ribbon++)
        for (let seal = 0; seal < 3; seal++)
          for (let cover = 0; cover < 2; cover++) {
            const wrap = { paper, ribbon, seal, cover }
            const state = { ...wrap, caption: 'private words', signed: true, qr: true }
            const link = wrapLink('https://example.test/g/AbCdEf', state)
            expect(link).toMatch(/^https:\/\/example\.test\/g\/AbCdEf\?wrap=[012]{3}[01]$/)
            expect(readGiftWrap(new URL(link).search)).toEqual(wrap)
            links.add(link)
          }
    expect(links.size).toBe(54)
  })

  it('reserves the standard packet for plain links, invalid choices and duplicate codes', () => {
    for (const search of [
      '',
      '?a=0000',
      '?wrap=',
      '?wrap=0',
      '?wrap=0022',
      '?wrap=3101',
      '?wrap=12002',
      '?wrap=0000&wrap=1111',
      '?wrap=1110%0A',
      '?wrap=121x',
      '?wrap=picnic',
      '?wrap=picnic2',
      '?wrap=picnic0&wrap=0000',
      '?wrap=toString0',
      '?wrap=matcha0%0A',
    ])
      expect(readGiftWrap(search)).toBeNull()
    expect(readGiftWrap('?foo=bar&wrap=2011')).toEqual({ paper: 2, ribbon: 0, seal: 1, cover: 1 })
  })

  it('keeps valid wrapping on a received postcard without carrying unrelated query parameters', () => {
    expect(postcardLink('AbCdEf', '?other=private&wrap=2021')).toBe('/mine?gift=print&wrap=2021#AbCdEf')
    expect(postcardLink('AbCdEf', '?wrap=9999')).toBe('/mine?gift=print#AbCdEf')
    expect(postcardLink('AbCdEf', '')).toBe('/mine?gift=print#AbCdEf')
  })

  it('chooses a repeatable collection design without requiring storage', () => {
    for (const id of ['AbCdEf', 'DeFgHj', 'abCD23abCD23']) {
      const theme = materialsFor(id)
      expect(theme).toEqual(materialsFor(id))
      expect(theme.cover).toBe(0)
      expect(readGiftWrap(new URL(wrapLink('https://example.test/g/' + id, theme)).search)).toEqual(theme)
    }
  })
})

it.each(['strawberry', 'picnic', 'lavender', 'midnight', 'matcha', 'classic'])(
  'keeps both covers of %s on received postcards',
  (design) => {
    for (const cover of [0, 1]) {
      const search = '?wrap=' + design + cover
      const wrap = readGiftWrap(search)
      expect(wrap).toMatchObject({ design, cover })
      expect(wrapLink('/g/AbCdEf', wrap!)).toBe('/g/AbCdEf' + search)
      expect(postcardLink('AbCdEf', search + '&other=private')).toBe(
        '/mine?gift=print&wrap=' + design + cover + '#AbCdEf',
      )
    }
  },
)
