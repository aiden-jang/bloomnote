import type { Constellation } from './constellations'

const layouts: [number, number][][] = [
  [[50, 44]],
  [
    [27, 60],
    [74, 25],
  ],
  [
    [50, 26],
    [20, 74],
    [80, 62],
  ],
  [
    [51, 35],
    [23, 77],
    [17, 18],
    [81, 55],
  ],
  [
    [47, 40],
    [25, 79],
    [19, 19],
    [75, 14],
    [82, 67],
  ],
]

function starId(thread: Constellation) {
  return thread.kind + ':' + thread.key
}

export function starPage(threads: Constellation[], selected: string | null) {
  if (!threads.length) return null
  const size = layouts.length
  const pages = Math.ceil(threads.length / size)
  const index = Math.max(
    0,
    threads.findIndex((thread) => starId(thread) === selected),
  )
  const page = Math.floor(index / size)
  const visible = threads.slice(page * size, (page + 1) * size)
  const points = layouts[visible.length - 1]!
  const stars = visible.map((thread, i) => {
    const [x, y] = points[i]!
    return { ...thread, id: starId(thread), x, y }
  })
  const lines = stars.flatMap((start, i) =>
    stars
      .slice(i + 1)
      .filter((end) => start.entryIds.some((id) => end.entryIds.includes(id)))
      .map((end) => ({ start, end })),
  )
  const first = (step: number) => starId(threads[((page + step + pages) % pages) * size]!)
  return {
    stars,
    lines,
    active: stars[index % size]!,
    page: page + 1,
    pages,
    previous: first(-1),
    next: first(1),
  }
}
