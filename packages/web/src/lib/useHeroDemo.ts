import { useCallback, useEffect, useState } from 'react'
import { EXAMPLE_GARDENS } from '../data/exampleGardens'
import { prefersReducedMotion } from './motion'

/** Long enough to be looked at rather than watched. */
const CYCLE_MS = 7000

export function useHeroDemo(showDemo: boolean) {
  const [index, setIndex] = useState(0)
  const [previewId, setPreviewId] = useState<string | null>(null)

  useEffect(() => {
    // Pausing on a pointed-at card matters: without it the plot swaps out from under somebody who
    // deliberately asked to look at one.
    if (!showDemo || previewId || prefersReducedMotion()) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % EXAMPLE_GARDENS.length), CYCLE_MS)
    return () => clearInterval(timer)
  }, [showDemo, previewId])

  const preview = useCallback((id: string | null) => {
    setPreviewId(id)
    if (id === null) return
    const i = EXAMPLE_GARDENS.findIndex((g) => g.id === id)
    if (i >= 0) setIndex(i)
  }, [])

  const demo = showDemo ? EXAMPLE_GARDENS[index % EXAMPLE_GARDENS.length] : undefined
  return { samples: demo?.flowers, activeId: demo?.id, preview }
}
