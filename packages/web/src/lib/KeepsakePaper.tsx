import type { ReactNode } from 'react'
import { drawableFlower, type FlowerSpec } from '../garden'
import FlowerSVG, { flowerExportHeight } from '../components/FlowerSVG'
import ClayBee from '../components/ClayBee'
import { graphemes } from './graphemes'
import { W, H, OG_W, OG_H } from './imageCardPrimitives'

const ink = '#234937',
  rose = '#a4596e'
const serif = "Georgia, 'Times New Roman', serif"

// The SVG is also rendered offscreen where there's no canvas to measure fallback fonts.
export function fitCaption(text: string, size: number, width: number) {
  const units = graphemes(text).reduce((sum, letter) => {
    if (/^[ .,'il!]/.test(letter)) return sum + 0.35
    if (/^[a-z0-9-]/.test(letter) && !/[mw]/.test(letter)) return sum + 0.56
    if (/^[A-Z]/.test(letter) && !/[MW]/.test(letter)) return sum + 0.78
    return sum + 1.08
  }, 0)
  return Math.min(size, Math.floor(width / Math.max(1, units)))
}

export function Words({
  x = W / 2,
  y,
  size,
  italic = false,
  fill = ink,
  align = 'middle',
  tracking = -1,
  sans = false,
  children,
}: {
  x?: number
  y: number
  size: number
  italic?: boolean
  fill?: string
  align?: 'middle' | 'start'
  tracking?: number
  sans?: boolean
  children: ReactNode
}) {
  return (
    <text
      x={x}
      y={y}
      fontFamily={sans ? "'Avenir Next', system-ui, sans-serif" : serif}
      fontStyle={italic ? 'italic' : 'normal'}
      textAnchor={align}
      fontSize={size}
      fill={fill}
      letterSpacing={tracking}
    >
      {children}
    </text>
  )
}
function Star({ x = 0, y = 0, r = 11 }: { x?: number; y?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={rose} strokeWidth={r * 0.12} strokeLinecap="round">
      {[0, 45, 90, 135].map((i) => (
        <path key={i} d={`M0,${-r}V${r}`} transform={`rotate(${i})`} />
      ))}
    </g>
  )
}
export function Brand({ x = W / 2, y, m = 1 }: { x?: number; y: number; m?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${m})`}>
      <Words x={-13} y={0} size={41} tracking={-2}>
        bloomnote
      </Words>
      <Star x={92} y={-11} r={12} />
    </g>
  )
}
export function Paper({
  children,
  wide = false,
  pressed = false,
}: {
  children: ReactNode
  wide?: boolean
  pressed?: boolean
}) {
  const w = wide ? OG_W : W,
    h = wide ? OG_H : H
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ivory" x1="0" x2=".06" y1="0" y2="1">
          <stop stopColor="#fffdf8" />
          <stop offset=".52" stopColor="#fcf9ef" />
          <stop offset="1" stopColor={pressed ? '#f1ecdc' : '#e1ebda'} />
        </linearGradient>
        <radialGradient id="ground">
          <stop stopColor="#9cad74" stopOpacity=".47" />
          <stop offset="1" stopColor="#c5d5a8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="contact">
          <stop stopColor="#475f38" stopOpacity=".35" />
          <stop offset="1" stopColor="#6d8059" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow">
          <stop stopColor="#ffd9b0" stopOpacity=".52" />
          <stop offset="1" stopColor="#ffe8c8" stopOpacity="0" />
        </radialGradient>
        <pattern id="speck" width="67" height="137" patternUnits="userSpaceOnUse">
          {Array.from({ length: wide ? 16 : 96 }, (_, i) => (
            <circle
              key={i}
              cx={(Math.sin(i * 37.1) + 1) * 33}
              cy={(i * 41.53) % 137}
              r={i % 5 === 0 ? 1 : 0.65}
              fill="#745e39"
              opacity={i % 3 === 0 ? 0.047 : 0.076}
            />
          ))}
        </pattern>
      </defs>
      <rect width={w} height={h} fill="url(#ivory)" />
      <ellipse
        cx={wide ? 910 : 636}
        cy={wide ? 330 : 565}
        rx={wide ? 440 : 515}
        ry={wide ? 340 : 428}
        fill="url(#glow)"
      />
      <rect width={w} height={h} fill="url(#speck)" />
      <rect
        x={wide ? 25 : 34}
        y={wide ? 25 : 34}
        width={w - (wide ? 50 : 68)}
        height={h - (wide ? 50 : 68)}
        rx="3"
        fill="none"
        stroke="#819373"
        strokeWidth="1.4"
        opacity=".56"
      />
      {children}
    </svg>
  )
}
export function Plant({
  flower,
  x,
  y,
  scale,
  index = 0,
  lean = 0,
}: {
  flower: FlowerSpec
  x: number
  y: number
  scale: number
  index?: number
  lean?: number
}) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${lean}) scale(${scale}) translate(-40 ${-flowerExportHeight(flower)})`}
    >
      <FlowerSVG flower={flower} index={index} bloomed staticRender />
    </g>
  )
}

type Setting = 'single' | 'link' | 'pair'
const bands = {
  single: { width: 808, base: 875, height: 452, scale: 2.21 },
  link: { width: 576, base: 516, height: 382, scale: 1.87 },
  pair: { width: 384, base: 813, height: 298, scale: 1.71 },
}

export function Grove({ flowers, x, setting }: { flowers: FlowerSpec[]; x: number; setting: Setting }) {
  const { width, base, height, scale } = bands[setting]
  const group = flowers.slice(0, 7).map(drawableFlower)
  const count = group.length
  if (!count) return null
  const step = width / Math.max(setting === 'pair' ? 3 : 4, count)
  const tallest = Math.max(...group.map(flowerExportHeight))
  const size = Math.min(scale, step / 63, height / tallest)
  return (
    <g>
      <ellipse cx={x} cy={base - 16} rx={step * count * 0.71} ry={step * 0.8} fill="url(#ground)" />
      {group.map((flower, index) => {
        const offset = index - (count - 1) / 2
        const cx = x + offset * step
        const variation = [1.01, 1.06, 1, 0.94][index % 4]!
        return (
          <g key={index}>
            <ellipse cx={cx} cy={base + 3} rx={step * 0.61} ry={size * 7.2} fill="url(#contact)" />
            <Plant
              flower={flower}
              index={index}
              x={cx}
              y={base + (index % 2 ? 4 : -1)}
              lean={offset * Math.min(2.65, 10 / count)}
              scale={size * variation}
            />
          </g>
        )
      })}
    </g>
  )
}
export function Bee({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${-s} ${s})`}>
      <svg x="-40" y="-40" width="80" height="74" viewBox="0 0 80 74">
        <ClayBee />
      </svg>
    </g>
  )
}
export function Sprig({ y }: { y: number }) {
  return (
    <g
      transform={`translate(540 ${y}) scale(.74)`}
      fill="none"
      stroke="#718361"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M-95 0H-28M28 0H95" />
      <Star r={13} />
    </g>
  )
}
