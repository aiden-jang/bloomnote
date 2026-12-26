import { useEffect, useRef, type ReactNode } from 'react'
import type { FlowerSpec } from '../../garden'
import ClayHead from '../ClayHead'
const line = {
  wrap: 'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C11 3 7 1 5 4S8 9 12 9C13 3 17 1 19 4S16 9 12 9Z',
  message: 'M5 4h14q3 0 3 3v8q0 3-3 3h-9l-6 4v-4q-2 0-2-3V7q0-3 3-3ZM7 9h10M7 13h6',
  story: 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM5 16l4-5 4 4 2-2 4 4M14 6h.1v.1H14Z',
  print: 'M2 5h20v14H2zM12 5v14M15 14h4M15 16h4M17 8h2v2h-2zM5 12l2 2 3-4',
  collection: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  next: 'M3 12h17m-7-7 7 7-7 7',
  save: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  flip: 'M4 9a8.5 8.5 0 0 1 15-2l1 2M20 4v5h-5M20 15a8.5 8.5 0 0 1-15 2l-1-2M4 20v-5h5',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
  zoom: 'M4 10V4h6M20 14v6h-6M14 4h6v6M10 20H4v-6',
  close: 'M6 6l12 12M18 6 6 18',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 1 1 8 0v4',
  share: 'M12 3v12m-5-7 5-5 5 5M5 12H3v9h18v-9h-2',
}
export function Icon({ kind, w = 19 }: { kind: keyof typeof line; w?: number }) {
  return (
    <svg
      width={w}
      height={w}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={line[kind]} />
    </svg>
  )
}
export function Sheet({ children, close, label }: { children: ReactNode; close: () => void; label: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.setAttribute('closedby', 'any')
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog aria-label={label} className="gw-sheet" ref={ref} onCancel={close}>
      <div>
        <button className="gw-close" aria-label="Close preview" onClick={close}>
          <Icon kind="close" />
        </button>
        {children}
      </div>
    </dialog>
  )
}
export function Foliage() {
  return (
    <svg className="gw-dapple" viewBox="0 0 650 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {[
        [17, -55, 27, 1.3],
        [214, -125, 63, 1.45],
        [655, 606, 197, 1.42],
        [662, -60, 10, 0.72],
      ].map(([x, y, r, s], i) => (
        <g
          key={i}
          transform={'translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')'}
          fill="#384b35"
        >
          <path d="M0 -20Q18 104 -52 224" fill="none" stroke="#435336" strokeWidth="4" />
          {[0, 1, 2, 3, 4, 5].map((j) => (
            <path
              key={j}
              d="M0 0C-26 49-8 92 5 115Q39 38 0 0"
              transform={
                'translate(' +
                (5 - j * j * 2.4) +
                ' ' +
                j * 39 +
                ') rotate(' +
                (j % 2 ? 64 : -42) +
                ') scale(' +
                (1.3 - j * 0.07) +
                ')'
              }
            />
          ))}
        </g>
      ))}
    </svg>
  )
}

export function Blossom({ flowers, n = 0, cls = '' }: { flowers: FlowerSpec[]; n?: number; cls?: string }) {
  const flower = flowers[n % flowers.length]
  return flower ? (
    <svg className={cls} aria-hidden="true" viewBox="-45 -45 90 90">
      <ClayHead flower={flower} />
    </svg>
  ) : null
}

export function Toggle({
  children,
  value,
  onChange,
  describedBy,
}: {
  children: ReactNode
  describedBy?: string
  value: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <button
      className="gw-toggle"
      type="button"
      role="switch"
      aria-checked={value}
      aria-describedby={describedBy}
      onClick={() => onChange(!value)}
    >
      <i />
      {children}
    </button>
  )
}
export function Stage({
  children,
  type,
  open,
  flowers = [],
  theme = 0,
}: {
  children: ReactNode
  type: 'wrap' | 'message' | 'story' | 'print'
  open?: () => void
  flowers?: FlowerSpec[]
  theme?: number
}) {
  return (
    <div className={'gw-stage gw-' + type} data-theme={theme}>
      <Foliage />
      {type === 'wrap' && (
        <>
          <Blossom flowers={flowers} cls="gw-loose gw-a" n={3} />
          <Blossom flowers={flowers} cls="gw-loose gw-b" n={0} />
          <Blossom flowers={flowers} cls="gw-loose gw-c" n={4} />
          <i className="gw-petal" />
          <i className="gw-petal gw-petal2" />
        </>
      )}
      {children}
      {open && (
        <button className="gw-zoom" onClick={open} aria-label="Enlarge artwork">
          <Icon kind="zoom" w={18} />
        </button>
      )}
    </div>
  )
}
