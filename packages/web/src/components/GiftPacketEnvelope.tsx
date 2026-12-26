import { useId, type CSSProperties } from 'react'
import { drawableFlower, type FlowerSpec } from '../garden'
import { FlowerHead } from './FlowerSVG'
import ClayPaint, { useClayPaint } from './ClayPaint'
import ClayBee from './ClayBee'
import { Sprig, Star, WaxSeal } from './WaxSeal'
import styles from './GiftPacket.module.css'

const stems = [
  [-123, -135, -19],
  [-51, -169, -7],
  [21, -145, 3],
  [95, -180, 12],
  [143, -128, 20],
] as const

export function PacketBunch({ flowers }: { flowers: FlowerSpec[] }) {
  const bunch = flowers.slice(0, stems.length)
  const offset = Math.floor((stems.length - bunch.length) / 2)
  return (
    <g className={styles.bunch}>
      {bunch.map((spec, i) => {
        const flower = drawableFlower(spec)
        const [x, y, a] = stems[i + offset]!
        return (
          <g key={i} transform={`translate(${bunch.length % 2 === 0 ? 347 : 300} 206)`}>
            <g className={styles.stem} style={{ '--stem-delay': `${470 + i * 36}ms` } as CSSProperties}>
              <path
                d={`M0 82 Q${x * 0.2} ${y * 0.55} ${x} ${y}`}
                stroke={flower.stemColor}
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M0 0Q-35 1-43-30Q-13-26 0 0Z"
                transform={`translate(${x * 0.57} ${y * 0.6}) scale(${i % 2 ? -1 : 1} 1)`}
                fill={flower.stemColor}
              />
              <g transform={`translate(${x} ${y}) rotate(${a}) scale(1.07) translate(-44 -44)`}>
                <FlowerHead flower={flower} size={88} />
              </g>
            </g>
          </g>
        )
      })}
    </g>
  )
}

type Post = { flowers: FlowerSpec[]; playful: boolean }

function DeliverySprigs() {
  const { id, paint } = useClayPaint()
  return (
    <g className={styles.trimmings}>
      <ClayPaint id={id} colors={{ sage: '#98bd77', mint: '#bbcf80', bud: '#ffac9b' }} />
      {[1, -1].map((side) => (
        <g key={side} transform={side === 1 ? 'translate(30 4)' : 'translate(581 214) scale(-.82 .82)'}>
          <path d="M105 134Q34 118 32 10Q105 47 105 134" fill={paint('sage')} />
          <path d="M92 164Q7 161-5 79Q66 91 92 164" fill={paint('mint')} />
          <path d="M88 123Q68 85 45 39M70 154Q29 127 11 100" stroke="#536f3e" strokeWidth="3" opacity=".56" />
          <path d="M146 93Q130 56 101 46" stroke="#819554" strokeWidth="5" />
          <ellipse cx="97" cy="39" rx="14" ry="19" transform="rotate(-40 97 39)" fill={paint('bud')} />
        </g>
      ))}
      <path
        d="M468 16C496 5 518 30 534 33C560 39 562 9 547 12C524 17 550 56 581 49"
        stroke="#96723e"
        strokeDasharray="4 7"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g color="#ebb043">
        <Star x={28} y={60} r={11} />
        <Star x={14} y={46} r={5} />
        <Star x={570} y={200} r={10} />
      </g>
    </g>
  )
}

