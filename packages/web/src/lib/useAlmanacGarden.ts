import { useEffect, useState } from 'react'
import { fetchGarden } from '../garden'
import { almanacDetail, type AlmanacGarden } from './almanac'

type Detail = ReturnType<typeof almanacDetail> | { status: 'error' }

export function useAlmanacGarden({ id, flowers }: AlmanacGarden) {
  const [attempt, retryCount] = useState(0)
  const [result, setResult] = useState<{ id: string; attempt: number; detail: Detail }>()
  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => {
      controller.abort()
      setResult({ id, attempt, detail: { status: 'error' } })
    }, 10000)
    void fetchGarden(id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ id, attempt, detail: almanacDetail(data) })
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ id, attempt, detail: { status: 'error' } })
      })
      .finally(() => window.clearTimeout(timeout))
    return () => {
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [id, attempt])
  const detail = result?.id === id && result.attempt === attempt ? result.detail : undefined
  return {
    status: detail?.status ?? ('loading' as const),
    flowers: detail?.status === 'ready' && detail.flowers.length ? detail.flowers : flowers,
    message: detail?.status === 'ready' ? detail.message : '',
    retry: () => retryCount((n) => n + 1),
  }
}
