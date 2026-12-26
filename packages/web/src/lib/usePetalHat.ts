import { useEffect, useState } from 'react'

export function usePetalHat() {
  const [hat, setHat] = useState(false)
  useEffect(() => {
    if (!hat) return
    const timer = setTimeout(() => setHat(false), 4000)
    return () => clearTimeout(timer)
  }, [hat])
  return { hat, toggleHat: () => setHat((current) => !current) }
}
