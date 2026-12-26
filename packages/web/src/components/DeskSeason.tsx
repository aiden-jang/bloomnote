import { useState } from 'react'
import { deskSeason } from '../lib/deskSeason'
import { PostBloom } from './PaperFlower'
import ClayPaint, { useClayPaint } from './ClayPaint'

export default function DeskSeason() {
  const [season] = useState(() => deskSeason(new Date()))
  const { id, paint } = useClayPaint()
  const cluster = () => {
    switch (season) {
      case 'spring':
        return (
          <svg x="-30" y="-30" width="60" height="60">
            <PostBloom />
          </svg>
        )
      case 'summer':
        return (
          <>
            {Array.from({ length: 10 }, (_, i) => (
              <ellipse
                key={i}
                cy="-15"
                rx="6.7"
                ry="14"
                transform={`rotate(${36 * i})`}
                fill={paint('daisy')}
              />
            ))}
            <circle r="10" fill={paint('gold')} />
          </>
        )
      case 'autumn':
        return (
          <>
            <path d="M-32 7L-12 2" stroke="#965932" strokeWidth="4" strokeLinecap="round" />
            <path d="M-21 6Q-21-15-1-19Q16-21 32-10Q8 30-21 6" fill={paint('amber')} />
            <path
              d="M-21 6Q4-6 24-9M-11 1L-6-12M4-5L12-14M-5-1L7 6"
              stroke="#a35129"
              strokeOpacity=".7"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </>
        )
      case 'winter':
        return (
          <>
            <path d="M-9 6Q-33 1-34-21Q-10-25-9 6M4 9Q9-13 34-7Q22 15 4 9" fill={paint('fir')} />
            <path d="M-11 5L-27-16M8 6L27-5" stroke="#abd480" strokeWidth="2" />
            {[
              [2, -10],
              [-9, 5],
              [10, 9],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="11" fill={paint('berry')} />
            ))}
          </>
        )
    }
  }
  return (
    <g data-season={season} aria-hidden="true">
      <ClayPaint
        id={id}
        colors={{ daisy: '#fff8df', gold: '#ffc744', amber: '#f69639', berry: '#e84354', fir: '#5b9256' }}
      />
      <g transform="translate(256 242) rotate(-16) scale(.92 .77)">{cluster()}</g>
      <g transform="translate(73 241) rotate(22) scale(.69 .54)">{cluster()}</g>
      <ellipse cx="101" cy="251" rx="8" ry="4" fill={paint('gold')} transform="rotate(-14 101 251)" />
      <ellipse cx="292" cy="244" rx="6" ry="3" fill={paint('gold')} />
    </g>
  )
}