function TuckedFlowers({ flowers, playful }: Post) {
  const { id, paint } = useClayPaint()
  const bunch = flowers.slice(0, 5)
  const spacing = bunch.length > 3 ? 84 : 108
  return (
    <g className={styles.trimmings} data-tucked="">
      <ClayPaint id={id} colors={{ leaf: '#93b86d' }} />
      {[1, -1].map((side) => (
        <g key={side} transform={`translate(300 0) scale(${side} 1)`}>
          <path d="M-87 112Q-153 102-194-24Q-91-7-87 112" fill={paint('leaf')} />
          <path d="M-117 80Q-196 110-238 25Q-170 18-117 80" fill={paint('leaf')} />
          <path
            d="M-108 80Q-153 10-179-9M-146 70Q-191 40-218 34"
            stroke="#486442"
            strokeWidth="3"
            opacity=".5"
          />
        </g>
      ))}
      {bunch.map((flower, i) => {
        const offset = i - (bunch.length - 1) / 2
        const x = 300 + spacing * offset
        const y = 7 + 18 * Math.abs(offset) + (i % 2 ? 0 : 10)
        const size = (bunch.length > 3 ? 133 : 172) - Math.abs(offset) * 16
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${offset * 13})`}>
            <path d="M0 0V105" stroke={flower.stemColor} strokeWidth="7" />
            <g transform={`translate(${-size / 2} ${-size / 2})`}>
              <FlowerHead flower={flower} size={size} />
            </g>
          </g>
        )
      })}
      {playful && (
        <g color="#e3a444">
          <Star x={98} y={-23} r={13} />
          <Star x={80} y={-8} r={6} />
          <Star x={498} y={-8} r={9} />
        </g>
      )}
    </g>
  )
}

export default function GiftPacketEnvelope({
  flowers,
  post,
  to,
  playful,
}: {
  flowers: FlowerSpec[]
  post?: FlowerSpec[] | undefined
  to: string
  playful: boolean
}) {
  const id = 'packet' + useId().replace(/:/g, '')
  const pink = playful
  const seam = pink ? '#c67e75' : '#c7aa77'
  return (
    <span className={styles.picture} aria-hidden="true" data-finish={post && playful}>
      <span className={styles.light} />
      <span className={styles.envelope}>
        <svg viewBox={post ? '0 -88 600 492' : '0 0 600 406'} fill="none" focusable="false">
          <defs>
            <linearGradient id={id + '-lining'} x2=".15" y2="1">
              <stop stopColor="#183a3b" />
              <stop offset="1" stopColor="#719075" />
            </linearGradient>
            <linearGradient id={id + '-shell'} x1=".2" y1="0" x2=".7" y2="1">
              <stop stopColor={pink ? '#ffdfcf' : '#fffdfa'} />
              <stop offset=".6" stopColor={pink ? '#f6b9ac' : '#eee4cc'} />
              <stop offset="1" stopColor={pink ? '#e39894' : '#dfd0b4'} />
            </linearGradient>
            <linearGradient id={id + '-flap'} x1=".18" y1="0" x2=".8" y2="1">
              <stop stopColor={pink ? '#ffe6d8' : '#fffef5'} />
              <stop offset=".58" stopColor={pink ? '#ffcebd' : '#faf4e4'} />
              <stop offset="1" stopColor={pink ? '#f1aca9' : '#f3e9ce'} />
            </linearGradient>
            <pattern width="58" height="31" patternUnits="userSpaceOnUse" id={id + '-grain'}>
              {Array.from({ length: 50 }, (_, i) => (
                <circle
                  key={i}
                  r=".62"
                  cx={(i * 13.13) % 58}
                  cy={(1 + Math.cos(i * 36.12)) * 15}
                  fill="#704a22"
                  opacity=".11"
                />
              ))}
            </pattern>
          </defs>
          <g className={styles.body}>
            {post && <TuckedFlowers flowers={post} playful={playful} />}
            {!post && playful && <DeliverySprigs />}
            <g className={styles.back}>
              <rect x="51" y="65" rx="7" width="498" height="304" fill={`url(#${id}-lining)`} />
              {(!post || pink) && (
                <g color="#ffe9bb">
                  {(
                    [
                      [106, 94, 6],
                      [141, 151, 3],
                      [218, 90, 4],
                      [489, 92, 4],
                      [436, 149, 5],
                      [324, 113, 5],
                    ] as const
                  ).map(([x, y, r]) => (
                    <Star key={x} x={x} y={y} r={r} />
                  ))}
                </g>
              )}
              <path
                d="M51 65H549L316 218Q300 230 284 218Z"
                fill={`url(#${id}-lining)`}
                className={styles.flapInner}
              />
            </g>
            <PacketBunch flowers={flowers} />
            {playful && flowers.length > 0 && (
              <g className={styles.escape}>
                {[-223, -150, -75, 59, 145, 224].map((x, i) => (
                  <g key={x} transform={`translate(${300 + x * 0.38} 144)`}>
                    <path
                      d="M0 0C-42 -9 -18 -44 0 -26C16 -47 38 -13 0 0"
                      fill={flowers[i % flowers.length]!.petalColors[0]}
                      style={
                        {
                          '--drift': x * 0.73 + 'px',
                          '--rise': -181 + (i % 3) * 36 + 'px',
                          animationDelay: 465 + (i % 3) * 49 + 'ms',
                        } as CSSProperties
                      }
                    />
                  </g>
                ))}
              </g>
            )}
            <g className={styles.front}>
              <path
                d="M51 69L300 228 549 69V362Q549 369 542 369H58Q51 369 51 362Z"
                fill={`url(#${id}-shell)`}
                stroke={pink ? seam : '#d1c3aa'}
              />
              <path
                d="M53 365L280 193Q300 179 320 193L547 365Q546 369 542 369H58Q54 369 53 365Z"
                fill={`url(#${id}-flap)`}
                stroke={pink ? seam : '#d9c8aa'}
              />
              <path d="M63 364L284 199Q300 187 316 199L537 364" stroke="#fff" />
              <path
                d="M51 69L300 228 549 69V362Q549 369 542 369H58Q51 369 51 362Z"
                fill={`url(#${id}-grain)`}
              />
              <g color="#8e976e" opacity=".83">
                <Sprig x={85} y={337} angle={-13} s={0.73} />
                <Sprig x={85} y={337} angle={21} s={0.5} />
                <Sprig x={500} y={347} angle={12} s={0.69} />
                <Sprig x={500} y={347} angle={-30} s={0.48} />
              </g>
            </g>
            <g className={styles.lid}>
              <path
                d="M51 72Q51 65 59 65H541Q549 65 549 72L316 231Q300 243 284 231Z"
                fill={`url(#${id}-flap)`}
                stroke={pink ? seam : '#d1c1a8'}
                strokeWidth="1.3"
              />
              <path
                d="M51 72Q51 65 59 65H541Q549 65 549 72L316 231Q300 243 284 231Z"
                fill={`url(#${id}-grain)`}
              />
              <path
                d="M76 78H524L310 221Q300 227 290 221Z"
                stroke={seam}
                strokeWidth="1.4"
                strokeDasharray="5 5"
              />
              <path d="M79 81H521" stroke="#fffcf6" />
              {post || pink ? (
                <g transform="translate(300 122)" stroke={seam} strokeWidth="2" strokeLinecap="round">
                  <path d="M-84-8Q-56 2-28 2M84-8Q56 2 28 2" />
                  <path d="M0 11C-28-5-9-21 0-7C9-21 28-5 0 11" fill={seam} stroke="none" />
                </g>
              ) : (
                <g color="#af8955">
                  <path d="M304 103a16 16 0 1 0 13 25 16 16 0 0 1-13-25" fill="currentColor" />
                  <Star x={313} y={112} r={5} />
                  <Star x={267} y={126} r={3.4} />
                  <Star x={337} y={126} r={3.4} />
                  <path d="M241 125Q217 122 195 113M362 125Q383 122 405 113" stroke="currentColor" />
                </g>
              )}
            </g>
            <g transform="translate(300 222) scale(1.15)">
              <g className={styles.stamp}>
                <WaxSeal flower={post?.[0]} />
              </g>
            </g>
          </g>
        </svg>
        {!post && playful && (
          <span className={styles.courier}>
            <ClayBee />
          </span>
        )}
        <span className={styles.tag}>
          for <bdi>{to}</bdi>
        </span>
      </span>
    </span>
  )
}
