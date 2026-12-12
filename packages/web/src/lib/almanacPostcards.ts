export function postcardSeason(date: Date) {
  const month = date.getMonth()
  if (month < 2 || month === 11) return 'Winter'
  if (month < 5) return 'Spring'
  if (month < 8) return 'Summer'
  return 'Autumn'
}

export function postcardSwipe(dx: number, dy: number) {
  if (Math.abs(dx) < 36 || Math.abs(dx) <= Math.abs(dy)) return 0
  return dx < 0 ? 1 : -1
}
