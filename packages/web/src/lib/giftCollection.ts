import { isShortId, type GardenData } from '../garden'

type Summary = Pick<GardenData, 'to' | 'createdAt'>
type Sent = Summary & { id: string }
const dateLabel = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

export function giftCollection(sent: Sent[], current?: { id: string; garden: Summary }, query = '') {
  const needle = query.trim().toLocaleLowerCase()
  const seen = new Set<string>()
  const gifts: { id: string; name: string; date: string | null }[] = []

  function add(id: string, { to, createdAt }: Summary) {
    if (!isShortId(id) || seen.has(id)) return
    seen.add(id)
    const name = (typeof to === 'string' && to.trim()) || 'you'
    if (!name.toLocaleLowerCase().includes(needle)) return
    const timestamp = Date.parse(createdAt ?? '')
    gifts.push({ id, name, date: Number.isFinite(timestamp) ? dateLabel.format(timestamp) : null })
  }

  if (current && !sent.some(({ id }) => id === current.id)) add(current.id, current.garden)
  for (const item of sent) add(item.id, item)
  return gifts
}
