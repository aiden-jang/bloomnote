// The sender encodes the PNG before uploading it to the Worker.
export const MAX_OG_BYTES = 400 * 1024

export function giftPreviewPath(paper: number, ribbon: number, seal: number): string {
  return `/gift-wrap/${paper}${ribbon}${seal}.png`
}
