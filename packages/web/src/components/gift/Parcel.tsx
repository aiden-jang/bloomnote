import { useId, type ReactNode } from 'react'
import { clipText } from '../../lib/graphemes'
import type { WrapDesign } from '../../lib/giftWrap'
import { papers, silks, waxes, stationery } from './stationery'
import ParcelPaint from './ParcelPaint'
import { PaperPrint } from './PaperPrint'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const wax =
  'M-45-4Q-47-17-39-23C-34-28-35-34-26-37S-15-47-4-45C7-43 7-48 16-44C24-42 26-36 31-33Q40-30 41-20C40-11 50-8 45 3C42 11 49 14 41 24C38 27 34 26 31 33Q27 43 16 42C9 42 8 48-3 46Q-14 43-20 43C-29 43-30 35-37 31Q-43 28-43 18C-42 11-50 7-45-4Z'
const star = 'M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8Z'
const flap = 'M31 58Q31 53 36 53H544Q549 53 549 58L310 236Q290 251 270 236Z'
const sides = 'M31 58L290 241L549 58V367Q549 372 543 372H37Q31 372 31 367Z'
const pocket = 'M31 367L260 183Q290 161 320 183L549 367Q549 372 543 372H37Q31 372 31 367Z'
const vine =
  'M0 0Q10-49-10-106M3-25Q-18-32-21-57Q6-42 3-25ZM3-39Q6-62 27-68Q21-45 3-39ZM1-59Q-15-65-24-86Q-2-80 1-59ZM-2-76Q-2-92 11-101Q14-89-2-76ZM-6-93Q-26-104-20-121Q-6-117-6-93Z'
const loop = 'M0 0C-31-17-73-5-94-34C-101-43-97-69-86-74C-62-86-18-39 0-5Z'
const tail = 'M-5-5C-52 4-28 67-72 94L-49 90L-46 115C-1 79-35 43 6 5Z'
const rand = (i: number) => Math.abs(Math.sin(i * 21.7 + 39.4) * 912.148) % 1
const tag = 'M0 0L23-31H166Q171-31 171-26V26Q171 31 166 31H23Z'

interface ParcelProps {
  design?: WrapDesign | undefined
  paper: number
  ribbon: number
  seal: number
  name: string
  mini?: boolean
  motion?: Partial<Record<'body' | 'back' | 'front' | 'lid' | 'flapInner' | 'stamp' | 'trimmings', string>>
  children?: ReactNode
}

