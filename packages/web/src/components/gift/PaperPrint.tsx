import type { WrapDesign } from '../../lib/giftWrap'
import { stationery } from './stationery'

const glint = 'M0-10 Q1-1 8 0 Q1 1 0 10 Q-1 1-8 0 Q-1-1 0-10'
const leaf = 'M0 0Q-19-9-13-25Q2-21 0 0Z'
const seeds = [
  [-13, -4],
  [-4, -1],
  [7, -3],
  [15, -5],
  [-9, 6],
  [2, 8],
  [10, 5],
  [-4, 14],
  [5, 15],
  [0, 21],
] as const

// A single illustration serves as a tiny paper print and as a full-size ornament.
function Motif({ design, id }: { design: WrapDesign; id: string }) {
  const paint = 'url(#' + id + 'tint)'
  if (design === 'strawberry')
    return (
      <>
        <path
          d="M0-14C21-23 29-6 17 12Q6 29 0 28Q-8 28-19 10C-28-5-20-24 0-14"
          fill={paint}
          stroke="#b93243"
          strokeWidth=".8"
        />
        <path d="M-17-7Q-16-10-11-11" fill="none" stroke="#ffd8c0" strokeWidth="3" strokeLinecap="round" />
        {seeds.map(([x, y]) => (
          <ellipse key={x + '-' + y} cx={x} cy={y} rx="1.15" ry="1.85" fill="#ffe9a6" />
        ))}
        <path d="M-1-13Q-3-22 4-28" stroke="#527538" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M0-17Q-14-25-20-17L-9-16L-15-8L-3-13L1-6L6-14L16-10L11-17L20-17Q13-24 0-17" fill="#477039" />
        <path d="M-17-18Q-10-23 0-17L-11-12L-7-17ZM0-17Q12-23 17-18L8-18L12-14" fill="#90af57" />
      </>
    )
  if (design === 'midnight')
    return (
      <>
        <path d="M6-26A27 27 0 1 0 24 12A23 23 0 0 1 6-26" fill={paint} stroke="#fff1b3" strokeWidth="1.2" />
        <path d="M-18 9Q-24-8-10-18" fill="none" stroke="#fffbd7" strokeWidth="2" strokeLinecap="round" />
        <path d={glint} transform="translate(12 -8) scale(1.12)" fill="#ffda77" />
        <path d={glint} transform="translate(24 -20) scale(.52)" fill="#fff7cb" />
      </>
    )
  if (design === 'lavender')
    return (
      <>
        {[-32, 0, 29].map((a, i) => (
          <g key={a} transform={`translate(0 18) rotate(${a}) scale(${i === 1 ? 1 : 0.85})`}>
            <path d="M0 9Q-3-14 0-42" fill="none" stroke="#587952" strokeWidth="2.4" />
            <path d="M0-3Q-10-7-10-21Q-3-16 0-3M0-5Q3-14 10-17Q9-9 0-5" fill="#79975f" />
            {[0, 1, 2, 3].map((j) => (
              <g key={j} transform={`translate(0 ${-40 + j * 6}) scale(${0.64 + j * 0.12})`}>
                <ellipse cy="-3" rx="3.8" ry="7" fill={paint} transform="rotate(34 0 3)" />
                <ellipse cy="-2" rx="3.8" ry="7" fill={paint} transform="rotate(-39 0 3)" />
              </g>
            ))}
          </g>
        ))}
        <path d="M-2 16Q-21 6-14 22L0 19Q19 27 14 12L1 16Z" fill="#dfa04c" />
        <circle cy="17" r="3.6" fill="#ffe39e" />
      </>
    )
  if (design === 'matcha')
    return (
      <g transform="rotate(19)">
        <path d="M0 28Q-4-1 1-23" stroke="#365c36" strokeWidth="2.4" fill="none" />
        {[-1, 1, -1, 1, 0].map((s, i) => (
          <g
            key={i}
            transform={`translate(-1 ${22 - i * 8}) scale(${(s || 1) * (0.99 - i * 0.092)} ${0.99 - i * 0.092}) rotate(${s ? -17 : 36})`}
          >
            <path d={leaf} fill={paint} />
            <path
              d="M0 0Q-5-10-11-21M-6-12L-11-14M-6-12L-6-17"
              fill="none"
              stroke="#dfefb7"
              strokeWidth="1.1"
            />
          </g>
        ))}
      </g>
    )
  const count = design === 'picnic' ? 11 : 6
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <ellipse
          key={i}
          cy="-14.5"
          rx={count === 6 ? 10.6 : 5.8}
          ry="14.7"
          transform={`rotate(${(360 * i) / count})`}
          fill={paint}
          stroke="#ac612e"
          strokeOpacity=".17"
        />
      ))}
      <circle r="9" fill="#bc5f22" />
      <circle cy="-1" r="8.6" fill="#ffbf39" />
      <ellipse cx="-2" cy="-4" rx="4" ry="2.5" fill="#fff5b7" />
    </>
  )
}

