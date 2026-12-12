import { flowerExportHeight } from '../components/FlowerSVG'
import type { FlowerSpec } from '../garden'
import { clipText } from './graphemes'
import type { GardenImageOpts } from './imageCards'
import { Bee, Brand, Grove, Paper, Plant, Sprig, Words, fitCaption } from './KeepsakePaper'
import { occasionTone } from './occasions'

const mid = '#486550'

export default function MeadowImage({
  flowers,
  from,
  to,
  occasion,
  wide = false,
}: GardenImageOpts & { wide?: boolean }) {
  const recipient = clipText(to?.trim() || 'you', 20)
  const sender = from?.trim() ? 'from ' + clipText(from.trim(), 28) : ''
  const bee = occasionTone(occasion) !== 'sensitive'
  if (wide) {
    const line = 'for ' + recipient + '.'
    const size = fitCaption(line, 91, 415)
    return (
      <Paper wide>
        <Brand x={192} y={133} m={0.98} />
        <Words x={95} y={275} align="start" size={85} tracking={-4.9}>
          A garden
        </Words>
        <Words x={93} y={294 + size * 0.86} align="start" size={size} tracking={-size * 0.049} italic>
          {line}
        </Words>
        {sender && (
          <Words
            x={98}
            y={380 + size}
            align="start"
            size={fitCaption(sender, 38, 420)}
            tracking={-0.5}
            fill={mid}
          >
            {sender}
          </Words>
        )}
        {bee && (
          <>
            <path
              d="M470 200C470 141 524 98 562 132S544 188 535 149 575 72 617 75"
              stroke="#836445"
              strokeDasharray="3 10"
              strokeLinecap="round"
              strokeWidth="2.5"
              fill="none"
            />
            <Bee x={653} y={78} s={0.94} />
          </>
        )}
        <Grove x={831} flowers={flowers} setting="link" />
      </Paper>
    )
  }
  const size = fitCaption('A garden for ' + recipient + '.', 103, 916)
  return (
    <Paper>
      <Brand y={126} m={0.96} />
      <Words y={302} size={size} tracking={-size * 0.049}>
        A garden for <tspan fontStyle="italic">{recipient}.</tspan>
      </Words>
      {sender && (
        <Words y={381} size={fitCaption(sender, 46, 848)} italic fill={mid} tracking={-1}>
          {sender}
        </Words>
      )}
      {bee && (
        <>
          <path
            d="M100 505C126 439 204 451 205 480S157 505 163 471 215 413 249 428"
            stroke="#8c7155"
            strokeDasharray="3 11"
            strokeLinecap="round"
            strokeWidth="2.5"
            fill="none"
          />
          <Bee x={286} y={430} />
        </>
      )}
      <Grove x={540} flowers={flowers} setting="single" />
      <Words y={983} size={28} tracking={1} fill={mid} sans>
        A note. With flowers.
      </Words>
    </Paper>
  )
}

export function PressedMeadowFlower({ flower, lines }: { flower: FlowerSpec; lines: string[] }) {
  const name = clipText(flower.name, 30)
  const titleSize = fitCaption(name, 96, 865)
  const lineSize = Math.min(lines.length > 2 ? 34 : 41, ...lines.map((line) => fitCaption(line, 41, 865)))
  const heading = lines.length > 2 ? 745 : 780
  return (
    <Paper pressed>
      <Brand y={121} m={0.92} />
      <ellipse cx="528" cy="476" rx="310" ry="296" fill="url(#glow)" opacity=".7" />
      <Plant
        flower={flower}
        x={563}
        y={651}
        scale={Math.min(3.5, 498 / flowerExportHeight(flower))}
        lean={-6}
      />
      <g transform="translate(555 602) rotate(-9)">
        <path
          d="M-76-20H77L73-15L78-10L74-4L79 3L73 11L77 20H-78L-73 11L-79 7L-73-1L-78-11Z"
          fill="#f4dca7"
          opacity=".83"
        />
        {[-11, 0, 11].map((i) => (
          <path d={`M-74 ${i}h149`} stroke="#cda765" opacity=".38" key={i} />
        ))}
      </g>
      <Words y={heading} size={titleSize} tracking={-titleSize * 0.048} italic>
        {name}
      </Words>
      {lines.map((line, index) => (
        <Words
          key={index}
          y={heading + (lines.length > 2 ? 68 : 84) + index * lineSize * 1.27}
          size={lineSize}
          tracking={-0.95}
        >
          {line}
        </Words>
      ))}
      <Sprig y={986} />
    </Paper>
  )
}
