import { useId } from 'react'
import type { GardenData } from '../../garden'
import type { WrapDesign } from '../../lib/giftWrap'
import { fitCaption } from '../../lib/KeepsakePaper'
import ArtFlower, { artName } from './ArtFlower'
import { PaperPrint, PaperStamp } from './PaperPrint'
import { stationery } from './stationery'

const glint = 'M0 -9 Q0 -1 7 0 Q0 1 0 9 Q0 1 -7 0 Q0 -1 0 -9'
const olive = ['#32604e', '#64866a', '#4f7753', '#98a568']
const leaf = 'M0 0 Q-20 -28 -5 -53 Q0 -65 3 -81 Q32 -25 0 0'
function Clover({ x, y, r, k = 1, c = 1 }: { x: number; y: number; r: number; k?: number; c?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + k + ')'}>
      <path fill={olive[c]} d={leaf} />
      <path
        fill="none"
        stroke="#ffedbd"
        strokeWidth="1.1"
        opacity=".7"
        d="M0 -1Q4 -28 2 -71 M3 -21L-6 -38 M3 -35L10 -49"
      />
    </g>
  )
}
function Spray({ x, y, s, r }: { x: number; y: number; s: number; r: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')'}>
      <path fill="none" stroke="#546a45" strokeWidth="2" d="M0 0 Q23 -76 -13 -169" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Clover
          key={i}
          x={Math.sin(i * 0.7) * 6}
          y={-15 - i * 20}
          c={i % 4}
          r={i % 2 ? -56 : 39}
          k={0.92 - 0.065 * i}
        />
      ))}
      <g fill="#fffbda" stroke="#b09258" strokeWidth=".8">
        {[-1, 0, 1].map((t, i) => (
          <g key={t} transform={'translate(-13 -164) rotate(' + t * 33 + ')'}>
            <path d="M0 0L0 -20" />
            <circle r={6 - i * 0.5} cy={-20} />
          </g>
        ))}
      </g>
    </g>
  )
}
function Floral({ garden }: { garden: GardenData }) {
  const heads = [
    [112, 95, 1.03, 4],
    [258, 102, 1.28, 2],
    [62, 178, 1.12, 3],
    [184, 144, 1.55, 1],
    [270, 217, 1.02, 0],
    [111, 240, 1.25, 2],
    [209, 269, 1.02, 4],
    [303, 306, 0.85, 3],
    [34, 298, 0.82, 1],
  ] as const
  return (
    <g>
      {(
        [
          [60, 380, -6, 1.28],
          [126, 373, -26, 1.3],
          [76, 240, 39, 1.18],
          [220, 225, 15, 1.1],
          [154, 251, -17, 1.12],
          [242, 355, 29, 1.12],
          [181, 395, 19, 1.48],
          [295, 415, 34, 0.95],
          [63, 291, -39, 1.1],
        ] as const
      ).map(([x, y, r, s], i) => (
        <Spray key={i} x={x} y={y} r={r} s={s} />
      ))}
      {heads.map(([x, y], i) => (
        <g key={i}>
          <path
            d={'M' + x + ' ' + y + 'Q' + (x - 20) + ' ' + (y + 100) + ' ' + (x + 8) + ' 435'}
            stroke="#376346"
            strokeWidth="4"
            fill="none"
          />
          <Clover x={x - 6} y={y + 90} c={i % 4} r={i % 2 ? 62 : -39} k={0.8} />
        </g>
      ))}
      {heads.map(([x, y, s, n], i) => (
        <g
          key={i}
          transform={'translate(' + x + ' ' + y + ') rotate(' + (i % 2 ? 18 : -14) + ') scale(' + s + ')'}
        >
          <ArtFlower garden={garden} index={n} />
        </g>
      ))}
      {(
        [
          [118, 395, -74],
          [190, 410, 66],
          [164, 379, -38],
          [180, 413, 12],
          [278, 415, -37],
          [313, 404, 35],
          [58, 412, 45],
          [270, 414, 25],
          [127, 410, 8],
        ] as const
      ).map(([x, y, r], i) => (
        <Clover key={i} x={x} y={y} c={(i + 1) % 4} r={r} k={1.15} />
      ))}
    </g>
  )
}

interface PostcardProps {
  design?: WrapDesign | undefined
  garden: GardenData
  back: boolean
  signed: boolean
  code: { size: number; cells: string } | null
}

