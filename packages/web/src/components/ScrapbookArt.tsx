import { memo, useId } from 'react'
import { cardBloom } from '../lib/cardBloom'
import ClayHead from './ClayHead'

export function Notebook() {
  const id = useId()
  return (
    <svg viewBox="0 0 128 122" width="116" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2=".85" y2="1">
          <stop stopColor="#71977e" />
          <stop offset="1" stopColor="#31624c" />
        </linearGradient>
      </defs>
      <ellipse cx="62" cy="104" rx="46" ry="6" fill="#4c5627" opacity=".09" />
      <g transform="rotate(-11 62 60)">
        <rect x="22" y="14" width="78" height="94" rx="9" fill="#294e3e" />
        <rect x="25" y="20" width="72" height="85" rx="6" fill="#f4dfb7" />
        <path d="M28 99H96M28 102H96" stroke="#fffbed" />
        <path d="M74 96v20l6-5 6 5V96" fill="#db8290" />
        <rect x="22" y="9" width="78" height="89" rx="8" fill={'url(#' + id + ')'} />
        <path d="M32 10V97" stroke="#183e33" opacity=".45" strokeWidth="2" />
        <path d="M34 10V97" stroke="#fff7db" opacity=".4" />
        <rect
          x="39"
          y="16"
          width="54"
          height="75"
          rx="4"
          fill="none"
          stroke="#ffe2a5"
          strokeDasharray="2 2"
        />
        <path
          d="M66 76Q69 64 64 45M66 66Q49 65 48 53Q61 53 66 66M67 71Q69 57 83 56Q82 67 67 71"
          stroke="#eed68b"
          fill="#bdd193"
          strokeWidth="2"
        />
        <g transform="translate(64 41) scale(.54)">
          <ClayHead flower={cardBloom('#ffa5ab', 'album', 0)} />
        </g>
        <path
          d="M102 58Q106 38 119 31M103 51Q124 51 124 38Q109 38 103 51M107 40Q99 26 108 19Q116 30 107 40"
          stroke="#64885a"
          fill="#86a965"
          strokeWidth="2"
        />
        <g transform="translate(102 68) rotate(18)">
          <rect width="12" height="24" rx="4" fill="#f5c28c" />
          <path d="M0 4h11" stroke="#ffe1b0" strokeWidth="2" />
        </g>
      </g>
      <g transform="translate(28 90) rotate(-14) scale(.46)">
        <ClayHead flower={cardBloom('#ffdd8b', 'album', 2)} />
      </g>
    </svg>
  )
}

const layouts = [
  [[110, 51, 1.12, -11]],
  [
    [81, 53, 0.94, -18],
    [137, 44, 0.88, 14],
  ],
  [
    [106, 36, 0.88, 2],
    [62, 66, 0.78, -20],
    [155, 63, 0.84, 23],
  ],
  [
    [83, 40, 0.87, -12],
    [138, 41, 0.78, 16],
    [47, 75, 0.68, -25],
    [168, 78, 0.73, 25],
  ],
  [
    [108, 35, 0.85, -6],
    [60, 53, 0.78, -18],
    [156, 47, 0.76, 13],
    [33, 88, 0.6, -20],
    [181, 82, 0.65, 29],
  ],
] as const

export const Bouquet = memo(function Bouquet({
  id,
  swatches,
  sealed,
  received,
}: {
  id: string
  swatches: string[]
  sealed: boolean
  received: boolean
}) {
  const uid = useId()
  const colors = swatches.length ? swatches.slice(0, layouts.length) : ['#cbd6c2']
  const stems = layouts[colors.length - 1]!
  const ribbon = received ? '#9382bd' : '#d57b83'
  const light = received ? '#c7b8e9' : '#f7b1aa'
  return (
    <svg viewBox="0 0 220 165" aria-hidden="true">
      <defs>
        <linearGradient id={uid} x2=".45" y2="1">
          <stop stopColor="#a6bf76" />
          <stop offset=".6" stopColor="#78a265" />
          <stop offset="1" stopColor="#507d54" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="155" rx="34" ry="4" fill="#846943" opacity=".09" />
      <g fill="none" strokeLinecap="round">
        {stems.map(([x, y], i) => (
          <path
            key={i}
            d={`M${x} ${y} Q${(x + 110) / 2} 99 110 125 L${110 + (110 - x) * 0.26} ${154 - (i % 3) * 4}`}
            stroke={i % 2 ? '#638953' : '#4e7949'}
            strokeWidth="4"
          />
        ))}
        <path d="M111 127Q82 67 47 66M110 125Q150 65 176 67" stroke="#6f9258" strokeWidth="2" />
      </g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(110 125) scale(${side} 1)`}>
          {[
            [1, 0, 22, 1],
            [9, -16, 58, 1.08],
            [34, -32, 84, 0.9],
            [48, -54, 13, 0.8],
            [56, -56, 53, 0.64],
            [7, -46, 14, 1.1],
          ].map(([x, y, r, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
              <path d="M0 0Q-20-21 2-43Q21-20 0 0" fill={'url(#' + uid + ')'} />
              <path d="M0-2Q-3-16 1-34" stroke="#dce5a7" strokeWidth="1.6" fill="none" opacity=".58" />
            </g>
          ))}
        </g>
      ))}
      {stems.map(([x, y, scale, rotate], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
          <ClayHead flower={cardBloom(colors[i]!, id, i)} />
        </g>
      ))}
      {sealed ? (
        <g transform="translate(110 120) rotate(-8)">
          <rect x="-40" y="-22" width="80" height="52" rx="5" fill="#966255" opacity=".25" />
          <rect x="-40" y="-26" width="80" height="52" rx="5" fill="#f7bcb5" />
          <path d="M-39 24L0-6 39 24" fill="#ffd6cb" />
          <path d="M-40-21Q-40-26-34-26H35Q40-26 40-21L4 6Q0 9-4 6Z" fill="#ffe9da" stroke="#dc9689" />
          <circle cy="3" r="10" fill="#c86363" />
          <path d="M0 8C-14-2-3-6 0 0C3-6 14-2 0 8" fill="#ffe3bd" />
        </g>
      ) : (
        <g transform="translate(110 124) rotate(-9)">
          <path
            d="M0 0Q-31-28-32-11Q-34 4-6 2Q-15 13-30 18L-19 20L-15 27Q-2 16 0 2Q7 19 20 24L21 15L32 12Q16 10 5 2Q36 4 29-14Q23-25 0 0"
            fill={ribbon}
          />
          <path d="M-3 0Q-32-19-27-8Q-26-3-3 0M3 0Q22-19 24-10Q24-5 3 0" fill="#824446" opacity=".48" />
          <path
            d="M-4-5Q-25-23-30-13M4-5Q21-23 27-15"
            fill="none"
            stroke={light}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <rect x="-6" y="-6" width="12" height="13" rx="4" fill={light} />
        </g>
      )}
    </svg>
  )
})
