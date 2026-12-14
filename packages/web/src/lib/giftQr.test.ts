import QRCode from 'qrcode'
import { describe, expect, it } from 'vitest'
import { giftQr } from './giftQr'

describe('giftQr', () => {
  it.each([
    'https://bloomnote.aidenjang.com/g/AbCdEF?wrap=0120',
    'http://localhost:5173/g/AbCdEFghJkmN?wrap=2011',
  ])('preserves every module of the wrapped garden link %s', (url) => {
    const { size, cells } = giftQr(url)!
    const expected = QRCode.create(url, { errorCorrectionLevel: 'H' }).modules
    expect(size).toBe(expected.size)
    const pixels = new Uint8Array(size * size)
    for (const [, x, y, width] of cells.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)) {
      const start = Number(y) * size + Number(x)
      pixels.fill(1, start, start + Number(width))
    }
    expect(pixels).toEqual(expected.data)
  })

  it('omits a code when the link is unusable or too large to encode', () => {
    expect(giftQr('')).toBeNull()
    expect(giftQr('/g/AbCdEF')).toBeNull()
    expect(giftQr('data:text/plain,hello')).toBeNull()
    expect(giftQr('https://example.org/' + 'a'.repeat(4096))).toBeNull()
  })
})
