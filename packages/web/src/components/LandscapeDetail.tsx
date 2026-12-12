import styles from './Landscape.module.css'

// Stable scatter keeps petals, fireflies and stars in place when a garden is reopened.
export function scatter(seed: number) {
  const n = Math.sin(seed * 91.346 + 84.241) * 4737.12
  return n - Math.floor(n)
}

// The terrain stretches to fit its frame. Local details need the inverse horizontal scale.
export function detailScale(ratio: number, size = 1) {
  const height = Math.min(1, ratio ** 0.58) * size
  return `scale(${height / ratio} ${height})`
}

type Dot = { x: number; y: number; color: string; radius: number; alpha: number }

function Dots({ count, sample, ratio = 1 }: { count: number; sample: (i: number) => Dot; ratio?: number }) {
  // Each stroke draws a whole group of dots so the texture costs a handful of SVG nodes.
  const paths = new Map<string, { color: string; width: number; opacity: number; d: string }>()
  for (let i = 0; i < count; i++) {
    const { x, y, color, radius, alpha } = sample(i)
    const width = Math.max(1, Math.round(radius)) * 2
    const opacity = Math.ceil(alpha * 3) / 3
    const key = `${color}-${width}-${opacity}`
    const group = paths.get(key) ?? { color, width, opacity, d: '' }
    group.d += `M${Math.round(x * ratio)} ${Math.round(y)}h.01`
    paths.set(key, group)
  }
  return (
    <g fill="none" strokeLinecap="round" transform={`scale(${1 / ratio} 1)`}>
      {Array.from(paths, ([key, p]) => (
        <path key={key} d={p.d} stroke={p.color} strokeWidth={p.width} opacity={p.opacity} />
      ))}
    </g>
  )
}

export function Grain({ id }: { id: string }) {
  return (
    <pattern id={id} width={111} height={113} patternUnits="userSpaceOnUse">
      <g opacity=".05">
        <Dots
          count={156}
          sample={(i) => ({
            x: scatter(i) * 111,
            y: scatter(5 * i + 3) * 113,
            radius: scatter(9 * i + 1) * 1.6 + 0.6,
            color: i % 2 === 0 ? '#fff' : '#132144',
            alpha: scatter(i + 2),
          })}
        />
      </g>
    </pattern>
  )
}

export function Star() {
  return (
    <path fill="#fff8de" d="M0-1C.07-.13 .1-.1 .75 0C.1.1 .07.13 0 1C-.07.13-.1.1-.75 0C-.1-.1-.07-.13 0-1" />
  )
}

// prettier-ignore
const STARS = [[106,119,8],[390,183,6],[786,54,7],[1158,173,7],[254,62,5],[630,155,10],[1045,228,6],[168,281,6],[994,67,5],[58,55,5],[510,33,6]] as const

export function Stars({ night, ratio }: { night: boolean; ratio: number }) {
  return (
    <>
      <Dots
        ratio={ratio}
        count={night ? 178 : 26}
        sample={(i) => ({
          x: scatter(i + 87) * 1200,
          y: scatter(9 * i + 1) * (night ? 342 : 168),
          radius: (scatter(i + 16) * 1.98 + 0.35) * Math.min(1, Math.sqrt(ratio)),
          color: i % 3 ? '#fffbd6' : '#c2dfff',
          alpha: scatter(i) * 0.76 + 0.18,
        })}
      />
      {STARS.slice(0, night ? STARS.length : 4).map(([x, y, r], j) => (
        <g
          key={x}
          className={styles.shine}
          style={{ animationDelay: `${-0.62 * j}s` }}
          transform={`translate(${x} ${y}) ${detailScale(ratio, r)}`}
        >
          <Star />
        </g>
      ))}
    </>
  )
}

function ridge(seed: number, base: number, height: number, count: number) {
  const y = (i: number) =>
    base +
    height *
      (0.39 * Math.sin((i * 10) / count + seed * 1.6) +
        0.27 * Math.cos((i * 16) / count - seed) +
        0.16 * Math.cos((i * 26) / count + seed * 3) +
        0.09 * (scatter(seed + i) - 0.5) +
        0.18 * Math.sin((Math.PI * i) / count))
  return (
    'M0 820 ' +
    Array.from(
      { length: count + 1 },
      (_, i) => `L${Math.round((i * 1200) / count)} ${Math.round(y(i))}`,
    ).join(' ') +
    ' L1200 820Z'
  )
}

function pines() {
  const count = 136
  const line = (x: number) =>
    469 - 75 * ((x - 600) / 600) ** 2 + 14 * Math.sin(x / 92 + 8) + 6 * Math.cos(x / 40 + 9.6)
  let d = 'M-15 800'
  for (let i = 0; i <= count; i++) {
    const x = Math.floor((i * 1220) / count - 10),
      b = Math.round(line(x)),
      h = Math.floor(39 * (0.25 + scatter(i + 160) * 0.75) * (0.55 + Math.abs(x - 600) / 600))
    d += `L${x - 8} ${b}l5 -${Math.round(0.42 * h)}h-2l5 -${Math.round(0.58 * h)}l5 ${Math.round(0.6 * h)}h-2L${x + 7} ${b}`
  }
  return d + 'L1216 800Z'
}

const distant = ridge(1, 348, 121, 100)
const near = ridge(2, 384, 112, 90)
const trees = pines()

export function Mountains({ colors }: { colors: readonly [string, string, string, string] }) {
  const [far, mid, close, forest] = colors
  return (
    <>
      <path d={distant} fill={far} opacity=".66" />
      <path d={near} fill={mid} opacity=".85" />
      <path
        d="M0 291Q105 299 248 403Q333 414 470 443Q591 458 706 408Q827 358 877 375Q1050 359 1200 278V800H0Z"
        fill={close}
      />
      <path d={trees} fill={forest} />
    </>
  )
}

export function Lights({ ratio }: { ratio: number }) {
  return (
    <Dots
      count={25}
      ratio={ratio}
      sample={(i) => ({
        x: scatter(i * 29 + 13) * 1182,
        y: 463 - scatter(i + 73) * 7,
        color: '#ffd583',
        radius: scatter(i) * 2 + 1,
        alpha: 0.86,
      })}
    />
  )
}

export function Meadow({ colors, ratio }: { colors: readonly string[]; ratio: number }) {
  return (
    <g opacity=".69">
      <Dots
        count={132}
        ratio={ratio}
        sample={(i) => {
          const x = scatter(i * 53) * 1200
          return {
            x,
            y: 602 + scatter(i + 7) * 146 - 87 * ((x - 600) / 600) ** 2,
            radius: 1.4 + scatter(i) * 1.5,
            color: colors[i % colors.length]!,
            alpha: 0.24 + scatter(i * 3) * 0.72,
          }
        }}
      />
    </g>
  )
}
