import { safeMeta } from './meta.js'
import { HOST, isAnalyticsEvent, type AnalyticsEvent, type PRODUCT_EVENTS } from './schema.js'

/** No URL, referrer, cookie, account or user content leaves through this transport. */
function canReportAnalytics(): boolean {
  if (typeof window === 'undefined' || window.location.hostname !== HOST) return false
  const privacy = navigator as Navigator & { globalPrivacyControl?: boolean }
  return !privacy.globalPrivacyControl && privacy.doNotTrack !== '1'
}

export function reportAnalytics(event: AnalyticsEvent): void {
  if (isAnalyticsEvent(event)) send('/api/analytics', () => event)
}

export function reportProductEvent(
  name: (typeof PRODUCT_EVENTS)[number],
  meta?: Record<string, string | number | boolean | null>,
): void {
  send('/api/event', () => ({ name, meta: safeMeta(meta) }))
}

function send(path: '/api/analytics' | '/api/event', payload: () => object): void {
  if (!canReportAnalytics()) return
  try {
    void fetch(path, {
      method: 'POST',
      credentials: 'omit',
      mode: 'same-origin',
      referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload()),
      keepalive: true,
    }).catch(() => undefined)
  } catch {
    /* Offline, blocked and unavailable analytics never interrupt the app. */
  }
}
