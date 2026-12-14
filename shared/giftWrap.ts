export interface GiftWrap {
  paper: number
  ribbon: number
  seal: number
  cover: number
}

// The unfurler and the recipient must agree on whether a link is decorated.
export function readGiftWrap(search: string): GiftWrap | null {
  const values = new URLSearchParams(search).getAll('wrap')
  const code = values[0]
  if (values.length !== 1 || !code || !/^[012]{3}[01]$/.test(code)) return null
  return { paper: Number(code[0]), ribbon: Number(code[1]), seal: Number(code[2]), cover: Number(code[3]) }
}
