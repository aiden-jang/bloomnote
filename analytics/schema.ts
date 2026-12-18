// Shared browser/Worker contract. Dynamic path segments never enter an event.
export const APP = 'bloomnote'
export const HOST = 'bloomnote.aidenjang.com'
export const PAGES = ['composer', 'garden', 'mine', 'other', 'privacy', 'terms'] as const
export type Page = (typeof PAGES)[number]
export type AnalyticsEvent = { name: 'page_view'; page: Page }
const exact: Record<string, Page> = {
  '/': 'composer',
  '/mine': 'mine',
  '/privacy': 'privacy',
  '/terms': 'terms',
}
export function pageForPath(pathname: string): Page {
  const path = pathname.split(/[?#]/)[0] ?? ''
  if (Object.prototype.hasOwnProperty.call(exact, path)) return exact[path]!
  return path.startsWith('/g/') || path.startsWith('/r/') ? 'garden' : 'other'
}
export function isAnalyticsEvent(value: unknown): value is AnalyticsEvent {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const event = value as Record<string, unknown>
  const keys = Object.keys(event)
  return (
    event.name === 'page_view' &&
    keys.length === 2 &&
    keys.includes('page') &&
    typeof event.page === 'string' &&
    (PAGES as readonly string[]).includes(event.page)
  )
}

export const PRODUCT_EVENTS = [
  'composer_opened',
  'garden_generated',
  'garden_error',
  'garden_canceled',
  'garden_rerolled',
  'share_link_copied',
  'share_link_shared',
  'card_downloaded',
  'make_another',
  'garden_opened',
  'garden_bloomed',
  'garden_reshared',
  'reply_started',
] as const
