import { readGiftWrap, type GiftWrap } from '../../../../shared/giftWrap'
export { readGiftWrap, type GiftWrap }
export { wrapDesigns, type WrapDesign } from '../../../../shared/giftWrap'

// A repeatable starting palette for older gifts, with no extra record of private links.
export function materialsFor(id: string): GiftWrap {
  const tone = Array.from(id).reduce((value, c) => (value * 2 + c.charCodeAt(0)) % 3, 0)
  return { paper: tone, ribbon: tone, seal: tone, cover: 0 }
}

export function wrapCode({ design, paper, ribbon, seal, cover }: GiftWrap): string {
  return design ? design + cover : [paper, ribbon, seal, cover].join('')
}

export function wrapLink(base: string, wrap: GiftWrap): string {
  return base + '?wrap=' + wrapCode(wrap)
}

export function postcardLink(id: string, search: string): string {
  const wrap = readGiftWrap(search)
  return '/mine?gift=print' + (wrap ? '&wrap=' + wrapCode(wrap) : '') + '#' + id
}
