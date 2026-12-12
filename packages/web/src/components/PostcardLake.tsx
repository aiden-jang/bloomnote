import { memo, useId } from 'react'
import type { postcardSeason } from '../lib/almanacPostcards'
import styles from './AlmanacPostcards.module.css'

const palettes = {
  Winter: [
    '#68698e',
    '#f9aca2',
    '#ffe3a2',
    '#b69ba9',
    '#816f8a',
    '#535579',
    '#354565',
    '#eee7ee',
    '#b7bddc',
    '#414d70',
  ],
  Autumn: [
    '#9396a6',
    '#fcb283',
    '#ffdb99',
    '#c78e82',
    '#a0584c',
    '#a95a38',
    '#53393a',
    '#f0bf68',
    '#a65a38',
    '#4a3540',
  ],
  Summer: [
    '#397a90',
    '#a7d6db',
    '#fff2a8',
    '#87a598',
    '#5f9784',
    '#387369',
    '#254e55',
    '#c3ca67',
    '#6c9c5c',
    '#244e48',
  ],
  Spring: [
    '#918fc5',
    '#ffbfbe',
    '#fff0c1',
    '#bb989f',
    '#9c7c91',
    '#678882',
    '#446663',
    '#e4e79f',
    '#88a978',
    '#345952',
  ],
} as const
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const scatter = (i: number) => Math.abs(Math.sin((i + 7) * 143.3) * 10001) % 1

