import { useEffect, useState, type RefObject } from 'react'
import { prefersReducedMotion } from './motion'

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  return reduced
}

// Keep the illustration mounted so pausing never resets a bloom or a keyboard selection.
export function useInView(ref: RefObject<Element>, mounted = true) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!mounted || !el) return
    let inView = true
    const sync = () => setVisible(inView && !document.hidden)
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver((entries) => {
            inView = entries[entries.length - 1]?.isIntersecting ?? true
            sync()
          })
    observer?.observe(el)
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [ref, mounted])
  return visible
}
