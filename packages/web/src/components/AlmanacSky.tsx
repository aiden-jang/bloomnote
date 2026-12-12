import { useId } from 'react'
import styles from './AlmanacStars.module.css'

export const starShape =
  'M0 -14C1.3 -3.4 2.3 -1.6 10 0C2.3 1.6 1.3 3.4 0 14C-1.3 3.4 -2.3 1.6 -10 0C-2.3 -1.6 -1.3 -3.4 0 -14Z'
const drift = (n: number) => Math.abs(Math.sin(n * 559.32 + 3.59) * 4444.59) % 1

export default function AlmanacSky() {
  const id = 'sky' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <>
      <svg
        className={styles.sky}
        viewBox="0 0 600 460"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={id + '-nebula'}>
            <stop stopColor="#d9afff" stopOpacity=".19" />
            <stop offset="1" stopColor="#7dc2e6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id + '-shore'} x2="0" y2="1">
            <stop stopColor="#16525b" />
            <stop offset="1" stopColor="#0b303d" />
          </linearGradient>
        </defs>
        <ellipse
          cx="365"
          cy="224"
          rx="460"
          ry="107"
          fill={`url(#${id}-nebula)`}
          transform="rotate(-27 365 224)"
        />
        <g fill="none" stroke="#bcdfe8" strokeWidth=".7">
          <circle cx="285" cy="239" r="178" opacity=".15" />
          <circle cx="285" cy="239" r="172" opacity=".24" strokeDasharray="1 5" />
          <ellipse cx="270" cy="248" rx="344" ry="145" transform="rotate(-25 270 248)" opacity=".17" />
          <path d="M0 185Q330 105 614 362" opacity=".19" strokeDasharray="1 5" />
        </g>
        {Array.from({ length: 236 }, (_, i) => (
          <circle
            key={i}
            cx={drift(i) * 600}
            cy={drift(i + 490) * 453}
            r={0.3 + drift(i + 250) * 0.95}
            opacity={0.2 + drift(i + 920) * 0.69}
            fill={i % 3 ? '#fff8e2' : '#b7efff'}
          />
        ))}
        {[
          [84, 169],
          [194, 379],
          [414, 255],
          [495, 101],
          [104, 280],
          [226, 140],
          [538, 299],
          [349, 355],
          [400, 56],
          [304, 299],
          [54, 361],
          [566, 203],
        ].map(([x, y], i) => (
          <path
            key={i}
            transform={'translate(' + x + ' ' + y + ') scale(' + (i % 3 === 0 ? 0.47 : 0.3) + ')'}
            fill="#fff6dc"
            opacity=".85"
            d={starShape}
          />
        ))}
        <path d="M0 395Q88 365 208 407T423 399Q497 367 600 383V460H0Z" fill="#4c7480" opacity=".48" />
        <path d="M0 394C105 412 216 445 373 405Q527 374 600 405V460H0Z" fill="#305967" />
        <path d="M0 414Q118 396 243 421T453 423Q510 416 600 398V460H0Z" fill={`url(#${id}-shore)`} />
        <path d="M0 406Q150 458 357 438T600 416V460H0Z" fill="#0d3443" />
        {Array.from({ length: 95 }, (_, i) => (
          <circle
            key={i}
            cx={drift(i + 7) * 600}
            cy={434 + drift(i + 780) * 24}
            r={0.6 + drift(i + 250) * 1.6}
            opacity={0.14 + drift(i + 925) * 0.57}
            fill={i % 3 ? '#99d5cc' : '#ffda89'}
          />
        ))}
      </svg>
      <svg aria-hidden="true" className={styles.moon} viewBox="0 0 74 74">
        <path d="M44 9a26 26 0 1 0 21 36A24 24 0 0 1 44 9" fill="#ffedb5" transform="rotate(-19 37 37)" />
        <path transform="translate(54 17) scale(.47)" fill="#ffefc0" d={starShape} />
      </svg>
      {[0, 1].map((side) => (
        <svg className={styles.sprigs} viewBox="0 0 160 155" aria-hidden="true" key={side}>
          {Array.from({ length: 10 }, (_, i) => {
            const x = 6 + i * 13,
              scale = (1 - i / 12) * (0.52 + drift(i + side * 12) * 0.56),
              color = ['#123e49', '#0a2b39', '#17515a'][i % 3]
            return (
              <g
                key={i}
                transform={`translate(${x} 161) scale(${scale}) rotate(${drift(i + 1 + side * 11) * 42 - 2})`}
                fill={color}
              >
                <path d="M0 0C-1-42 20-61 4-124" fill="none" stroke={color} strokeWidth="3" />
                <path d="M9-87C-9-90-16-102-20-116Q4-111 9-87M11-69Q17-101 42-108Q35-74 11-69M5-39Q-18-40-25-73Q3-66 5-39M4-26Q12-53 47-61Q32-36 4-26" />
                {i % 3 !== 2 && (
                  <g transform="translate(4 -122)">
                    {Array.from({ length: 7 }, (_, j) => (
                      <ellipse key={j} cy="-8" rx="4.6" ry="9.8" transform={'rotate(' + j * 51.43 + ')'} />
                    ))}
                    <circle r="3.5" fill="#8dc5b3" opacity=".65" />
                  </g>
                )}
              </g>
            )
          })}
        </svg>
      ))}
    </>
  )
}
