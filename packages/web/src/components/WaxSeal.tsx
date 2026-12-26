import { useId } from 'react'
import ClayHead from './ClayHead'
import { FlowerHead } from './FlowerSVG'
import type { FlowerSpec } from '../garden'

const cosmos: FlowerSpec = {
  artVersion: 3,
  name: 'Cosmos',
  meaning: '',
  petalColors: ['#e4a296', '#f7c4a9', '#eab8a2'],
  centerColor: '#d9a244',
  stemColor: '#587353',
  petalShape: 'round',
  petalCount: 8,
  stemHeight: 90,
}

export function Sprig({ x, y, angle = 0, s = 1 }: { x: number; y: number; angle?: number; s?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}
      stroke="currentColor"
      strokeWidth="1.25"
      fill="none"
      strokeLinecap="round"
    >
      <path d="M0 0Q-11-40 8-75m-12 47q-14-1-21-21 14 4 21 21Zm2-20Q-19-58-14-70q10 7 12 22ZM-4-20Q6-36 17-39q-6 16-21 19Zm1-19Q14-54 17-60Q4-57-3-39Z" />
      <g transform="translate(8 -76) rotate(21)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cy="-6" rx="2.4" ry="5" transform={`rotate(${a})`} />
        ))}
      </g>
    </g>
  )
}

export function Star({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${r / 10})`}
      d="M0-11Q1.4-1.2 8 0Q1.4 1.2 0 11Q-1.4 1.2-8 0Q-1.4-1.2 0-11Z"
      fill="currentColor"
    />
  )
}

export function WaxSeal({ red = false, flower }: { red?: boolean; flower?: FlowerSpec | undefined }) {
  const id = 'wax' + useId().replace(/:/g, '')
  const colors = red
    ? ['#fb9072', '#c14b37', '#81251f', '#661813']
    : ['#71948a', '#38685b', '#154238', '#14382f']
  const rim =
    'M-40-4Q-41-24-28-29C-20-32-16-41-4-40S11-43 20-36C31-28 40-24 39-13S45-3 41 10C39 19 30 22 28 30S16 39 8 38Q-6 44-18 37C-25 33-37 32-37 22S-44 12-40-4Z'
  return (
    <g>
      <defs>
        <radialGradient id={id} cx=".28" cy=".16" r=".9">
          <stop stopColor={colors[0]} />
          <stop offset=".48" stopColor={colors[1]} />
          <stop offset="1" stopColor={colors[2]} />
        </radialGradient>
      </defs>
      <path d={rim} transform="translate(-.4 2.4)" fill={colors[3]} />
      <path d={rim} fill={`url(#${id})`} />
      <path
        d="M-36-12Q-35-23-28-24M-16-33Q-10-38-2-36M26-26Q32-23 33-19M-33 22Q-31 26-26 27"
        stroke="#fff"
        opacity=".55"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <circle r="31" cy="1.6" fill="none" stroke="#fff9cd" strokeWidth="2.5" opacity=".42" />
      <circle r="31" fill={`url(#${id})`} stroke={colors[2]} strokeWidth="2.4" />
      {red ? (
        <g color="#ffdbac">
          <Sprig x={-7} y={19} s={0.5} angle={18} />
          <Star x={11} y={6} r={5} />
          <Star x={-13} y={-10} r={3} />
        </g>
      ) : flower ? (
        <g transform="rotate(-12) translate(-31 -31)" data-flower-seal="">
          <FlowerHead flower={flower} size={62} />
        </g>
      ) : (
        <g transform="scale(.68) rotate(-14)">
          <ClayHead flower={cosmos} />
        </g>
      )}
    </g>
  )
}
