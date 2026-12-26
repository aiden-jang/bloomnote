import { useEffect, type RefObject } from 'react'

export function useSceneMotion(sceneRef: RefObject<HTMLDivElement>, active: boolean, scroll: boolean) {
  useEffect(() => {
    const el = sceneRef.current
    if (!el || !active) return
    let pointerFrame = 0
    let scrollFrame = 0
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || pointerFrame) return
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0
        const box = el.getBoundingClientRect()
        if (!box.width || !box.height) return
        el.style.setProperty('--px', (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3))
        el.style.setProperty('--py', (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3))
      })
    }
    const clear = () => {
      cancelAnimationFrame(pointerFrame)
      pointerFrame = 0
      el.style.removeProperty('--px')
      el.style.removeProperty('--py')
    }
    const apply = () => {
      scrollFrame = 0
      el.style.setProperty('--scroll-y', window.scrollY + 'px')
    }
    const onScroll = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(apply)
    }
    el.addEventListener('pointermove', move, { passive: true })
    el.addEventListener('pointerleave', clear)
    if (scroll) {
      apply()
      window.addEventListener('scroll', onScroll, { passive: true })
    }
    return () => {
      clear()
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', clear)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(scrollFrame)
      el.style.removeProperty('--scroll-y')
    }
  }, [sceneRef, active, scroll])
}
