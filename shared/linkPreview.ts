import type { GiftWrap } from './giftWrap.js'

// The sender encodes the PNG before uploading it to the Worker.
export const MAX_OG_BYTES = 400 * 1024

export function giftPreviewPath({ paper, ribbon, seal, design }: Omit<GiftWrap, 'cover'>): string {
  return `/gift-wrap/${design ?? `${paper}${ribbon}${seal}`}.png`
}
