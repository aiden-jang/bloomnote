import { it, expect, vi } from 'vitest'
import { MAX_OG_BYTES } from '../../../../shared/linkPreview'
import { encodePng } from './previewPng'

function fixture(...sizes: number[]) {
  const original = [50, 110, 171, 255, 51, 110, 172, 255, 198, 40, 35, 255, 199, 41, 35, 255]
  const pixels = new Uint8ClampedArray(original)
  const toBlob = vi.fn((done: (png: Blob | null) => void) => {
    const size = sizes.shift()
    done(size ? new Blob([new Uint8Array(size)], { type: 'image/png' }) : null)
  })
  const getImageData = vi.fn(() => ({ data: pixels, width: 2, height: 2 }))
  const putImageData = vi.fn()
  const ctx = {
    canvas: { width: 2, height: 2, toBlob },
    getImageData,
    putImageData,
  } as unknown as CanvasRenderingContext2D
  return { ctx, toBlob, getImageData, putImageData, pixels }
}
it('leaves a full resolution download and an in-budget preview untouched', async () => {
  const { ctx, toBlob, getImageData } = fixture(5 * MAX_OG_BYTES, MAX_OG_BYTES)
  expect((await encodePng(ctx)).size).toBe(5 * MAX_OG_BYTES)
  expect((await encodePng(ctx, MAX_OG_BYTES)).size).toBe(MAX_OG_BYTES)
  expect(toBlob).toHaveBeenCalledTimes(2)
  expect(getImageData).not.toHaveBeenCalled()
})
it('reduces imperceptible background noise only for oversized previews, keeping sharp edges', async () => {
  const { ctx, toBlob, getImageData, putImageData, pixels } = fixture(MAX_OG_BYTES + 1, 100)
  expect((await encodePng(ctx, MAX_OG_BYTES)).size).toBe(100)
  expect(toBlob).toHaveBeenCalledTimes(2)
  expect(getImageData).toHaveBeenCalledWith(0, 0, 2, 2)
  expect(putImageData).toHaveBeenCalledTimes(1)
  expect(Array.from(pixels)).toEqual([
    50, 110, 171, 255, 50, 110, 171, 255, 198, 40, 35, 255, 198, 40, 35, 255,
  ])
})
it('rejects failed encodes and never submits a PNG above the limit', async () => {
  await expect(encodePng(fixture(0).ctx)).rejects.toThrow(/encode/)
  await expect(encodePng(fixture(...Array(10).fill(200)).ctx, 100)).rejects.toThrow(/limit/)
})
