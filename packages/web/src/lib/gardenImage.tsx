// Turning those pictures into a PNG somebody can keep: rasterize, prewarm, save, upload.
import type { ReactElement } from 'react'
import { MAX_OG_BYTES } from '../../../../shared/linkPreview'
import { encodePng } from './previewPng'
import { keepsakeFilename } from './keepsakeFilename'
import type { FlowerSpec } from '../garden'
import type { GardenDuetImageOpts, GardenImageOpts, GardenImageSaveResult } from './imageCards'

export type { GardenDuetImageOpts, GardenImageOpts, GardenImageSaveResult }

export async function rasterize(
  content: ReactElement,
  w: number,
  h: number,
  dpr = 2,
  limit = Infinity,
): Promise<Blob> {
  const { renderToStaticMarkup } = await import('react-dom/server')
  const svg = renderToStaticMarkup(content)
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    img.src = svgUrl
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = w * dpr
    canvas.height = h * dpr
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas unavailable')
    ctx.scale(dpr, dpr)
    ctx.drawImage(img, 0, 0, w, h)
    return await encodePng(ctx, limit)
  } finally {
    URL.revokeObjectURL(svgUrl)
  }
}

async function renderGardenPng(opts: GardenImageOpts): Promise<Blob> {
  const { ShareImage, W, H } = await import('./imageCards')
  return rasterize(<ShareImage {...opts} />, W, H)
}

export function downloadBlob(blob: Blob, filename: string): void {
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.download = filename
  a.href = href
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 1000)
}

/* Render before it is asked for. `navigator.share` needs a live user gesture, and a 2160px
   garden takes long enough to rasterize that the gesture expires. */
let warmed: { key: string; png: Promise<Blob> } | null = null

export function warmKey(opts: GardenImageOpts): string {
  return JSON.stringify([opts.from, opts.to, opts.occasion, opts.flowers])
}

export function prewarmGardenImage(opts: GardenImageOpts): void {
  const key = warmKey(opts)
  if (warmed?.key === key) return
  // Swallowed here and re-thrown at save time, where there is a person to tell.
  warmed = { key, png: renderGardenPng(opts) }
  void warmed.png.catch(() => undefined)
}

async function gardenPng(opts: GardenImageOpts): Promise<Blob> {
  const key = warmKey(opts)
  if (warmed?.key === key) {
    try {
      return await warmed.png
    } catch {
      warmed = null // a failed warm should not poison every later attempt
    }
  }
  return renderGardenPng(opts)
}

export async function saveGardenImage(opts: GardenImageOpts): Promise<GardenImageSaveResult> {
  const blob = await gardenPng(opts)
  const filename = keepsakeFilename(opts.to || 'garden', 'png')
  const file = new File([blob], filename, { type: 'image/png' })

  const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean }
  if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({
        files: [file],
        title: 'bloomnote',
        text: opts.to ? `A garden for ${opts.to}` : 'A garden',
      })
      return 'shared'
    } catch (err) {
      // The user dismissed the sheet. Done, don't also download.
      if (err instanceof Error && err.name === 'AbortError') return 'dismissed'
      // Anything else, lost user activation included, falls through to a plain download.
    }
  }
  downloadBlob(blob, filename)
  return 'downloaded'
}

export async function saveGardenDuetImage(opts: GardenDuetImageOpts): Promise<GardenImageSaveResult> {
  const { GardenDuetImage, W, H } = await import('./imageCards')
  const blob = await rasterize(<GardenDuetImage {...opts} />, W, H)
  const participant = opts.current.to || opts.current.from || 'garden-duet'
  const filename = keepsakeFilename(`duet-${participant}`, 'png')
  const file = new File([blob], filename, { type: 'image/png' })
  const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean }

  if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: 'a bloomnote duet', text: 'Two gardens, one little story' })
      return 'shared'
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'dismissed'
    }
  }
  downloadBlob(blob, filename)
  return 'downloaded'
}

export async function saveFlowerImage(flower: FlowerSpec, meaning: string): Promise<GardenImageSaveResult> {
  const { PressedFlowerImage, W, H } = await import('./imageCards')
  const blob = await rasterize(<PressedFlowerImage flower={flower} meaning={meaning} />, W, H)
  const filename = keepsakeFilename(flower.name || 'flower', 'png')
  const file = new File([blob], filename, { type: 'image/png' })
  const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean }
  if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: flower.name, text: `${flower.name}: ${meaning}` })
      return 'shared'
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'dismissed'
    }
  }
  downloadBlob(blob, filename)
  return 'downloaded'
}

// A second composition at 1200x630, the size the shell's og:image tags already declare. The
// download card is square, which centre-crops in every large-image card slot and loses the
// headline first.
//
// Deliberately separate rather than the square one parameterised: fold them together and every
// future tweak to the download card silently changes what strangers see in a chat preview.
export async function uploadOgImage(id: string, opts: GardenImageOpts): Promise<void> {
  try {
    // 1x for the card. 1200x630 is already the declared size, and a 2x PNG is around a megabyte,
    // over the Worker's cap and slower to unfurl than it is prettier.
    const { OgCard, OG_W, OG_H } = await import('./imageCards')
    const png = await rasterize(<OgCard {...opts} />, OG_W, OG_H, 1, MAX_OG_BYTES)
    await fetch(`/api/garden/${id}/og`, {
      method: 'POST',
      headers: { 'content-type': 'image/png' },
      body: png,
    })
  } catch {
    // Swallowed on purpose. See above.
  }
}
