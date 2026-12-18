// Generate browser, iOS and install icons from the same source. Keep the full-bleed
// versions for surfaces that apply their own corner masks.
import { compressPng } from './compressPng.ts'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { Resvg } from '@resvg/resvg-js'

const ROOT = resolve(import.meta.dirname, '..')
const SRC = resolve(ROOT, 'public/favicon.svg')

if (!existsSync(SRC)) {
  console.error(`No source SVG at ${SRC}`)
  process.exit(1)
}

const svg = readFileSync(SRC, 'utf8')

const fullBleed = svg.replace('rx="120"', 'rx="0"')
const TARGETS = [
  ['icon-32.png', 32, svg],
  ['apple-touch-icon.png', 180, fullBleed],
  ['icon-192.png', 192, svg],
  ['icon-512.png', 512, fullBleed],
]

for (const [name, size, source] of TARGETS) {
  const png = compressPng(new Resvg(source, { fitTo: { mode: 'width', value: size } }).render().asPng())
  writeFileSync(resolve(ROOT, 'public', name), png)
  console.log(`wrote ${name} (${size}×${size}, ${png.length.toLocaleString()} bytes)`)
}
