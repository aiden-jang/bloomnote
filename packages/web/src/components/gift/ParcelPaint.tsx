const leaf = 'M0 0C-13-10-14-36 1-56C13-42 12-17 0 0Z'
const petal = 'M0 1C-8-4-13-20-10-28Q-9-32-5-30Q-2-35 2-31Q6-34 9-29C15-18 7-5 0 1Z'
const rand = (i: number) => Math.abs(Math.sin(i * 21.7 + 39.4) * 912.148) % 1
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// Each paper uses the same two layers of fibers. One path per layer keeps the texture inexpensive.
function fibers(parity: number) {
  return range(73)
    .map((n) => {
      const i = n * 2 + parity
      const x = ((i * 4.81) % 66).toFixed(1)
      const y = (rand(i) * 66).toFixed(1)
      return `M${x} ${y}l${(rand(i + 3) * 3).toFixed(1)} ${(rand(i + 7) * 2 - 1).toFixed(1)}`
    })
    .join('')
}
const light = fibers(0)
const dark = fibers(1)

type Palette = readonly [string, string, string, string, string]

interface PaintProps {
  id: string
  paper: Palette
  silk: Palette
  wax: Palette
  seal: number
  mini: boolean
}

export default function ParcelPaint({ id, paper: p, silk: s, wax: w, seal, mini }: PaintProps) {
  const u = (k: string) => `url(#${id}${k})`
  const grad = (k: string, colors: string[], x2 = 0, y2 = 1) => (
    <linearGradient id={id + k} x2={x2} y2={y2}>
      {colors.map((c, i) => (
        <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
      ))}
    </linearGradient>
  )
  const rad = (k: string, colors: string[]) => (
    <radialGradient id={id + k} cx=".32" cy=".16" r=".85">
      {colors.map((c, i) => (
        <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
      ))}
    </radialGradient>
  )
  const sheen = [s[0], s[3], s[2], s[1], s[2], s[3], s[2], s[0]]
  return (
    <defs>
      {grad('base', [p[1], p[0], p[2]], 0.44, 1)}
      {grad('pocket', [p[1], p[0], p[1]], 0.12, 1)}
      {grad('flap', [p[0], p[1], p[2]], 0.22, 1)}
      {grad('foil', ['#996128', '#edc783', '#af7942', '#fff1a5', '#c17d33', '#a66b24'], 0.7, 0.36)}
      {grad('band', sheen)}
      {grad('satin', sheen, 1, 0)}
      {grad('loop', [s[1], s[4], s[2], s[1], s[3], s[1], s[0]], 0.8, 0.27)}
      {grad('tail', [s[0], s[3], s[2], s[1], s[2], s[3], s[0]], 0.31, 0.94)}
      {grad('cavity', [s[0], s[0], s[1], s[3], s[1]], 0.08, 0.99)}
      {grad('knot', [s[0], s[3], s[4], s[2], s[1], s[0]], 1, 0.12)}
      {grad('leaf', ['#a6a769', '#667a4a', '#345231', '#27442f'], 0.53, 0.58)}
      {grad('tag', ['#fffef0', '#faf4df', '#f5e6c8'], 0.16, 1)}
      {grad('cosmos', ['#fff5cf', '#ffa78c', '#ee7864', '#9e3b33'], 0.11, 1)}
      {grad('cream', ['#fffdf8', '#fff8d7', '#dfb481'], 0.28, 1)}
      {grad('blue', ['#eee8ff', '#b5acf0', '#5f548a'], 0.12, 1)}
      {grad('emboss', [w[4], w[3], w[2], w[3]], 0.7, 0.7)}
      {rad('rim', [w[4], w[3], w[2], w[1], w[0]])}
      {rad('disc', [w[1], w[2], w[2], w[3]])}
      {range(3).map((i) => (
        <filter
          key={i}
          id={id + 'shadow' + i}
          x="-12%"
          y="-18%"
          width="124%"
          height="136%"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow
            dx={[0.6, 1, 1][i]}
            dy={[1.5, 4, 12][i]}
            stdDeviation={[1.2, 3, 9][i]}
            floodColor={i === 2 ? '#46260f' : '#341b10'}
            floodOpacity={[0.53, 0.34, 0.25][i]}
          />
        </filter>
      ))}
      {!mini && (
        <pattern id={id + 'grain'} width="66" height="66" patternUnits="userSpaceOnUse">
          <path d={light} stroke="#fffdf1" strokeWidth=".72" opacity=".67" fill="none" />
          <path d={dark} stroke={p[4]} strokeWidth=".72" opacity=".28" fill="none" />
        </pattern>
      )}
      <pattern id={id + 'weave'} width="52" height="1.64" patternUnits="userSpaceOnUse">
        <path d="M0 .5H52" stroke="#fff9d2" strokeWidth=".62" opacity=".19" />
      </pattern>
      <g id={id + 'emblem'}>
        {seal === 0 ? (
          <>
            {range(12).map((i) => (
              <ellipse key={i} cy="-15" rx="3.45" ry="9.3" transform={'rotate(' + 30 * i + ')'} />
            ))}
            <circle r="5.5" />
          </>
        ) : seal === 1 ? (
          <>
            {range(20).map((i) => (
              <path
                key={i}
                d={i % 2 ? 'M-1-13L0-20L1-13Z' : 'M-2-13L0-25L2-13Z'}
                transform={'rotate(' + 18 * i + ')'}
              />
            ))}
            <circle r="11" />
          </>
        ) : (
          <>
            <path d="M0-26L4-7L15-15L8-4L24 0L8 4L15 15L4 7L0 26L-4 7L-15 15L-8 4L-24 0L-8-4L-15-15L-4-7Z" />
            {range(4).map((i) => (
              <circle key={i} cx="18" cy="13" r="1.5" transform={'rotate(' + 90 * i + ')'} />
            ))}
          </>
        )}
      </g>
      <g id={id + 'sprig'}>
        <path d={leaf} fill={u('leaf')} />
        <path d="M0 0Q5-31 1-56C13-42 12-17 0 0Z" fill="#e0d888" opacity=".28" />
        <path
          d="M0 0Q5-31 1-56M2-14L-5-24M3-25L-4-36M2-20L8-29M3-33L7-41"
          stroke="#ffeda6"
          opacity=".55"
          strokeWidth=".85"
          fill="none"
        />
      </g>
      <g id={id + 'petal'}>
        <path d={petal} stroke="#805130" strokeWidth=".45" strokeOpacity=".23" />
        <path
          d="M0-4Q-4-15-4-28M2-5Q8-20 6-28M0-6Q2-18 1-29"
          stroke="#6e2b29"
          opacity=".19"
          strokeWidth=".8"
          fill="none"
        />
        <path d="M0-5Q-12-19-8-27" stroke="#fff9ef" opacity=".57" strokeWidth="1.5" fill="none" />
      </g>
      <g id={id + 'pollen'}>
        <circle r="8.7" fill="#854a1e" />
        {range(34).map((i) => (
          <circle
            key={i}
            cx={Math.cos(i * 2.4) * Math.sqrt(i) * 1.42}
            cy={Math.sin(i * 2.4) * Math.sqrt(i) * 1.42}
            fill={i % 4 === 0 ? '#bc6a12' : i % 3 === 1 ? '#fff2ad' : '#ffc24d'}
            r="1.45"
          />
        ))}
      </g>
    </defs>
  )
}
