import { existsSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { renderAsync } from '@resvg/resvg-js'
import type { Plugin } from 'vite'
import { wrapDesigns, type GiftWrap } from '../../../shared/giftWrap'
import { giftPreviewPath } from '../../../shared/linkPreview'
import Parcel from '../src/components/gift/Parcel'
import { compressPng } from './compressPng'

// Loading the entire system font library for each tag can take longer than drawing the parcel.
const fontFiles = [
  '/System/Library/Fonts/Supplemental/Georgia Italic.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',
].filter(existsSync)
const font = { fontFiles, loadSystemFonts: !fontFiles.length, serifFamily: 'DejaVu Serif' }

// The title carries the recipient's name. Every garden with these materials shares one public PNG.
async function render(wrap: Omit<GiftWrap, 'cover'>) {
  const parcel = renderToStaticMarkup(createElement(Parcel, { name: 'you', ...wrap }))
  const card = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="paper" x2="1" y2="1">
      <stop stop-color="#f9edda"/><stop offset="1" stop-color="#d8c1a0"/>
    </linearGradient></defs>
    <rect width="1200" height="630" fill="url(#paper)"/>
    <g transform="rotate(-6 600 315) translate(227 45)">
      <svg width="746" height="540" overflow="visible">${parcel}</svg>
    </g>
  </svg>`
  return (await renderAsync(card, { font })).asPng()
}

export function giftPreviews(): Plugin {
  const previews = new Map<string, () => Promise<Buffer>>()
  function add(wrap: Omit<GiftWrap, 'cover'>) {
    previews.set(giftPreviewPath(wrap), () => render(wrap))
  }
  for (let paper = 0; paper < 3; paper++)
    for (let ribbon = 0; ribbon < 3; ribbon++)
      for (let seal = 0; seal < 3; seal++) add({ paper, ribbon, seal })
  for (const design of wrapDesigns) add({ design, paper: 0, ribbon: 0, seal: 0 })
  return {
    name: 'gift-previews',
    async generateBundle() {
      await Promise.all(
        Array.from(previews, async ([path, png]) => {
          this.emitFile({ type: 'asset', fileName: path.slice(1), source: compressPng(await png()) })
        }),
      )
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const png = previews.get(req.url?.split('?')[0] ?? '')
        if (!png) return next()
        void png().then((image) => {
          res.setHeader('Content-Type', 'image/png')
          res.end(image)
        }, next)
      })
    },
  }
}
