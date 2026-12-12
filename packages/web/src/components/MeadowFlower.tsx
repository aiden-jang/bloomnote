import { useId, type CSSProperties } from 'react'
import type { FlowerSpec } from '../garden'
import FlowerSVG, { flowerBoxHeight, flowerHeadOffset } from './FlowerSVG'
import { botanicalFamily } from './BotanicalFlower'
import styles from './MeadowFlower.module.css'

interface Props {
  flower: FlowerSpec
  index: number
  lean: number
  wet: boolean
  pour: boolean
  grow: boolean
  delay?: number
}

const droplets = [
  [-15, -10, 3.7],
  [-5, -18, 1.9],
  [14, 7, 2.7],
  [-12, 13, 2],
] as const
const bells = [
  [-26, 3, 3.4],
  [-21, 7, 1.6],
  [20, -6, 2.7],
  [15, 17, 2.1],
] as const

function Dew({ flower, pour }: { flower: FlowerSpec; pour: boolean }) {
  const id = useId().replace(/[^a-z0-9]/gi, '') + 'drop'
  const paint = 'url(#' + id + ')'
  const points = flower.artVersion === 3 && botanicalFamily(flower) === 'bluebell' ? bells : droplets
  const [x, y] = points[0]
  return (
    <>
      <defs>
        <radialGradient id={id} cx=".37" cy=".32" r=".82">
          <stop stopColor="white" />
          <stop offset=".33" stopColor="#cbf7ff" stopOpacity=".86" />
          <stop offset=".72" stopColor="#4a86b2" stopOpacity=".7" />
          <stop offset="1" stopColor="#efffff" />
        </radialGradient>
      </defs>
      <g data-dew="" className={pour ? styles.wet : undefined}>
        {points.map(([cx, cy, r]) => (
          <g key={cx}>
            <circle cx={cx + 0.2} cy={cy + 1} r={r} fill="#462354" opacity=".18" />
            <circle cx={cx} cy={cy} r={r} stroke="#edfdff" strokeWidth=".35" fill={paint} />
            <circle cx={cx - r * 0.27} cy={cy - r * 0.31} r={r * 0.32} fill="white" />
          </g>
        ))}
      </g>
      {pour && (
        <g transform={`translate(${x} ${y})`}>
          <path
            className={styles.rain}
            d="M0-21C2-13 8-8 8-2A8 8 0 0 1 -8-2C-8-8-2-13 0-21Z"
            fill={paint}
            stroke="#fff"
            strokeWidth=".7"
          />
          <circle className={styles.wave} r="17" stroke="#f3fdff" fill="none" strokeWidth="1.5" />
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} transform={`rotate(${-91 + i * 30})`}>
              <circle className={styles.splash} r={i % 2 ? 2.6 : 1.5} fill="#c1f1ff" />
            </g>
          ))}
        </g>
      )}
    </>
  )
}

export default function MeadowFlower({ flower, index, lean, wet, pour, grow, delay = 0 }: Props) {
  const height = flowerBoxHeight(flower)
  const head = height - flowerHeadOffset(flower)
  const style = { '--pour-delay': index * 0.14 + 's', animationDelay: delay + 'ms' } as CSSProperties
  return (
    <svg
      className={grow ? styles.grow : styles.plant}
      style={style}
      viewBox={`0 0 80 ${height}`}
      aria-hidden="true"
      focusable="false"
    >
      <g transform={`rotate(${lean} 40 ${height})`}>
        <g className={styles.wind} style={{ animationDelay: -index * 2.13 + 's' }}>
          <g className={pour ? styles.bounce : undefined}>
            <FlowerSVG flower={flower} index={index} bloomed staticRender />
            {wet && (
              <g transform={`translate(40 ${head})`}>
                <Dew flower={flower} pour={pour} />
              </g>
            )}
          </g>
        </g>
      </g>
    </svg>
  )
}
