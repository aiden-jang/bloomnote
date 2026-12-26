import { useId } from 'react'

export function PostBloom() {
  const id = useId()
  return (
    <svg viewBox="-33 -33 66 66" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id} cx=".32" cy=".19" r=".88">
          <stop stopColor="#ffe2d9" />
          <stop offset=".58" stopColor="#ff9fae" />
          <stop offset="1" stopColor="#df5b76" />
        </radialGradient>
        <radialGradient id={id + '-gold'} cx=".32" cy=".19" r=".88">
          <stop stopColor="#fff2ad" />
          <stop offset=".58" stopColor="#ffc744" />
          <stop offset="1" stopColor="#d87c1e" />
        </radialGradient>
      </defs>
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <ellipse key={angle} cy="-15" rx="11" ry="15.5" transform={`rotate(${angle})`} fill={`url(#${id})`} />
      ))}
      <circle r="10" fill={`url(#${id}-gold)`} />
    </svg>
  )
}

export default function PaperFlower() {
  return (
    <svg viewBox="0 0 126 86" aria-hidden="true" focusable="false">
      <g transform="rotate(8 91 42)">
        <rect
          x="62"
          y="8"
          width="57"
          height="68"
          fill="var(--letter-backing)"
          stroke="var(--letter-backing)"
          strokeWidth="6"
          strokeDasharray="4 3"
        />
        <rect x="67" y="13" width="47" height="58" fill="#fff0d9" />
        <path d="M91 61Q91 44 87 36" stroke="#587754" strokeWidth="3" fill="none" />
        <path d="M90 55Q76 55 75 46Q87 45 90 55M91 60Q106 60 107 50Q95 50 91 60" fill="#79a063" />
        <svg x="69" y="15" width="39" height="39">
          <PostBloom />
        </svg>
      </g>
      <g stroke="#a76463" fill="none" opacity=".55" strokeWidth="1.2">
        <circle cx="52" cy="50" r="18" />
        <circle cx="52" cy="50" r="14" />
        <path d="M4 45q9-6 17-2t15 0M4 51q9-6 17-2t15 0M4 57q9-6 17-2t15 0" />
      </g>
      <path d="M52 55C35 45 51 39 52 48C54 39 68 45 52 55" fill="#a76463" opacity=".53" />
    </svg>
  )
}
