// Use the writer’s local calendar so the desk never needs location access.
export function deskSeason(date: Date) {
  const month = date.getMonth()
  if (month < 2 || month === 11) return 'winter'
  if (month < 5) return 'spring'
  if (month < 8) return 'summer'
  return 'autumn'
}
