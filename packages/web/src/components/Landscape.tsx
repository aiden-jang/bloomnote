import { memo, useEffect, useId, useRef, useState } from 'react'
import type { RitualTime } from '../lib/rituals'
import { detailScale, Grain, Lights, Meadow, Mountains, scatter, Star, Stars } from './LandscapeDetail'
import styles from './Landscape.module.css'

interface LayerProps {
  time: RitualTime
  id: string
  ratio?: number
}

const PAINTS = {
  morning: {
    sky: ['#71acb9', '#c5ddd0', '#fff1c1', '#ffe59e'],
    hills: ['#b7b59c', '#87a499', '#668879', '#486d62'],
    field: ['#a7b968', '#455d36', '#2e483f'],
    water: '#ede6ae',
    light: '#fff8c4',
    x: 306,
    y: 197,
  },
  afternoon: {
    sky: ['#558ec0', '#8ac6de', '#ffefc5', '#fffae1'],
    hills: ['#a3b7bc', '#759499', '#4e7c70', '#2d6557'],
    field: ['#90aa51', '#3c6d39', '#20483b'],
    water: '#fff8cd',
    light: '#fff5c8',
    x: 925,
    y: 126,
  },
  evening: {
    sky: ['#5e598f', '#ca8197', '#fdb781', '#ffdd92'],
    hills: ['#b17c85', '#96667b', '#785871', '#4e475e'],
    field: ['#82734f', '#454941', '#243539'],
    water: '#ff996e',
    light: '#fff8c6',
    x: 869,
    y: 235,
  },
  night: {
    sky: ['#0b1435', '#253765', '#6d75a0', '#f0ab8c'],
    hills: ['#645984', '#41466e', '#27345b', '#16284b'],
    field: ['#29415b', '#102844', '#08192c'],
    water: '#8cceda',
    light: '#fff3ba',
    x: 912,
    y: 135,
  },
} as const

function Paint({ id, time }: LayerProps) {
  const { sky, field, hills, light } = PAINTS[time]
  const night = time === 'night'
  return (
    <defs>
      <linearGradient id={id + 'sky'} x1="0" y1="0" x2="0" y2=".61">
        {[0, 0.45, 0.81, 1].map((s, j) => (
          <stop key={s} offset={s} stopColor={sky[j]} />
        ))}
      </linearGradient>
      <linearGradient id={id + 'field'} x1="0" y1="0" x2=".12" y2="1">
        <stop stopColor={field[0]} />
        <stop offset=".54" stopColor={field[1]} />
        <stop offset="1" stopColor={field[2]} />
      </linearGradient>
      <linearGradient id={id + 'lake'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor={night ? '#ab90a9' : time === 'evening' ? '#ffc38f' : '#ede7be'} />
        <stop offset=".27" stopColor={hills[1]} />
        <stop offset=".83" stopColor={hills[3]} />
      </linearGradient>
      <radialGradient id={id + 'ray'}>
        <stop stopColor={night ? '#b9d3ff' : '#fff6cc'} stopOpacity=".96" />
        <stop offset=".23" stopColor={night ? '#9bb6ff' : '#ffd67f'} stopOpacity=".52" />
        <stop offset="1" stopColor={night ? '#69b2ff' : '#ffae62'} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id + 'flare'}>
        <stop stopColor={light} />
        <stop offset=".23" stopColor="#ffda76" stopOpacity=".53" />
        <stop offset="1" stopColor="#ffce6f" stopOpacity="0" />
      </radialGradient>
      <Grain id={id + 'grain'} />
    </defs>
  )
}

const BIRDS = [
  [489, 138, 1],
  [453, 126, 0.62],
  [531, 115, 0.75],
  [578, 142, 0.43],
] as const