export default function Postcard({ design, garden, back, signed, code }: PostcardProps) {
  const id = 'post' + useId().replace(/[^a-z0-9]/gi, '')
  const name = signed ? artName(garden.to) : ''
  const sender = signed ? artName(garden.from) : ''
  const front = name || 'you'
  const greeting = 'Dear ' + (name || 'friend') + ','
  const signature = sender ? '— ' + sender : 'With love'
  const theme = design && stationery[design]
  const light = back && design === 'midnight'
  const paper = light ? ['#dae0ee', '#f8faff', '#ebefff'] : theme?.paper
  const ink = light ? '#182e55' : (theme?.ink ?? '#2a503e')
  const foil = theme?.foil ?? '#b08341'
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      data-design={design}
      viewBox="0 0 600 400"
      width="1800"
      height="1200"
      role="img"
      aria-label={back ? 'Address side of postcard' : 'Botanical postcard for ' + front}
    >
      <defs>
        <linearGradient id={id + 'field'} x1=".2" y1="0" x2=".6" y2="1">
          <stop stopColor="#a5bfc3" />
          <stop offset=".42" stopColor="#ffe2b9" />
          <stop offset=".64" stopColor="#edb084" />
          <stop offset="1" stopColor="#637c56" />
        </linearGradient>
        <clipPath id={id + 'arch'}>
          <path d="M-4 404V0H102Q316 0 316 188V400Z" />
        </clipPath>
        <linearGradient id={id + 'stock'} x1="0" y1="0" x2="1" y2=".5">
          <stop stopColor={paper?.[1] ?? '#f3ead1'} />
          <stop offset=".6" stopColor={paper?.[0] ?? '#fffaf0'} />
          <stop offset="1" stopColor={paper?.[1] ?? '#fbf3dd'} />
        </linearGradient>
      </defs>
      <rect width="600" height="400" fill={'url(#' + id + 'stock)'} />
      {design && theme && (
        <>
          <PaperPrint design={design} id={id} />
          <path fill={theme.paper[1]} fillRule="evenodd" d="M0 0H600V400H0Z M16 16V384H584V16Z" />
          <rect
            x="8"
            y="8"
            width="584"
            height="384"
            stroke={foil}
            strokeWidth="2"
            strokeDasharray="2 6"
            strokeOpacity=".8"
            fill="none"
          />
          {back && (
            <rect
              x="16"
              y="16"
              width="568"
              height="368"
              stroke={light ? ink : foil}
              strokeWidth="1.2"
              fill="none"
            />
          )}
        </>
      )}
      {!back ? (
        <>
          <g clipPath={'url(#' + id + 'arch)'}>
            <rect width="322" height="400" fill={'url(#' + id + 'field)'} />
            <circle cx="171" cy="88" r="42" fill="#fff9d3" />
            <path fill="#ae9080" d="M0 124L57 96L120 148L234 110L318 84V400H0Z" />
            <path fill="#596f55" d="M0 186Q86 85 206 177L337 147V406H0" />
            <path
              d="M173 35Q193 21 201 29Q212 16 231 19M47 76Q59 63 66 70Q74 56 85 56"
              stroke="#496155"
              strokeWidth="1.7"
              fill="none"
            />
          </g>
          <Floral garden={garden} />
          {design && (
            <g transform="translate(446 67) scale(.98)">
              <PaperStamp id={id} design={design} />
            </g>
          )}
          <g fill={foil}>
            {[
              [365, 164],
              [531, 279],
              [design ? 498 : 474, 76],
              [383, 278],
              [535, 117],
              [342, 74],
            ].map(([x, y], i) => (
              <path
                key={i}
                d={glint}
                transform={'translate(' + x + ' ' + y + ') scale(' + (i % 2 ? 1.1 : 0.6) + ')'}
              />
            ))}
          </g>
          <g textAnchor="middle">
            <g fontFamily="Georgia,serif" fill={ink}>
              <text x="446" y="126" fontFamily="Helvetica,sans-serif" fontSize="10.5" letterSpacing="2.8">
                A LITTLE GARDEN
              </text>
              <text x="446" y="196" fontStyle="italic" fontSize="43">
                for
              </text>
              <text x="446" y="249" fontSize={fitCaption(front, 54, 206)}>
                {front}
              </text>
              <path d="M414 285h64" stroke={foil} />
              <text x="446" y="336" fontSize="19" letterSpacing="-.6">
                bloomnote ✳
              </text>
            </g>
          </g>
          <rect
            x="14"
            y="14"
            width="572"
            height="372"
            fill="none"
            stroke={theme?.foil ?? '#d2a65e'}
            strokeWidth="1.5"
          />
        </>
      ) : (
        <>
          <path
            d="M315 56V344M346 263H552M346 310H552M346 357H552"
            stroke="#bfac8c"
            fill="none"
            strokeWidth="1.4"
          />
          <g fontFamily="Georgia, serif" fill={ink}>
            <text x="44" y="70" fontSize={fitCaption(greeting, 29, 248)} fontStyle="italic">
              {greeting}
            </text>
            <text fontSize="22" x="44" y="125">
              I grew you something.
            </text>
            <text fontSize="22" x="44" y="162">
              I hope these flowers
            </text>
            <text x="44" y="194" fontSize="22">
              make your day.
            </text>
            <text x="44" y="243" fontStyle="italic" fontSize={fitCaption(signature, 25, 248)}>
              {signature}
            </text>
            <text x="44" y="356" fontSize="20" letterSpacing="-.7">
              bloomnote ✳
            </text>
          </g>
          {design && <use href={'#' + id + 'motif'} transform="translate(258 349) rotate(15) scale(.68)" />}
          <g transform="translate(221 320) rotate(53) scale(.7)">
            <Clover x={0} y={80} r={-52} />
            <Clover x={0} y={88} r={58} c={0} />
            <path d="M0 0V90" stroke={ink} strokeWidth="2" />
            <ArtFlower garden={garden} index={0} />
          </g>
          {code ? (
            <g transform="translate(370 33)">
              <rect
                width="160"
                height="160"
                fill="#fffef9"
                stroke="#ba9160"
                strokeWidth="2"
                strokeDasharray="3 4"
              />
              <path
                transform={`scale(${160 / (code.size + 10)}) translate(5 5)`}
                fill="#1c382d"
                shapeRendering="crispEdges"
                d={code.cells}
              />
              <text
                fontFamily="Helvetica,sans-serif"
                x="80"
                y="189"
                textAnchor="middle"
                fill={ink}
                fontSize="12"
                letterSpacing="1.4"
              >
                SCAN TO OPEN
              </text>
            </g>
          ) : (
            <g transform="translate(504 93) rotate(6)">
              <rect
                x="-45"
                y="-54"
                width="90"
                height="108"
                fill={theme?.paper[1] ?? '#d9e1c5'}
                stroke={theme?.foil ?? '#a3b39a'}
                strokeWidth="6"
                strokeDasharray="4 5"
              />
              <ArtFlower garden={garden} index={1} />
            </g>
          )}
        </>
      )}
    </svg>
  )
}
