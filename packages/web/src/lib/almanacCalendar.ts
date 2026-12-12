function monthIndex(date: Date) {
  return date.getFullYear() * 12 + date.getMonth()
}

/** Newest first, so each occupied month opens on its newest garden. */
export function calendarMonth<T extends { date: Date; received: boolean }>(gardens: T[], date: Date) {
  const month = monthIndex(date)
  const days = new Map<number, T[]>()
  let sent = 0
  let received = 0
  let previous: T | undefined
  let next: T | undefined
  for (const garden of gardens) {
    const index = monthIndex(garden.date)
    if (index > month) {
      if (!next || index !== monthIndex(next.date)) next = garden
      continue
    }
    if (index < month) {
      previous = garden
      break
    }
    const day = garden.date.getDate()
    const group = days.get(day)
    if (group) group.push(garden)
    else days.set(day, [garden])
    if (garden.received) received++
    else sent++
  }

  const cursor = new Date(date)
  cursor.setDate(1)
  const offset = cursor.getDay()
  cursor.setMonth(cursor.getMonth() + 1, 0)
  const length = cursor.getDate()
  const cells = Array.from({ length: Math.ceil((length + offset) / 7) * 7 }, (_, i) => {
    const day = i - offset + 1
    return day > 0 && day <= length ? day : null
  })
  return { cells, days, previous, next, sent, received }
}
