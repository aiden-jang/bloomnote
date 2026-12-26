import { memo, useId } from 'react'
import type { GardenData } from '../../garden'
import type { WrapDesign } from '../../lib/giftWrap'
import { fitCaption } from '../../lib/KeepsakePaper'
import ArtFlower, { artName } from './ArtFlower'
import { StoryFrame } from './PaperPrint'

const moods = [
  {
    sky: ['#373350', '#835373', '#d27a84', '#ffac83', '#ffd896'],
    gold: '#ffda99',
    star: '#fff6c7',
    sun: '#fffbd5',
    light: '#ffb660',
    mist: '#ffa887',
    cloud: '#b65c73',
    edge: '#ffd69b',
    sea: ['#ee9277', '#b16b80', '#704f78', '#34435b', '#172e36'],
    cliff: ['#b96870', '#824866', '#4e3854', '#382f46'],
    grass: '#a97568',
    leaves: ['#355950', '#718753', '#133b39'],
    ink: '#30283e',
  },
  {
    sky: ['#0a1838', '#1a315a', '#305386', '#716ca3', '#ecabaf'],
    gold: '#f5dfbe',
    star: '#ffffdf',
    sun: '#ffffe8',
    light: '#f8f1cf',
    mist: '#9aa3e1',
    cloud: '#3b4a84',
    edge: '#ebbad4',
    sea: ['#786d9b', '#4c6793', '#2d4e7a', '#20385b', '#111c37'],
    cliff: ['#665782', '#484071', '#253559', '#182544'],
    grass: '#5e6681',
    leaves: ['#235161', '#538685', '#19314a'],
    ink: '#101f3d',
  },
  {
    sky: ['#163544', '#31616b', '#759f99', '#ffd589', '#fff4bd'],
    gold: '#ffdf9e',
    star: '#fffee4',
    sun: '#ffffdf',
    light: '#ffcc65',
    mist: '#ffe09a',
    cloud: '#e9ad75',
    edge: '#ffedab',
    sea: ['#f3cc8b', '#77acaa', '#438581', '#275059', '#132e3a'],
    cliff: ['#bd996f', '#807b72', '#436365', '#284451'],
    grass: '#89a168',
    leaves: ['#2a6257', '#89a35e', '#193d3b'],
    ink: '#153441',
  },
] as const
const list = (n: number) => Array.from({ length: n }, (_, i) => i)
const rand = (i: number) => {
  const a = Math.sin(i * 31.71 + 723.44) * 10428.39
  return a - Math.floor(a)
}
const gleam = 'M0 -10 Q.7 -1 6 0Q.7 1 0 10Q-.7 1 -6 0Q-.7 -1 0 -10Z'
const cloud =
  'M-26 9 C21 12 40 -3 68 1Q88 -6 102 1C119 0 121 6 159 6Q132 11 100 9Q78 16 17 15ZM31 -5Q43 -9 62 -7Q44 -6 31 -5ZM132 3Q142 0 157 3Z'
