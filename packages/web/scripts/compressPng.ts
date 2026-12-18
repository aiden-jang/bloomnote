import { crc32, deflateSync, inflateSync } from 'node:zlib'

// Resvg emits IHDR, one IDAT and IEND. Recompress only the filtered scanlines,
// leaving the header and pixels intact. Pass other PNG layouts through unchanged.
export function compressPng(png: Buffer): Buffer {
  const start = 8 + 25 + 4 // Signature, IHDR chunk and IDAT length
  if (png.toString('ascii', start, start + 4) !== 'IDAT') return png
  const end = start + 4 + png.readUInt32BE(start - 4)
  if (end + 16 !== png.length || png.toString('ascii', end + 8, end + 12) !== 'IEND') return png

  const data = deflateSync(inflateSync(png.subarray(start + 4, end)), { level: 9 })
  if (data.length >= end - start - 4) return png
  const output = Buffer.concat([png.subarray(0, start + 4), data, png.subarray(end)])
  output.writeUInt32BE(data.length, start - 4)
  const checksum = start + 4 + data.length
  output.writeUInt32BE(crc32(output.subarray(start, checksum)), checksum)
  return output
}