function Sky({ time, ratio = 1, id }: LayerProps) {
  const { x, y } = PAINTS[time]
  const night = time === 'night',
    dusk = time === 'evening'
  return (
    <>
      <rect width={1200} height={800} fill={`url(#${id}sky)`} />
      {night && (
        <g opacity=".34" fill="none">
          <path d="M-70 341C142 324 590 -37 870 -85" stroke="#5a72af" strokeWidth={152} opacity=".17" />
          <path d="M-70 361C210 299 477 11 907 -70" stroke="#81a6d3" strokeWidth={52} opacity=".14" />
        </g>
      )}
      {(night || dusk) && <Stars night={night} ratio={ratio} />}
      <ellipse
        cx={x}
        cy={y}
        rx={night ? 320 : 520}
        ry={night ? 248 : 440}
        fill={`url(#${id}ray)`}
        opacity={night ? 0.58 : 0.94}
      />
      <g transform={`translate(${x} ${y}) ${detailScale(ratio)}`}>
        {night ? (
          <g transform="rotate(-25)">
            <circle r="54" fill="#ccd8ff" opacity=".11" />
            <path d="M23 -39A45 45 0 1 0 29 34A40 40 0 0 1 23 -39Z" fill="#fff6cc" />
            <g transform="translate(36 2) scale(9)">
              <Star />
            </g>
          </g>
        ) : (
          <>
            <circle r={dusk ? 73 : 54} fill="#fff2bb" opacity=".21" />
            <circle r={dusk ? 63 : 46} fill="#fff5ce" />
          </>
        )}
      </g>
      <g
        className={styles.cloud}
        fill={night ? '#bcadd0' : dusk ? '#ffd2a5' : '#fffdf0'}
        opacity={night ? 0.1 : dusk ? 0.33 : 0.55}
      >
        <path d="M-80 249Q53 237 91 222Q144 206 165 219C212 180 278 180 303 205Q339 200 371 219Q428 222 454 228L207 234 333 239Z" />
        <path d="M664 304Q725 299 784 273Q823 260 852 266C894 222 937 220 1007 232Q1084 186 1126 201Q1177 151 1251 155L1222 285 1023 290 1122 294Z" />
        <path d="M-30 108C106 108 163 120 210 132L-40 120ZM432 174Q518 148 561 164L688 173Z" opacity=".44" />
      </g>
      {!night && !dusk && (
        <g stroke="#344b61" strokeLinecap="round" strokeWidth={2.6} opacity=".7" fill="none">
          {BIRDS.map(([bx, by, s]) => (
            <path
              key={bx}
              transform={`translate(${bx} ${by}) ${detailScale(ratio, s)}`}
              d="M-14 -3Q-3 -6 0 2Q8-8 14-7"
            />
          ))}
        </g>
      )}
    </>
  )
}

export const Scenery = memo(function Scenery({ time, id, ratio = 1 }: LayerProps) {
  const { field, hills, light, water, x } = PAINTS[time]
  return (
    <g aria-hidden="true" pointerEvents="none">
      <Paint time={time} id={id} />
      <Sky time={time} id={id} ratio={ratio} />
      <Mountains colors={hills} />
      <path d="M0 469H1200V688H0Z" fill={`url(#${id}lake)`} />
      {Array.from({ length: 43 }, (_, j) => {
        const line = scatter(44 + j) * 134,
          start = j % 3 === 0 ? scatter(17 * j) * 1200 : x + 200 * (scatter(j + 9) - 0.5) - 42
        return (
          <rect
            key={j}
            x={start}
            y={469 + line}
            width={scatter(38 * j) * 87 + 11}
            height={scatter(4 * j) * 3 + 0.8}
            rx={2}
            fill={j % 3 === 0 ? water : light}
            opacity={0.14 + scatter(28 + j) * 0.47}
          />
        )
      })}
      <path d="M0 397C199 430 295 486 519 504Q568 507 580 510L347 515 0 540Z" fill={hills[3]} />
      <path d="M1200 443Q995 501 944 521L1100 527 905 541 1200 562Z" fill={hills[3]} />
      <g transform={`translate(194 468) ${detailScale(ratio)} translate(0 -22)`}>
        <rect y="5" width="43" height="22" fill={hills[2]} />
        <path d="M-5 8L8-6H31L46 8Z" fill={field[2]} />
        <rect x={8} y={12} width="9" height="9" fill="#ffdf85" />
        <rect x="27" y="12" width="5" height="8" fill="#ffe3ad" />
        <circle cx={13} cy={17} r={22} fill={`url(#${id}flare)`} opacity=".63" />
      </g>
      {(time === 'night' || time === 'evening') && <Lights ratio={ratio} />}
      <path d="M-10 439Q118 462 199 522Q320 569 525 560C823 548 1085 482 1210 490V810H-10Z" fill={hills[2]} />
      <path
        d="M-10 482C225 532 319 595 526 604C907 620 995 487 1210 502V810H-10Z"
        fill={`url(#${id}field)`}
      />
      <path d="M0 588Q359 657 733 623Q1018 578 1200 570V800H0Z" fill={field[1]} opacity=".5" />
      <rect width={1200} height={800} fill={`url(#${id}grain)`} />
      <Meadow ratio={ratio} colors={[water, field[0], light, '#ffaf8c', '#efb0ca']} />
    </g>
  )
})