export default function Parcel({
  design,
  paper,
  ribbon,
  seal,
  name,
  mini = false,
  motion,
  children,
}: ParcelProps) {
  const id = 'parcel' + useId().replace(/[^a-z0-9]/gi, '')
  const u = (k: string) => `url(#${id}${k})`
  const theme = design && stationery[design]
  const p = theme?.paper ?? papers[paper] ?? papers[0]
  const s = theme?.silk ?? silks[ribbon] ?? silks[0]
  const w = theme?.wax ?? waxes[seal] ?? waxes[0]

  const label = clipText(name.trim() || 'you', 16)
  const silhouette = (x: number, y: number, angle: number, scale: number, side = 1) => (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${side * scale} ${scale})`}>
      <path
        d={vine}
        fill="none"
        stroke="#fffef3"
        opacity=".55"
        transform="translate(1.8 2.7)"
        strokeWidth="1.9"
      />
      <path d={vine} fill="none" stroke={p[3]} opacity=".47" strokeWidth="1.7" />
    </g>
  )
  const sprigLeaf = (x: number, y: number, a: number, scale: number, flip = 1) => (
    <use
      href={'#' + id + 'sprig'}
      transform={`translate(${x} ${y}) rotate(${a}) scale(${flip * scale} ${scale})`}
    />
  )
  const blossom = (x: number, y: number, r: number, palette = 'cosmos', count = 9, a = 0) => (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${r} ${r * 0.89})`}>
      {range(count).map((i) => {
        const angle = (360 * i) / count + 7 * rand(i)
        const sx = 1 - rand(i) * 0.15
        const sy = 0.89 + rand(i + 4) * 0.24
        return (
          <use
            href={'#' + id + 'petal'}
            fill={u(palette)}
            key={i}
            transform={`rotate(${angle}) scale(${sx} ${sy})`}
          />
        )
      })}
      <use href={'#' + id + 'pollen'} />
    </g>
  )
  const accent = (x: number, y: number, size: number, angle: number) => (
    <use href={'#' + id + 'motif'} transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`} />
  )
  const lobe = (flip: number, angle: number, scale: number) => (
    <g transform={`rotate(${angle}) scale(${flip * scale} ${scale})`}>
      <path d={loop} fill={u('loop')} stroke={s[0]} strokeWidth=".5" />
      <path d="M-7-6C-48-18-78-18-92-41Q-96-51-89-59C-75-67-21-25-7-6" fill={u('cavity')} />
      <path d="M-7-6C-48-18-78-18-92-41Q-93-29-67-22Q-42-14-7-6" fill={s[4]} opacity=".28" />
      <path
        d="M-1-1C-28-13-79-8-94-35M-4-8C-30-44-64-81-86-73M-4-5Q-57-54-83-56"
        fill="none"
        stroke={s[4]}
        strokeWidth="1.2"
        opacity=".68"
      />
      <path d="M-5-5Q-44-42-70-46Q-41-44-5-5" fill={s[1]} />
    </g>
  )
  const end = (flip: number, angle: number, scale: number) => (
    <g transform={`rotate(${angle}) scale(${flip * scale} ${scale})`}>
      <path d={tail} fill={u('tail')} stroke={s[1]} strokeWidth=".65" />
      <path
        d="M-6-3C-50 4-26 66-68 92M-45 112C-4 78-36 46 4 4"
        stroke={s[4]}
        fill="none"
        strokeWidth="1"
        opacity=".68"
      />
      <path d="M-5 0C-45 7-22 71-53 89Q-31 69-29 45Q-27 23-5 0" fill={s[4]} opacity=".15" />
    </g>
  )
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      data-parcel={design ?? `${paper}${ribbon}${seal}`}
      viewBox="0 0 580 420"
      width="100%"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', overflow: 'visible' }}
    >
      <ParcelPaint id={id} paper={p} silk={s} wax={w} seal={theme?.seal ?? seal} mini={mini} />
      {design && <PaperPrint design={design} id={id} />}
      <g className={motion?.body}>
        <g className={motion?.back}>
          <rect x="31" y="54" width="518" height="322" rx="6" fill={p[3]} filter={u('shadow2')} />
          <rect
            x="31"
            y="53"
            width="518"
            height="319"
            rx="6"
            fill={u('base')}
            stroke={p[3]}
            strokeOpacity=".42"
          />
          {motion && <path d={flap} fill={u('flap')} className={motion.flapInner} />}
        </g>
        {children}
        <g className={motion?.front}>
          {motion && <path d={sides} fill={u('base')} />}
          {design && <path d={sides} fill={u('print')} />}
          <path d={pocket} fill={u('pocket')} filter={u('shadow0')} />
          {design && <path d={pocket} fill={u('print')} />}
          <path d="M34 367L258 189M546 367L322 189" stroke="#fffef0" strokeWidth="2" opacity=".52" />
          <g className={motion?.lid}>
            <path d={flap} fill={u('flap')} filter={u('shadow1')} />
            {design && <path d={flap} fill={u('print')} />}
            <path
              d="M37 58H543L309 232Q290 245 271 232Z"
              stroke="#fff8e4"
              opacity=".54"
              fill="none"
              strokeWidth="1.55"
            />
            <path d="M61 64H519L304 224Q290 235 276 224Z" stroke={u('foil')} fill="none" strokeWidth="1.35" />
          </g>
          {!design && (
            <g opacity=".78">
              {silhouette(64, 194, 7, 0.68)}
              {silhouette(532, 191, -10, 0.64, -1)}
              {silhouette(285, 195, -18, 1)}
              {silhouette(299, 172, 9, 0.78, -1)}
              {silhouette(77, 300, -18, 0.48)}
              {silhouette(307, 347, -28, 0.47, -1)}
              {silhouette(485, 358, 50, 0.46)}
              {silhouette(102, 354, 59, 0.68)}
            </g>
          )}
          {!mini && <rect x="31" y="53" width="518" height="319" rx="6" fill={u('grain')} opacity=".48" />}
          <g className={motion?.trimmings}>
            <g filter={u('shadow1')}>
              <path
                d="M243 291Q317 195 429 60M257 289Q308 189 360 104M289 240Q330 173 468 139M260 272Q298 187 298 120M340 166Q415 100 497 109M368 125Q386 80 375 42M393 121Q443 90 456 48M340 152Q322 106 339 73"
                fill="none"
                stroke="#435728"
                strokeWidth="2.7"
                strokeLinecap="round"
              />
              {sprigLeaf(315, 197, 80, 1.06)}
              {sprigLeaf(306, 197, -8, 0.96)}
              {sprigLeaf(340, 152, 2, 1.16, -1)}
              {sprigLeaf(352, 158, 76, 1.1)}
              {sprigLeaf(357, 143, 19, 1.36)}
              {sprigLeaf(396, 117, 56, 1.2, -1)}
              {sprigLeaf(414, 111, 90, 1.14)}
              {sprigLeaf(444, 143, 70, 1.13, -1)}
              {sprigLeaf(314, 168, -26, 0.93)}
              {sprigLeaf(383, 102, -4, 0.9)}
              {sprigLeaf(425, 89, 7, 1.08, -1)}
              {sprigLeaf(336, 183, 83, 1)}
              {sprigLeaf(268, 257, -141, 0.74)}
              {design && design !== 'classic' ? (
                <>
                  {blossom(375, 44, 0.36, 'cream', 10)}
                  {blossom(298, 121, 0.38, 'cream', 9)}
                  {blossom(497, 108, 0.49, 'cream', 11)}
                  {blossom(360, 104, 1.04, design === 'lavender' ? 'blue' : 'cream', 11, 8)}
                  {blossom(414, 147, 0.61, 'cream', 9, 29)}
                  {blossom(385, 155, 0.36, 'cream', 7)}
                  {design === 'midnight' ? (
                    <>
                      {blossom(456, 49, 0.6, 'blue', 6)}
                      {blossom(340, 74, 0.55, 'cream', 10)}
                      {blossom(468, 139, 0.65, 'blue', 6)}
                      {blossom(349, 159, 0.65, 'blue', 6)}
                      {accent(414, 84, 1.76, 6)}
                    </>
                  ) : (
                    <>
                      {accent(341, 72, 0.74, -16)}
                      {accent(458, 53, 0.88, 27)}
                      {accent(465, 137, 0.88, 25)}
                      {accent(349, 159, 0.8, -22)}
                      {accent(412, 84, 1.72, 14)}
                    </>
                  )}
                </>
              ) : (
                <>
                  {blossom(375, 44, 0.35, 'cream', 10)}
                  {blossom(456, 49, 0.56, 'cream', 12, 26)}
                  {blossom(298, 121, 0.39, 'blue', 5)}
                  {blossom(340, 74, 0.56, 'blue', 6)}
                  {blossom(497, 108, 0.43, 'cream', 10)}
                  {blossom(468, 139, 0.55, 'blue', 6)}
                  {blossom(360, 104, 1.08, 'cream', 12, 7)}
                  {blossom(413, 83, 1.52, 'cosmos', 9, 22)}
                  {blossom(414, 147, 0.68, 'cream', 11, 29)}
                  {blossom(349, 159, 0.64, 'cosmos', 9, 32)}
                  {blossom(385, 155, 0.38, 'blue', 6)}
                </>
              )}
            </g>
            <g filter={u('shadow0')}>
              <rect x="134" y="52" width="39" height="325" rx="2" fill={u('satin')} />
              <path d="M136 53V375M171 53V375" fill="none" stroke={s[4]} opacity=".66" />
              <rect x="30" y="202" width="520" height="38" rx="2" fill={u('band')} />
              <rect x="30" y="202" width="520" height="38" rx="2" fill={u('weave')} />
              <path d="M31 204H549M31 238H549" fill="none" stroke={s[4]} opacity=".62" />
            </g>
            <g transform="translate(153 220)" filter={u('shadow1')}>
              {end(1, 11, 1.12)}
              {end(-1, -21, 0.96)}
              {lobe(1, 2, 1.07)}
              {lobe(-1, -3, 0.92)}
              <path
                d="M-13-14Q-2-19 13-11Q17-1 11 15Q-5 20-15 10Q-10-3-13-14Z"
                fill={u('knot')}
                filter={u('shadow0')}
              />
              <path
                d="M-12-13Q0-17 11-11M-12 10Q0 17 11 13"
                fill="none"
                stroke={s[4]}
                opacity=".69"
                strokeWidth="1.4"
              />
            </g>
            <g transform="translate(343 279) rotate(10)" filter={u('shadow1')}>
              <path d={tag} fill={u('tag')} stroke="#bb9566" strokeWidth=".8" />
              <path d="M6 0L25-26H166V26H25Z" fill="none" stroke={u('foil')} strokeWidth=".84" />
              <circle cx="18" r="5.2" fill="#4e382c" stroke={u('foil')} strokeWidth="3" />
              <text
                x="94"
                y="7"
                textAnchor="middle"
                fill="#6d4a37"
                fontFamily="Fraunces, Georgia, serif"
                fontStyle="italic"
                fontSize={Math.min(21.5, 182 / (label.length + 3))}
                textLength={label.length > 8 ? 110 : undefined}
                lengthAdjust="spacingAndGlyphs"
              >
                For {label}
              </text>
              <path d={star} fill={u('foil')} transform="translate(154 0) scale(.67)" />
            </g>
            <g filter={u('shadow0')} fill="none" strokeLinecap="round">
              <path
                d="M292 231C338 229 348 249 360 282M292 235Q316 290 360 282"
                stroke="#8d5822"
                strokeWidth="2.25"
              />
              <path
                d="M292 230C338 228 348 248 360 281M292 234Q316 289 360 281"
                stroke="#ffdf8a"
                strokeWidth="1"
              />
            </g>
          </g>
          <g transform="translate(290 221) rotate(-8) scale(1.09)" filter={u('shadow1')}>
            <g className={motion?.stamp}>
              <path d={wax} fill={w[0]} transform="translate(0 3)" />
              <path d={wax} fill={u('rim')} />
              <path
                d="M-42-6Q-45-17-37-21M-32-31Q-25-34-20-35M-10-41Q-5-43 5-41M16-40Q20-39 23-35M-40 17Q-42 24-36 28M38-19Q35-25 31-26"
                fill="none"
                stroke={w[4]}
                strokeWidth="2.6"
                strokeLinecap="round"
                opacity=".8"
              />
              <circle r="35" cy="1" fill={w[4]} stroke={w[3]} strokeWidth="2" />
              <circle r="35" cy="-1" fill={w[0]} />
              <circle r="33" cy="1" fill={u('disc')} />
              <circle r="29" stroke={w[0]} strokeWidth="1.4" fill="none" />
              <circle r="29" cy="-1.1" stroke={w[4]} strokeWidth="1.2" fill="none" />
              <use href={'#' + id + 'emblem'} fill={w[0]} transform="translate(1 2)" />
              <use href={'#' + id + 'emblem'} fill={w[4]} transform="translate(-.25 -.65)" />
              <use href={'#' + id + 'emblem'} fill={u('emboss')} />
              {range(7).map((i) => (
                <path
                  key={i}
                  d="M-.3-33l2 3H-2Z"
                  transform={`rotate(${i * 57 + 12}) scale(.97)`}
                  fill={u('foil')}
                />
              ))}
            </g>
          </g>
          {[
            [90, 119, 0.64],
            [109, 90, 1],
            [73, 135, 0.36],
            [217, 97, 0.55],
            [233, 112, 0.36],
            [469, 185, 0.61],
            [488, 175, 0.37],
            [323, 331, 0.66],
            [219, 337, 0.49],
          ].map(([x, y, z]) => (
            <path key={x} d={star} fill={u('foil')} transform={`translate(${x} ${y}) scale(${z})`} />
          ))}
        </g>
      </g>
    </svg>
  )
}