const tints = {
  strawberry: ['#ff9888', '#ed4556', '#a91736'],
  picnic: ['#ffffff', '#fffdf2', '#efc686'],
  lavender: ['#f6e5ff', '#ad85de', '#5b3b89'],
  midnight: ['#fffcd2', '#ffda72', '#d88023'],
  matcha: ['#9bb96b', '#558553', '#214d34'],
  classic: ['#ffe2d9', '#ff9fae', '#df5b76'],
}

export function PaperPrint({ design, id }: { design: WrapDesign; id: string }) {
  const night = design === 'midnight'
  const { foil } = stationery[design]
  return (
    <defs>
      <radialGradient id={id + 'tint'} cx=".32" cy=".2" r=".86">
        {tints[design].map((color, i) => (
          <stop key={color} stopColor={color} offset={i * 0.5} />
        ))}
      </radialGradient>
      <g id={id + 'motif'}>
        <Motif id={id} design={design} />
      </g>
      <pattern
        id={id + 'print'}
        width="96"
        height="88"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-9)"
      >
        {design === 'picnic' ? (
          <g fill="#e79828" fillOpacity=".23">
            <path d="M0 0h12v88H0zM24 0h12v88H24zM48 0h12v88H48zM72 0h12v88H72z" />
            <path d="M0 0v11h96V0zM0 22v11h96V22zM0 44v11h96V44zM0 66v11h96V66z" />
          </g>
        ) : (
          <>
            <g opacity={night ? 0.94 : design === 'matcha' ? 0.37 : 0.46}>
              <use href={'#' + id + 'motif'} transform="translate(21 21) rotate(-18) scale(.42)" />
              {night ? (
                <path d={glint} transform="translate(70 64) scale(.92)" fill={foil} />
              ) : (
                <use href={'#' + id + 'motif'} transform="translate(70 64) rotate(24) scale(.43)" />
              )}
            </g>
            <g fill={foil} opacity={night ? 0.94 : 0.55}>
              <circle cx="25" cy="63" r="1.8" />
              <circle cx="81" cy="15" r="1.1" />
              <path d={glint} transform="translate(60 26) scale(.52)" />
            </g>
          </>
        )}
      </pattern>
    </defs>
  )
}

export function PaperStamp({ design, id }: { design: WrapDesign; id: string }) {
  const { paper, foil } = stationery[design]
  return (
    <g transform="rotate(-8)">
      <rect
        x="-25"
        y="-29"
        width="50"
        height="58"
        fill={paper[0]}
        stroke={paper[0]}
        strokeWidth="6"
        strokeDasharray="3 2"
      />
      <rect x="-21" y="-25" width="42" height="50" fill={paper[1]} stroke={foil} />
      <use href={'#' + id + 'motif'} transform="scale(.64)" />
    </g>
  )
}

export function StoryFrame({ design, id, gold }: { design: WrapDesign; id: string; gold: string }) {
  const { paper, foil } = stationery[design]
  return (
    <>
      <PaperPrint design={design} id={id} />
      <rect x="3" y="3" width="354" height="634" fill="none" stroke={paper[1]} strokeWidth="7" />
      <rect
        x="3"
        y="3"
        width="354"
        height="634"
        fill="none"
        stroke={foil}
        strokeOpacity=".76"
        strokeWidth="1"
        strokeDasharray="2 4"
      />
      <rect x="11" y="11" width="338" height="618" rx="16" fill="none" stroke={gold} strokeWidth=".85" />
      <g transform="translate(180 47) scale(.74)">
        <PaperStamp id={id} design={design} />
      </g>
      <path d="M96 47H144M216 47H264" stroke={gold} strokeWidth=".8" />
      <path d={glint} transform="translate(123 47) scale(.55)" fill={gold} />
      <path d={glint} transform="translate(237 47) scale(.55)" fill={gold} />
    </>
  )
}
