import { useId } from 'react'
import ClayHead from './ClayHead'
import { chapterFlowers, printedFlowers } from './almanacFlowers'
import type { recapData } from '../lib/almanac'
export const skies = [
  {
    name: 'Twilight',
    sky: ['#122548', '#454c87', '#bd83ac', '#f8c39a'],
    hills: ['#936893', '#614975', '#34426a', '#172f48', '#102d37'],
    ink: '#fff3d1',
    gold: '#ffdb8a',
    leaf: ['#57998e', '#78998c', '#91b993'],
  },
  {
    name: 'Dawn',
    sky: ['#234e61', '#386b69', '#f3cf8d', '#ffe5ba'],
    hills: ['#97a488', '#567f72', '#3b675f', '#295652', '#133e40'],
    ink: '#fff9df',
    gold: '#fae2a0',
    leaf: ['#92bf93', '#87b490', '#c6c784'],
  },
  {
    name: 'Sunset',
    sky: ['#663757', '#923e5c', '#f59969', '#fee7b6'],
    hills: ['#cd7880', '#aa5860', '#7b485d', '#563a50', '#33283d'],
    ink: '#fff3d7',
    gold: '#ffda9e',
    leaf: ['#ba8775', '#8e9f83', '#91ae95'],
  },
] as const
const star = 'M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9'
function Branch({ x, y, a, c, scale = 1 }: { x: number; y: number; a: number; c: string; scale?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + scale + ')'} fill={c}>
      <path d="M0 0Q-30 -54 0 -142" fill="none" stroke={c} strokeWidth="2.7" />
      {[0, 1, 2, 3, 4].map((j) => (
        <g
          key={j}
          transform={
            'translate(' +
            [-10, -14, -14, -9, -3][j] +
            ' ' +
            (-18 - j * 25) +
            ') scale(' +
            (j % 2 ? 1 : -1) +
            ' 1) rotate(-7)'
          }
        >
          <path d="M0 0Q2 -32 40 -38Q35 -7 0 0" />
          <path d="M0 0Q13 -19 31 -30" stroke="#fff7d8" opacity=".46" fill="none" strokeWidth="1.5" />
        </g>
      ))}
    </g>
  )
}
export interface PrintProps {
  data: ReturnType<typeof recapData>
  theme: number
  show: boolean
}
export default function AlmanacPrint({ theme, show, data }: PrintProps) {
  const id = 'print' + useId().replace(/[^a-z0-9]/gi, '')
  const counts = [
    [data.gardens, 'garden'],
    [data.waterings, 'watering'],
    [data.feelings, 'feeling'],
  ] as const
  const flowers = chapterFlowers(data.month)
  const heading = 'Illustrated garden recap for ' + data.month + ' ' + data.year
  const alt = show
    ? heading + ', ' + counts.map(([n, label]) => n + ' ' + label + (n === 1 ? '' : 's')).join(', ')
    : heading

  const { sky, hills, ink, gold, leaf } = skies[theme]!
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 480 600"
      width="960"
      height="1200"
      aria-label={alt}
      role="img"
    >
      <defs>
        <linearGradient id={id + 'aSky'} x2="0" y2="1">
          {sky.map((v, i) => (
            <stop key={v} stopColor={v} offset={[0, 0.382, 0.536, 0.66][i]} />
          ))}
        </linearGradient>
        <radialGradient id={id + 'aLight'}>
          <stop stopColor="#fcf9d2" stopOpacity=".92" />
          <stop stopColor="#ffd5a9" stopOpacity=".45" offset=".44" />
          <stop stopColor="#efad91" stopOpacity="0" offset="1" />
        </radialGradient>
        <linearGradient id={id + 'aLake'} x2="0" y2="1">
          <stop stopColor={sky[3]} />
          <stop offset=".72" stopColor={hills[1]} />
          <stop offset="1" stopColor={hills[2]} />
        </linearGradient>
      </defs>
      <rect width="480" height="600" fill={'url(#' + id + 'aSky)'} />
      {Array.from({ length: 76 }, (_, i) => (
        <circle
          key={i}
          cx={((i * 47 + 5 * i * i) % 454) + 13}
          cy={((i ** 3 * 17 + 5 * i) % 285) + 15}
          r={(i % 3) * 0.38 + 0.47}
          fill={ink}
          opacity={0.2 + (i % 7) * 0.08}
        />
      ))}
      <g stroke={gold} fill="none">
        <path opacity=".47" d="M17 288Q240 -177 463 288M17 316Q240 -188 463 316" strokeWidth=".85" />
        <path d="M99 170H381" strokeWidth="1.1" opacity=".54" />
      </g>
      <g fill={gold}>
        {(
          [
            [240, 64, 1],
            [51, 238, 0.8],
            [429, 238, 0.8],
            [81, 91, 0.74],
            [394, 84, 0.55],
            [163, 44, 0.44],
            [325, 44, 0.38],
            [43, 143, 0.48],
            [437, 143, 0.48],
            [240, 170, 0.72],
          ] as const
        ).map(([x, y, s], i) => (
          <path key={i} d={star} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'} />
        ))}
      </g>
      <g textAnchor="middle" fill={ink}>
        <text
          x="240"
          y="96"
          fontFamily="Helvetica Neue, sans-serif"
          fontSize="13"
          letterSpacing="4.3"
          fontWeight="500"
        >
          MY GARDENS · {data.year}
        </text>
        <text x="240" y="146" fontFamily="Georgia, serif" fontSize="54" letterSpacing="-2.4">
          {data.month}
        </text>
        {show &&
          counts.map(([count, name], i) => (
            <g key={name} transform={'translate(' + (136 + i * 104) + ' 213)'}>
              <text fontFamily="Georgia, serif" fontSize={Math.min(32, 155 / String(count).length)}>
                {count}
              </text>
              <text fontFamily="Helvetica Neue, sans-serif" fontSize="15" y="22">
                {name}
                {count === 1 ? null : 's'}
              </text>
            </g>
          ))}
      </g>
      {!show && (
        <g transform="translate(240 218)">
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`} fill={gold}>
              <path d="M15 0Q49 12 97-15" stroke={gold} fill="none" strokeWidth="1.8" />
              <path d="M32 4Q50 5 58 18Q42 20 32 4M49 3Q50-12 65-16Q63-4 49 3M62-1Q81-1 86 8Q72 12 62-1M74-5Q77-21 91-24Q86-9 74-5" />
              <path d={star} transform="translate(108 -17) scale(.7)" />
            </g>
          ))}
          <g transform="scale(.79)">
            <ClayHead flower={flowers[0]} />
          </g>
        </g>
      )}
      <circle cx="240" cy="337" r="130" fill={'url(#' + id + 'aLight)'} />
      {theme === 0 ? (
        <path
          transform="translate(243 307) rotate(-22)"
          fill="#fff5c8"
          d="M10 -30A31 31 0 1 0 27 16A28 28 0 0 1 10 -30Z"
        />
      ) : (
        <circle cx="240" cy="322" r="39" fill="#fff6ca" />
      )}
      <path d="M0 304L69 329L135 306L252 358L334 323L382 332L480 292V515H0Z" fill={hills[0]} />
      <path d="M0 296Q44 291 100 334T264 378Q340 338 416 348L480 333V483H0Z" fill={hills[1]} />
      <path d="M0 315Q130 341 197 385Q335 393 480 308V434H0Z" fill={hills[2]} />
      <path d="M0 387H480V503H0Z" fill={'url(#' + id + 'aLake)'} />
      <g stroke={gold} strokeWidth="1.6" opacity=".75">
        {Array.from({ length: 28 }, (_, i) => (
          <path
            key={i}
            d={'M' + (226 + Math.sin(i * 32) * 32) + ' ' + (387 + i * 2) + 'h' + (15 + ((i * 11) % 40))}
          />
        ))}
      </g>
      <path d="M0 332Q95 333 189 406L0 421M480 315Q421 345 319 398L480 418Z" fill={hills[3]} />
      <path d="M0 390Q240 527 480 390V600H0Z" fill={hills[4]} />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(480 0) scale(-1 1)' : ''}>
          {(
            [
              [34, 461, 8, 1.29],
              [59, 496, 31, 1.12],
              [142, 525, 23, 0.76],
              [156, 571, 47, 0.62],
              [95, 546, -32, 0.88],
            ] as const
          ).map(([x, y, a, s], j) => (
            <Branch key={j} x={x} y={y} a={a} scale={s} c={leaf[j % 3]!} />
          ))}
        </g>
      ))}

      <g>
        {(
          [
            [30, 358, 0.82, 0],
            [95, 394, 1.3, 1],
            [15, 467, 1.53, 2],
            [146, 464, 0.98, 3],
            [65, 507, 0.89, 4],
            [170, 528, 0.57, 5],
            [433, 363, 1.24, 6],
            [366, 415, 0.92, 7],
            [450, 461, 1.46, 5],
            [352, 493, 0.89, 6],
            [410, 524, 0.66, 3],
            [267, 505, 0.46, 6],
            [211, 487, 0.7, 8],
          ] as const
        ).map(([x, y, s, k], i) => (
          <g
            key={i}
            transform={
              'translate(' + x + ' ' + y + ') scale(' + s + ') rotate(' + (((i * 75) % 61) - 30) + ')'
            }
          >
            <ClayHead flower={i % 2 === 0 ? flowers[i % flowers.length]! : printedFlowers[k]!} />
          </g>
        ))}
      </g>
      <rect
        x="13"
        y="13"
        width="454"
        height="574"
        rx="10"
        fill="none"
        stroke={gold}
        strokeWidth="1.2"
        opacity=".7"
      />
      <text
        textAnchor="middle"
        x="240"
        y="562"
        fontSize="23"
        fontFamily="Georgia,serif"
        fontStyle="italic"
        letterSpacing="-.7"
        fill={ink}
      >
        bloomnote
      </text>
    </svg>
  )
}
