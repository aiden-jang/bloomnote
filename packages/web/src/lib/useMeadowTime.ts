import { useEffect, useState } from 'react'
import { meadowTime } from './meadow'

export function useMeadowTime() {
  const [time, setTime] = useState(() => meadowTime())
  useEffect(() => {
    let timer: number
    function sync() {
      window.clearTimeout(timer)
      const now = new Date()
      setTime(meadowTime(now))
      const next = new Date(now)
      next.setHours(now.getHours() + 1, 0, 0, 0)
      timer = window.setTimeout(sync, next.getTime() - now.getTime())
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  return time
}
