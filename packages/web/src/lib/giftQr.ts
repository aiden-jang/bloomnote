import QRCode from 'qrcode'

export function giftQr(url: string): { size: number; cells: string } | null {
  try {
    const { protocol } = new URL(url)
    if (protocol !== 'https:' && protocol !== 'http:') return null
    const { modules } = QRCode.create(url, { errorCorrectionLevel: 'H' })
    const { size } = modules
    let cells = ''
    // Merge adjacent dark modules into one path segment so scaling doesn't leave hairline gaps.
    for (let y = 0; y < size; y++) {
      let start = 0
      for (let x = 0; x <= size; x++) {
        if (x < size && modules.get(y, x)) continue
        const width = x - start
        if (width) cells += `M${start} ${y}h${width}v1h-${width}z`
        start = x + 1
      }
    }
    return { size, cells }
  } catch {
    return null
  }
}