export const Fringe = memo(function Fringe({ time, id, ratio = 1 }: LayerProps) {
  const { field, light } = PAINTS[time]
  const petals =
    time === 'night' || time === 'evening'
      ? ['#ecbaa5', '#d9bcff', '#feecd1']
      : ['#ef9577', '#fcdf98', '#fffbeb']
  return (
    <g aria-hidden="true" pointerEvents="none">
      <defs>
        <path
          id={id + 'grass'}
          d="M0 0Q-3-65 5-100Q-1-64 2 0M0-43Q-18-58-13-75Q-1-60 0-43M1-52Q2-74 19-86Q19-69 1-52M0-23Q-15-35-22-53Q-2-41 0-23Z"
        />
        <g id={id + 'bloom'}>
          <use href={'#' + id + 'grass'} />
          <g fill="currentColor" transform="translate(4 -99)">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cy="-4" rx="2.5" ry="3.6" transform={`rotate(${a})`} />
            ))}
            <circle r={2.8} fill="#f9c56b" />
          </g>
        </g>
      </defs>
      <path
        d="M0 653Q183 703 327 693Q445 685 694 716Q914 721 1200 646V800H0Z"
        fill={field[2]}
        opacity=".63"
      />
      {Array.from({ length: 64 }, (_, j) => {
        const x = scatter(j * 5) * 1210
        const height = (60 + scatter(31 + j) * 109) * (1 + ((x - 600) / 600) ** 4 * 1.4)
        const angle = (scatter(j + 40) - 0.5) * 56
        return (
          <use
            key={j}
            href={'#' + id + (j % 4 === 0 ? 'bloom' : 'grass')}
            transform={`translate(${x} ${800 + 32 * Math.min(1, ratio)}) ${detailScale(ratio, height / 100)} rotate(${angle})`}
            fill={j % 2 ? field[1] : field[2]}
            color={petals[j % 3]}
            opacity={scatter(j * 3) * 0.6 + 0.36}
          />
        )
      })}
      {Array.from({ length: 22 }, (_, j) => (
        <g
          key={j}
          transform={`translate(${20 + scatter(3 * j) * 1160} ${400 + scatter(7 * j) * 390}) ${detailScale(ratio)}`}
        >
          <g
            className={styles.spark}
            style={{ animationDelay: `${-9 * scatter(j)}s` }}
            opacity={scatter(j) * 0.76 + 0.14}
          >
            <circle r={scatter(j + 3) * 17 + 7} fill={`url(#${id}flare)`} opacity=".6" />
            <circle fill={light} r={scatter(j) * 2.9 + 1} />
          </g>
        </g>
      ))}
    </g>
  )
})

export function Landscape({ time }: { time: RitualTime }) {
  const id = 'land' + useId().replace(/[^a-z0-9]/gi, '')
  const ref = useRef<SVGSVGElement>(null)
  const [ratio, setRatio] = useState(1)
  useEffect(() => {
    const svg = ref.current
    if (!svg || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      if (svg.clientWidth && svg.clientHeight) setRatio(svg.clientWidth / svg.clientHeight / 1.5)
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])
  return (
    <svg
      ref={ref}
      className={styles.landscape}
      aria-hidden="true"
      viewBox="0 0 1200 800"
      preserveAspectRatio="none"
      width="100%"
      height="100%"
    >
      <Scenery time={time} id={id} ratio={ratio} />
      <Fringe time={time} id={id} ratio={ratio} />
    </svg>
  )
}
