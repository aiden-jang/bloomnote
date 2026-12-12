import { useId } from 'react'
import { lilac, ivory, specimens } from './almanacFlowers'
import type { ResponseKind } from '../lib/almanacResponses'
import ClayHead from './ClayHead'
import styles from './AlmanacResponses.module.css'

export default function AlmanacDew({ kind }: { kind: ResponseKind }) {
  const id = 'dew' + useId().replace(/[^a-z0-9]/gi, '')
  return (
    <svg className={styles.dew} aria-hidden="true" viewBox="0 0 480 370" fill="none">
      <defs>
        <radialGradient id={id + 'glow'}>
          <stop stopColor="#ffffe9" />
          <stop offset="1" stopColor="#fffdd7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'leaf'} x1="0" x2=".5" y2="1">
          <stop stopColor="#c7d98e" />
          <stop offset=".5" stopColor="#75a67a" />
          <stop offset="1" stopColor="#35665a" />
        </linearGradient>
        <linearGradient id={id + 'edge'} x1=".1" x2=".8" y2="1">
          <stop stopColor="#bddb9b" />
          <stop offset="1" stopColor="#427959" />
        </linearGradient>
        <radialGradient id={id + 'drop'} fx=".39" fy=".78" r=".58">
          <stop stopColor="#edffda" />
          <stop offset=".4" stopColor="#b2e3d6" stopOpacity=".9" />
          <stop offset=".78" stopColor="#69aaae" stopOpacity=".76" />
          <stop offset="1" stopColor="#effffd" />
        </radialGradient>
        <g id={id + 'blade'}>
          <path d="M0 0C-36 -72 -97 -15 -154 -59C-143 -11 -68 41 0 0" fill={'url(#' + id + 'leaf)'} />
          <path d="M0 0Q-38 -12 -84 -20Q-123 -27 -154 -59C-116 4 -37 24 0 0" fill="#276352" opacity=".25" />
          <path d="M0 0C-69 -23 -102 -8 -146 -51" stroke="#e3f5bb" strokeWidth="2" opacity=".55" />
          <path
            d="M-85 -21L-99 -34M-61 -16L-76 -31M-40 -11L-58 -28M-42 -11L-68 0M-64 -16L-86 -8M-86 -21L-99 -17"
            stroke="#ddf4bb"
            opacity=".41"
          />
        </g>
        <g id={id + 'pearl'}>
          <ellipse cy="6" rx="15" ry="11" fill="#1a5051" opacity=".24" />
          <circle r="14" fill={'url(#' + id + 'drop)'} stroke="#e8ffff" strokeWidth="1" />
          <ellipse cx="-5" cy="-6" rx="5" ry="3.3" transform="rotate(-25 -5 -6)" fill="#fff" />
          <circle cx="7" cy="5" r="2.8" fill="white" opacity=".8" />
        </g>
        <g id={id + 'shine'}>
          <path d="M0 -11 Q.6 -.6 8 0Q.6 .6 0 11Q-.6 .6 -8 0Q-.6 -.6 0 -11" fill="#fffeeb" />
        </g>
      </defs>
      <circle cx="243" cy="120" r="206" fill={'url(#' + id + 'glow)'} opacity=".87" />
      {Array.from({ length: 29 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 177) % 480}
          cy={((i * i * 31) % 339) + 14}
          r={2 + ((i * 7) % 19)}
          fill="#fffce5"
          opacity={i % 3 === 0 ? 0.37 : 0.17}
        />
      ))}
      {(
        [
          [58, 37, 1],
          [156, 79, 0.65],
          [304, 16, 0.9],
          [393, 72, 1.1],
          [431, 165, 0.82],
          [114, 135, 0.8],
        ] as const
      ).map(([x, y, s], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
          <use
            href={'#' + id + 'shine'}
            className={styles.twinkle}
            style={{ animationDelay: -i * 0.7 + 's' }}
          />
        </g>
      ))}
      <g opacity=".55">
        {Array.from({ length: 23 }, (_, i) => (
          <path
            key={i}
            d="M0 0Q8 -102 -18 -170Q-45 -243 -26 -245Q-13 -249 -1 -208Q22 -88 22 0"
            transform={
              'translate(' +
              ((i * 83) % 512) +
              ' 401) rotate(' +
              (((i * 31) % 75) - 39) +
              ') scale(' +
              (0.32 + (i % 7) * 0.09) +
              ')'
            }
            fill={'url(#' + id + 'edge)'}
          />
        ))}
      </g>
      <g strokeLinecap="round" stroke="#528666" strokeWidth="7">
        <path d="M253 385 Q202 240 238 105M141 380Q149 245 102 195M344 397 Q322 227 371 151" />
        <path d="M165 380 Q196 210 87 80M312 390 Q249 244 332 101" strokeWidth="3" />
      </g>
      {(
        [
          [106, 101, 35, 0.35, 1],
          [133, 137, 115, 0.35, -1],
          [142, 157, 2, 0.38, 1],
          [308, 155, 75, 0.37, 1],
          [300, 184, -30, 0.41, -1],
          [285, 231, 72, 0.52, 1],
          [334, 278, -13, 0.85, -1],
          [220, 245, 15, 0.87, 1],
          [225, 286, 19, 0.78, -1],
          [141, 304, 15, 0.99, 1],
          [343, 343, -3, 0.73, -1],
          [243, 355, -2, 1.04, 1],
        ] as const
      ).map(([x, y, a, s, d], i) => (
        <use
          key={i}
          href={'#' + id + 'blade'}
          transform={'translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + s * d + ' ' + s + ')'}
        />
      ))}
      <g className={styles.blooms}>
        <g transform="translate(366 158) scale(1.92) rotate(14)">
          <ClayHead flower={lilac} />
        </g>
        <g transform="translate(102 197) scale(1.76) rotate(-19)">
          <ClayHead flower={ivory} />
        </g>
        <g transform="translate(235 107) scale(2.85) rotate(-12)" key={kind}>
          <g className={styles.spring}>
            <ClayHead flower={specimens[kind]} />
          </g>
        </g>
      </g>
      <use href={'#' + id + 'blade'} transform="translate(176 391) rotate(12) scale(1.4)" />
      <use href={'#' + id + 'blade'} transform="translate(285 380) rotate(-4) scale(-1.35 1.35)" />
      {(
        [
          [151, 204, 1.14],
          [179, 222, 0.41],
          [281, 245, 1.38],
          [302, 237, 0.44],
          [394, 237, 0.72],
          [82, 323, 1.02],
          [51, 301, 0.56],
          [201, 327, 0.88],
          [404, 334, 0.8],
          [287, 118, 0.7],
          [233, 175, 0.53],
          [361, 115, 0.45],
          [117, 174, 0.5],
        ] as const
      ).map(([x, y, s], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
          <g className={styles.glint} style={{ animationDelay: -i * 0.93 + 's' }}>
            <use href={'#' + id + 'pearl'} />
            {i % 2 === 0 && (
              <use
                href={'#' + id + 'shine'}
                x="-9"
                y="-11"
                className={styles.twinkle}
                style={{ animationDelay: -i * 0.49 + 's' }}
              />
            )}
          </g>
        </g>
      ))}
    </svg>
  )
}
