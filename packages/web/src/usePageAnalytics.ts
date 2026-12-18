import { useEffect, useRef } from 'react'
import { reportAnalytics } from '../../../analytics/browser.js'
import type { Page } from '../../../analytics/schema.js'

export function usePageAnalytics(page: Page): void {
  const previous = useRef<Page | null>(null)
  useEffect(() => {
    if (previous.current === page) return
    previous.current = page
    reportAnalytics({ name: 'page_view', page })
  }, [page])
}