const heads = [
  [0, 13, 449, 0.89, -28],
  [4, 47, 508, 0.86, 7],
  [1, -2, 567, 1.34, -14],
  [2, 95, 543, 1.13, 19],
  [3, 59, 580, 0.68, -22],
  [4, 119, 588, 0.54, 16],
  [4, 360, 421, 0.9, 17],
  [3, 316, 472, 0.86, 16],
  [0, 273, 511, 0.8, -20],
  [2, 351, 543, 1.44, -20],
  [1, 262, 568, 1.07, 13],
  [3, 208, 578, 0.52, 22],
] as const
function Story({
  design,
  garden,
  sky,
  signed,
}: {
  design?: WrapDesign | undefined
  garden: GardenData
  sky: number
  signed: boolean
}) {
  const name = signed ? artName(garden.to) || 'you' : ''
  const id = 'st' + useId().replace(/[^a-z0-9]/gi, '')
  const url = (s: string) => 'url(#' + id + s + ')'
  const m = moods[sky] ?? moods[0]
  const moon = sky === 1
  const sy = moon ? 283 : 319
  return (
    <svg
      data-design={design}
      viewBox="0 0 360 640"
      width="1080"
      height="1920"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={signed ? 'For ' + name : 'Somewhere, a garden blooms.'}
    >
      <defs>
        {['sky', 'sea', 'leaf'].map((key, j) => (
          <linearGradient key={key} id={id + key} x2={j === 2 ? 1 : 0} y2={1}>
            {(j === 0 ? m.sky : j === 1 ? m.sea : m.leaves).map((c, i) => (
              <stop
                key={i}
                offset={
                  j === 0
                    ? [0, 0.48, 0.7, 0.87, 1][i]
                    : j === 1
                      ? [0, 0.16, 0.38, 0.73, 1][i]
                      : [0, 0.42, 1][i]
                }
                stopColor={c}
              />
            ))}
          </linearGradient>
        ))}
        {['glow', 'halo', 'ripple'].map((key, i) => (
          <radialGradient key={key} id={id + key}>
            <stop stopColor={i === 1 ? m.sun : m.light} stopOpacity={i === 1 ? 0.9 : 0.78} />
            <stop offset=".32" stopColor={i === 1 ? m.sun : m.light} stopOpacity={i === 1 ? 0.5 : 0.48} />
            <stop offset="1" stopColor={m.light} stopOpacity="0" />
          </radialGradient>
        ))}
        <linearGradient id={id + 'base'} x2="0" y2="1">
          <stop stopColor={m.ink} stopOpacity="0" />
          <stop offset="1" stopColor="#0b242c" />
        </linearGradient>
        <path id={id + 'leafShape'} d="M0 0Q-14 -29 3 -49 Q14 -26 0 0" fill={url('leaf')} />
      </defs>
      <rect width="360" height="364" fill={url('sky')} />
      <g fill={m.star}>
        {list(115).map((i) => (
          <circle
            key={i}
            cx={rand(i) * 360}
            cy={rand(327 + i) * 280}
            opacity={0.16 + 0.68 * rand(i * 8)}
            r={0.25 + rand(i * 7) * 0.65}
          />
        ))}
        {[
          [36, 80, 0.65],
          [89, 45, 0.41],
          [217, 58, 0.32],
          [320, 124, 0.54],
          [275, 197, 0.55],
          [124, 224, 0.35],
          [54, 190, 0.3],
          [317, 41, 0.29],
        ].map(([x, y, s], i) => (
          <path key={i} d={gleam} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'} />
        ))}
      </g>
      <ellipse
        cx={124}
        cy={sy}
        rx={moon ? 98 : 187}
        ry={moon ? 94 : 128}
        fill={url('glow')}
        opacity={moon ? 0.36 : 0.85}
      />
      <ellipse cx="124" cy={sy} rx="62" ry="62" fill={url('halo')} />
      <g fill={m.sun} transform={'translate(124 ' + sy + ')'}>
        {moon ? <path d="M10 -24A26 26 0 1 0 23 11A22 22 0 0 1 10 -24" /> : <circle r="25" />}
      </g>
      {(
        [
          [404, 201, -0.73, 0.28],
          [-91, 199, 1, 0.26],
          [423, 225, -1.32, 0.64],
          [-63, 229, 1.06, 0.72],
          [-31, 252, 1.35, 0.54],
          [384, 254, -1.23, 0.56],
          [-55, 274, 0.87, 0.72],
          [320, 286, -0.93, 0.52],
          [11, 303, 0.71, 0.64],
          [428, 294, -0.92, 0.71],
        ] as const
      ).map(([x, y, s, o], i) => (
        <g
          key={i}
          transform={'translate(' + x + ' ' + y + ') scale(' + s + ' ' + Math.abs(s) + ')'}
          opacity={o}
        >
          <path d={cloud} fill={m.edge} transform="translate(5 2)" />
          <path d={cloud} fill={m.cloud} />
          <path
            d="M4 14Q75 17 86 12L139 8Q119 14 75 16M32 19L109 17Q92 20 32 19M114 15Q131 12 157 13"
            fill={m.mist}
          />
        </g>
      ))}
      <g fill={m.ink}>
        {[
          [177, 269, 0.72],
          [200, 251, 0.93],
          [216, 273, 0.49],
          [237, 257, 0.56],
          [166, 284, 0.35],
        ].map(([x, y, s], i) => (
          <path
            key={i}
            d="M-10 -4Q-5 -5 0 0Q4 -5 9 -4Q4 -3 0 3Q-3 -2 -10 -4"
            transform={'translate(' + x + ' ' + y + ') scale(' + s + ') rotate(' + (i % 2 ? 9 : -7) + ')'}
          />
        ))}
      </g>
      <path d="M0 314Q16 309 35 327L50 326L76 340L95 341L125 353H360V356H0Z" fill={m.cliff[0]} opacity=".7" />
      <path d="M0 329L32 334L53 344L73 343L100 354H0Z" fill={m.cliff[1]} opacity=".73" />
      <path d="M147 354L170 349L197 335L209 336L240 324L270 336H360V357Z" fill={m.cliff[0]} opacity=".55" />
      <rect y="353" width="360" height="287" fill={url('sea')} />
      <ellipse cx="124" cy="354" rx="93" ry="186" fill={url('ripple')} opacity={moon ? 0.42 : 0.92} />
      <path d="M0 353H360" stroke={m.edge} strokeWidth=".65" />
      {list(130).map((i) => {
        const x = rand(i + 500) * 385 - 26,
          y = 355 + 193 * rand(i - 134),
          w = 6 + rand(449 + i) * 38
        return (
          <path
            key={i}
            opacity={rand(111 + i) * 0.45}
            fill={i % 3 ? m.mist : m.cliff[3]}
            d={'M' + x + ' ' + y + 'q' + w / 2 + ' -1.45 ' + w + ' 0q-' + w / 2 + ' .95 -' + w + ' 0'}
          />
        )
      })}
      {list(78).map((i) => {
        const y = rand(100 + i) ** 1.7 * 180
        const x = 124 + (rand(543 + i) - 0.5) * (38 + y * 0.7)
        return (
          <ellipse
            key={i}
            cx={x}
            cy={355 + y}
            rx={2 + rand(774 + i) * 17}
            ry={0.3 + rand(i + 343) * 1.2}
            opacity={(1 - y / 201) * (0.4 + 0.58 * rand(66 + i))}
            fill={i % 5 ? m.sun : m.light}
          />
        )
      })}
      <g transform="translate(287 313)">
        <path d="M0 -17L-104 -4L-63 -17Z" fill={m.star} opacity=".23" />
        <circle cx="0" cy="-18" r="22" fill={url('halo')} opacity=".8" />
        <path d="M-8 17L-4 -13H4L8 17" fill="#ffe8c1" />
        <path d="M0 -13H4L8 17H2Z" fill={m.cliff[1]} />
        <path d="M-6 -6H5L6 0H-6.5Z" fill="#b44b49" />
        <path d="M-5 -14H5V-22H-5ZM-7 -22L0 -27L7 -22ZM-1 11V5H-4V11Z" fill={m.ink} />
        <path d="M0 -30V-26M-7 -14V-11H7V-14" stroke={m.ink} strokeWidth="1.15" fill="none" />
        <rect x="-3" y="-21" width="6" height="6" rx="1" fill={m.sun} />
        <path d="M-24 18V8L-18 2L-12 9V18Z" fill="#f3c19c" />
        <path d="M-12 9H-3V18H-12ZM-27 9L-18 1H-7L-1 9H-13L-18 4L-24 9Z" fill={m.ink} />
        <rect x="-20" y="10" width="3" height="5" fill={m.star} />
      </g>
      <path
        d="M157 361L181 351L207 349L231 330L257 326L272 324L302 324L327 309L360 295V378L201 363Z"
        fill={m.cliff[1]}
      />
      <path
        d="M159 361L189 358L214 352L236 333L225 350L247 344L246 339L266 330L298 329L326 307L360 295V378L236 365Z"
        fill={m.cliff[2]}
      />
      <path
        d="M219 341L237 325L254 325L265 321L285 321L298 324L327 304L360 299L330 313L301 331L259 328L243 331Z"
        fill={m.grass}
      />
      <path d="M192 364L222 358L245 357L278 340L313 339L333 329L360 324V378Z" fill={m.cliff[3]} />
      <g fill={m.ink}>
        {list(13).map((i) => {
          const x = 312 + i * 4.2,
            h = rand(i + 80) * 16 + 9
          return (
            <path
              key={i}
              transform={'translate(' + x + ' ' + (319 - i * 1.6) + ')'}
              d={'M-5 2L-2 -2H-4L-1 -7L-3 -6L0 -' + h + 'L3 -6L2 -7L4 -1L3 -2L5 2Z'}
            />
          )
        })}
        <path d="M360 374L345 366L317 368L309 374L295 376L252 382L247 389L208 397L271 394L245 398L297 412L328 412L360 426Z" />
      </g>
      <g fill={m.star}>
        {[
          [93, 406, 0.59],
          [144, 383, 0.48],
          [156, 436, 0.75],
          [199, 474, 0.51],
          [228, 424, 0.38],
        ].map(([x, y, s], i) => (
          <path key={i} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'} d={gleam} />
        ))}
      </g>
      <path d="M0 407Q49 447 56 490L116 546Q204 560 246 497L312 470L360 398V640H0Z" fill={m.leaves[2]} />
      <g>
        {list(53).map((i) => {
          const x = i * 7 - 2,
            y = 424 + Math.sin(i * 0.06) * 139 + rand(333 + i) * 40
          return (
            <g
              key={i}
              transform={`translate(${x} ${y + 80}) rotate(${-29 + rand(i) * 58}) scale(${0.77 + 0.5 * rand(i * 7)})`}
            >
              <path d="M0 8 Q-5 -49 1 -108" stroke={m.leaves[1]} strokeWidth="2" fill="none" />
              {list(5).map((j) => (
                <use
                  key={j}
                  href={'#' + id + 'leafShape'}
                  transform={`translate(-1 ${-15 * j}) rotate(${j % 2 ? 57 : -48}) scale(${1 - j * 0.128})`}
                />
              ))}
              <ellipse cy="-108" rx="2.4" ry="4" fill={i % 2 ? '#ffdd99' : '#f1bba1'} />
            </g>
          )
        })}
      </g>
      {heads.map(([k, x, y, s, a], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + s + ')'}>
          <ArtFlower garden={garden} index={k} />
        </g>
      ))}
      <g fill={m.star}>
        {list(33).map((i) => (
          <circle
            key={i}
            cx={rand(195 + i) * 360}
            cy={430 + rand(595 + i) * 154}
            r={0.7 + rand(i + 17) * 1.5}
            opacity={0.4 + 0.45 * rand(i)}
          />
        ))}
      </g>
      <rect y="565" width="360" height="75" fill={url('base')} />
      <g textAnchor="middle" fill="#fff9e8" fontFamily="Georgia,serif">
        {design ? (
          <StoryFrame design={design} id={id} gold={m.gold} />
        ) : (
          <>
            <path d={gleam} transform="translate(180 58) scale(.85)" fill={m.gold} />
            <path d="M132 58H168M192 58H228" stroke={m.gold} strokeWidth=".65" />
          </>
        )}
        {signed ? (
          <text x="180" y="156" fontSize={fitCaption(`For ${name}`, 49, 302)} letterSpacing="-.03em">
            For <tspan fontStyle="italic">{name}</tspan>
          </text>
        ) : (
          <text x="180" y="114" fontSize="44" letterSpacing="-2">
            <tspan x="180">Somewhere,</tspan>
            <tspan x="180" dy="43">
              a garden
            </tspan>
            <tspan x="180" dy="43" fontStyle="italic">
              blooms.
            </tspan>
          </text>
        )}
        <text x="180" y="616" fontSize="19" letterSpacing="-.85">
          bloomnote
        </text>
        <path d={gleam} transform="translate(227 608) scale(.52)" fill={m.gold} />
      </g>
    </svg>
  )
}

export default memo(Story)