function PostcardLake({ season }: { season: ReturnType<typeof postcardSeason> }) {
  const [sky, middle, dawn, far, hill, trees, dark, snow, bank, edge] = palettes[season]
  const winter = season === 'Winter'
  const id = 'postcard' + useId().replace(/[^a-z0-9]/gi, '')
  const paint = (key: string) => `url(#${id}-${key})`
  return (
    <svg
      className={styles.lake}
      aria-hidden="true"
      viewBox="0 0 1040 334"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id + '-sky'} x2="0%" y2="100%">
          <stop stopColor={sky} />
          <stop offset=".37" stopColor={middle} />
          <stop offset=".59" stopColor={dawn} />
          <stop offset="1" stopColor={middle} />
        </linearGradient>
        <linearGradient id={id + '-water'} x2="0%" y2="100%">
          <stop stopColor={middle} />
          <stop offset=".8" stopColor={sky} />
        </linearGradient>
        <radialGradient id={id + '-light'}>
          <stop stopColor="#fffcdb" />
          <stop offset=".33" stopColor={dawn} stopOpacity=".77" />
          <stop offset="1" stopColor={dawn} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + '-drift'} x2="0%" y2="100%">
          <stop stopColor={snow} />
          <stop offset=".75" stopColor={bank} />
        </linearGradient>
        <g id={id + '-tree'}>
          <path d="M-1 0L0-59 2 0Z M0-68L-7-47 -4-48 -12-34 -7-36 -17-19 -10-21 -21-6 Q1-1 19-7L11-21 15-20 7-37 11-34 4-48 7-46Z" />
        </g>
        <g id={id + '-pine'}>
          <use href={'#' + id + '-tree'} />
          <path
            d="M0-69L-8-47 -3-51 1-47 5-51Z M-3-47Q-10-36-14-34L-6-35 -1-39 3-37Z M-7-35L-17-20Q-7-21-4-25L4-23Z M-10-21Q-18-11-22-6Q-7-9-2-15L2-13Z"
            fill={winter ? '#ffede8' : bank}
            opacity={winter ? 0.78 : 0.44}
          />
        </g>
        <g id={id + '-sprig'}>
          <path d="M0 0Q-13-64 11-107" stroke="currentColor" strokeWidth="2" fill="none" />
          {range(7).map((i) => (
            <path
              key={i}
              fill="currentColor"
              transform={`translate(${-5 + Math.max(0, i - 3) * 3.5} ${-14 - i * 13}) scale(${i % 2 ? -1 : 1} 1)`}
              d="M0 0Q-3-24-25-25Q-23-5 0 0Z"
            />
          ))}
          <ellipse
            cx="11"
            cy="-107"
            rx="4"
            ry="8"
            transform="rotate(26 11 -107)"
            fill={winter ? '#f4a4a1' : dawn}
          />
        </g>
      </defs>
      <rect width="1040" height="334" fill={paint('sky')} />
      <ellipse cx="572" cy="138" rx="194" ry="141" fill={paint('light')} />
      {range(38).map((i) => (
        <ellipse
          key={i}
          cx={scatter(i) * 1100}
          cy={25 + scatter(i + 150) * 119}
          rx={8 + scatter(i + 91) * 108}
          ry={1 + scatter(i + 130) * 4}
          fill="#ffeedf"
          opacity={scatter(i + 233) * 0.29}
        />
      ))}
      <circle cx="572" cy="140" r="29" fill="#fffde3" />
      <path
        d="M0 84L98 122 195 87 240 103 268 98 335 138 379 128 415 143 449 127 506 155 529 151 582 166 644 115 660 119 688 98 760 136 908 71 1040 119V239H0Z"
        fill={far}
      />
      <path
        d="M124 115L195 87 240 103 268 98 330 135 268 107 235 116 242 109 193 96 173 112 177 103Z M585 164L644 115 660 119 688 98 751 132 689 109 670 129 677 116 643 132 647 124Z M409 146L449 127 502 154 451 135 439 144 442 137Z"
        fill={winter ? '#ffede0' : dawn}
        opacity={winter ? 0.86 : 0.41}
      />
      <path
        d="M0 113Q98 120 172 144T349 154Q403 149 534 191Q575 176 601 179T765 139Q907 97 1040 138V219H0Z"
        fill={hill}
      />
      {range(135).map((i) => (
        <use
          key={i}
          href={'#' + id + '-tree'}
          transform={`translate(${i * 8} ${204 - 55 * Math.pow(Math.abs(i - 67) / 67, 1.5)}) scale(${0.075 + scatter(i) * 0.25})`}
          fill={trees}
        />
      ))}
      <path d="M0 134Q517 252 1040 126V211H0Z" fill={trees} />
      <rect y="202" width="1040" height="132" fill={paint('water')} />
      {range(95).map((i) => (
        <ellipse
          key={i}
          cx={scatter(i) * 1040}
          cy={202 + scatter(i + 29) * 102}
          rx={5 + scatter(i + 20) * 60}
          ry=".72"
          fill={i % 3 ? dawn : hill}
          opacity={scatter(i + 90) * 0.5}
        />
      ))}
      {range(35).map((i) => (
        <ellipse
          key={i}
          cx={572 + (scatter(i) - 0.5) * (24 + i * 2)}
          cy={203 + i * 2.62}
          rx={3 + scatter(i + 32) * 29}
          ry={0.5 + scatter(i + 90) * 1.7}
          fill="#fff3ba"
          opacity={1 - i * 0.017}
        />
      ))}
      <path
        d="M0 156Q201 167 401 191T531 221Q438 228 0 232Z M1040 163Q850 164 705 209T1040 231Z"
        fill={paint('drift')}
      />
      {[274, 296, 323, 350, 369, 381, 395, 492, 504, 708, 730, 746, 798, 851, 887, 900].map((x, i) => (
        <use
          key={x}
          href={'#' + id + '-pine'}
          transform={`translate(${x} ${x < 490 ? 198 : 213}) scale(${0.42 + scatter(i + 8) * 1.1})`}
          fill={dark}
        />
      ))}
      <g transform="translate(413 158)">
        <path
          d="M33-7Q23-15 32-22T21-38Q12-45 22-55"
          fill="none"
          stroke="#ffebd6"
          strokeLinecap="round"
          strokeWidth="6"
          opacity=".44"
        />
        <path fill={dark} d="M29 1V-16H37V0Z" />
        <path fill="#9f5f4e" d="M0 17L18-6 39 17V50H0Z" />
        <path fill="#694651" d="M39 17H72V50H39Z" />
        <path fill={dark} d="M-7 20L17-10H55L78 20H38L17-4L-3 20Z" />
        <path
          fill={winter ? snow : '#d47551'}
          d="M-7 17L17-12H56L79 16Q72 12 68 15T55 15T36 15L17-7L-5 18Z"
        />
        <path d="M17 25h10v25H17z" fill={dark} />
        {[5, 43, 58].map((x) => (
          <g key={x}>
            <circle cx={x + 4} cy="31" r="15" fill={paint('light')} opacity=".58" />
            <path d={`M${x} 26h8v10h-8z`} fill="#ffdc8c" />
            <path d={`M${x + 4} 26v10m-4-5h8`} stroke="#a56542" strokeWidth=".75" />
          </g>
        ))}
        <circle cx="18" cy="13" r="4" fill="#ffe4ad" />
        <path d="M-15 53Q22 41 83 51" fill={snow} />
      </g>
      <path d="M0 210Q177 174 337 255Q474 322 698 253Q786 208 1040 197V334H0Z" fill={paint('drift')} />
      <path d="M0 242Q182 186 401 283T1040 243V334H0Z" fill={bank} opacity=".75" />
      {[22, 69, 115, 163, 211, 247, 276, 306, 353, 667, 688, 747, 772, 790, 855, 909, 966, 1018].map(
        (x, i) => (
          <use
            key={x}
            href={'#' + id + '-pine'}
            fill={i % 3 ? dark : trees}
            transform={`translate(${x} ${268 - scatter(i) * 20}) scale(${(0.55 + scatter(i) * 1.8) * Math.min(1, Math.abs(x - 510) / 300)})`}
          />
        ),
      )}
      {range(42).map((i) => (
        <use
          key={i}
          href={'#' + id + '-sprig'}
          style={{ color: i % 3 ? edge : trees }}
          transform={`translate(${26 * i} 355) rotate(${scatter(i) * 86 - 44}) scale(${(0.38 + scatter(i + 88) * 0.92) * Math.min(1, 0.41 + Math.abs(26 * i - 532) / 330)})`}
        />
      ))}
      {winter && (
        <g className={styles.flakes}>
          {range(188).map((i) => (
            <circle
              key={i}
              cx={scatter(i) * 1040}
              cy={scatter(i + 650) * 395 - 52}
              r={0.6 + scatter(i + 410) ** 3 * 2.15}
              fill="#fffdf3"
              opacity={0.35 + scatter(i + 15) * 0.64}
            />
          ))}
        </g>
      )}
      <path
        d="M497 98q6-1 8 4q3-5 9-4m5-13q5-2 7 2q2-4 6-3m-49 22q5-1 7 3q4-5 8-4"
        stroke={dark}
        strokeWidth="1.35"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

export default memo(PostcardLake)
