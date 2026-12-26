import { useId } from 'react'
import type { Feeling } from '../lib/water'
import styles from './Watering.module.css'

type Mark = Feeling | 'water'
const colors = {
  pink: ['#ffdcde', '#f7979e', '#e57284', '#b54c65'],
  cloud: ['#fafcff', '#d0dcf4', '#acbfdf', '#7f94bd'],
  star: ['#fff6b9', '#ffe080', '#f4bd48', '#d48d34'],
  tan: ['#ffe4bf', '#e7b582', '#c78d5e', '#985c43'],
  milk: ['#fffaf0', '#ffe6c0', '#f7ce9d', '#d09f73'],
  sage: ['#e4f2cd', '#a5c69f', '#71a184', '#3e745e'],
  aqua: ['#f3ffff', '#bee9f2', '#8bc5da', '#5289b1'],
} as const

const paints: Record<Mark, (keyof typeof colors)[]> = {
  love: ['pink'],
  comfort: ['cloud'],
  joy: ['star'],
  hug: ['tan', 'milk', 'pink'],
  water: ['sage', 'star', 'aqua'],
}

export default function FeelingMark({ kind }: { kind: Mark }) {
  const id = 'feeling' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const clay = (k: keyof typeof colors) => `url(#${id}${k})`
  return (
    <svg
      className={styles.icon}
      data-feeling={kind}
      width="54"
      height="54"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {paints[kind].map((k) => {
          const c = colors[k]
          return (
            <radialGradient id={id + k} key={k} cx=".31" cy=".15" r=".92" fx=".23" fy=".17">
              <stop stopColor={c[0]} />
              <stop offset=".36" stopColor={c[1]} />
              <stop offset=".73" stopColor={c[2]} />
              <stop offset="1" stopColor={c[3]} />
            </radialGradient>
          )
        })}
      </defs>
      {kind === 'love' && (
        <g transform="rotate(-9 32 32)">
          <path
            d="M32 54C28 54 7 38 7 24C7 10 23 5 32 18C41 5 57 10 57 24C57 38 36 54 32 54Z"
            fill={clay('pink')}
          />
          <path
            d="M12 24Q13 16 20 16"
            stroke="#fff0ec"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity=".73"
          />
          <path d="M32 18Q40 8 49 14Q37 12 31 26Z" fill="#ffd0c5" opacity=".43" />
          <path d="M15 39Q32 57 50 36Q41 50 32 53Q27 53 15 39" fill="#ae3f5d" opacity=".22" />
        </g>
      )}
      {kind === 'comfort' && (
        <g>
          <path d="M16 49C1 48 1 28 14 26C18 9 41 8 45 26C62 23 66 48 49 49Z" fill={clay('cloud')} />
          <ellipse cx="30" cy="29" rx="15.9" ry="16" fill={clay('cloud')} />
          <circle cx="17" cy="37.3" r="11.9" fill={clay('cloud')} />
          <circle cx="47.2" cy="36.5" r="12.6" fill={clay('cloud')} />
          <path
            d="M14 41C15 37 17 28 28 28S41 31 46 39L47 47Q44 50 31 50Q20 50 15 47Z"
            fill={clay('cloud')}
          />
          <path d="M19 24Q22 17 29 17" stroke="white" opacity=".55" strokeWidth="2.6" strokeLinecap="round" />
          <g className={styles.eyes} fill="#495c81">
            <ellipse cx="26" cy="36" rx="1.85" ry="2.6" />
            <ellipse cx="39" cy="36" rx="1.85" ry="2.6" />
          </g>
          <path
            className={styles.sleep}
            d="M23 36Q26 39.3 29 36M36 36Q39 39.3 42 36"
            stroke="#495c81"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <g fill="#f8a8ad" opacity=".78">
            <ellipse cx="21" cy="40" rx="3" ry="1.8" />
            <ellipse cx="44" cy="40" rx="3" ry="1.8" />
          </g>
        </g>
      )}
      {kind === 'joy' && (
        <g>
          <path
            d="M31 8Q33 4 35 8L39 20Q40 23 44 25L55 29Q61 32 55 35L44 39Q41 40 39 44L35 56Q33 60 31 56L26 44Q25 40 21 39L10 35Q4 32 10 29L21 25Q24 24 26 20Z"
            fill={clay('star')}
            transform="rotate(10 32 32)"
          />
          <path
            d="M35 15Q32 25 24 26"
            stroke="#fffde9"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity=".72"
          />
          <path
            className={styles.twinkle}
            d="M13 8Q14 14 20 15Q14 16 13 23Q12 16 6 15Q12 14 13 8Z"
            fill={clay('star')}
          />
          <path
            className={styles.twinkle}
            d="M51 43Q52 49 58 50Q52 51 51 58Q50 51 44 50Q50 49 51 43Z"
            fill={clay('star')}
          />
        </g>
      )}
      {kind === 'hug' && (
        <g>
          {[16, 48].map((x) => (
            <g key={x}>
              <circle cx={x} cy="18" r="9.3" fill={clay('tan')} />
              <circle cx={x} cy="18" r="5" fill="#aa6b52" />
            </g>
          ))}
          <rect x="10" y="12" width="44" height="37" rx="18" fill={clay('tan')} />
          <g fill="#593e35">
            <circle cx="23" cy="28" r="2" />
            <circle cx="41" cy="28" r="2" />
          </g>
          <ellipse cx="32" cy="35" rx="9" ry="7" fill={clay('milk')} />
          <path d="M28.5 32C28.5 30 35.5 30 35.5 32Q32 38 28.5 32Z" fill="#593e35" />
          <path
            d="M32 34Q32 37 29 37M32 34Q32 37 35 37"
            stroke="#593e35"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path d="M32 57C13 47 26 35 32 43C39 35 52 47 32 57" fill={clay('pink')} />
          {[1, -1].map((side) => (
            <g key={side} transform={side === 1 ? undefined : 'translate(64 0) scale(-1 1)'}>
              <g className={styles.paw}>
                <ellipse
                  cx="18.5"
                  cy="45"
                  rx="12"
                  ry="7.8"
                  transform="rotate(29 18.5 45)"
                  fill={clay('tan')}
                />
              </g>
            </g>
          ))}
        </g>
      )}
      {kind === 'water' && (
        <>
          <g className={styles.can}>
            <path d="M25 29L10 19L8 23L24 44" fill={clay('sage')} />
            <ellipse cx="9" cy="21" rx="4" ry="7" fill={clay('star')} transform="rotate(32 9 21)" />
            <path
              d="M42 27C61 15 66 47 42 45M26 25C22 5 45 5 45 25"
              stroke={clay('sage')}
              strokeWidth="5.7"
            />
            <rect x="20" y="21" width="30" height="31" rx="7.5" fill={clay('sage')} />
            <ellipse cx="35" cy="23" rx="14.8" ry="4.4" fill="#accaa1" />
            <ellipse cx="35" cy="23" rx="11.5" ry="2.7" fill="#486f60" />
            {Array.from({ length: 6 }, (_, i) => (
              <ellipse
                key={i}
                cx="35"
                cy="34"
                rx="2.1"
                ry="3.6"
                transform={`rotate(${i * 60} 35 38)`}
                fill="#fffae4"
              />
            ))}
            <circle cx="35" cy="38" r="3.1" fill={clay('star')} />
          </g>
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              className={styles.drop}
              style={{ animationDelay: 0.42 + i * 0.18 + 's' }}
              d="M6 33Q-1 42 6 42Q13 42 6 33"
              fill={clay('aqua')}
            />
          ))}
        </>
      )}
    </svg>
  )
}
