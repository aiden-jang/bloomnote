import { ritualTime, type RitualTime } from './rituals'

export function meadowTime(now = new Date()): RitualTime {
  return now.getHours() >= 21 ? 'night' : ritualTime(now)
}

// The artwork is a 1200 by 800 scene. Express the frame in percentages but keep the
// flowers at their natural aspect ratio, even when the sky fills a portrait screen.
export function meadowPlacement(index: number, count: number, height: number, aspect: number) {
  const ratio = aspect / 1.5
  const portrait = ratio < 0.65
  const margin = portrait ? 114 : 80
  const left = (margin + ((1200 - 2 * margin) * (index + 0.5)) / count) / 12
  const baseline = [697, 659, 698, 656, 687][index % 5]!
  const depth = [0.95, 1, 0.98, 0.93, 0.94][index % 5]!
  const lean = count === 1 ? 0 : [-6, 3, -3, 4, 8][index % 5]!
  const scale = Math.min((portrait ? 3.08 : 2.48) * depth * Math.min(1.13, ratio), (baseline - 90) / height)
  const width = (80 * scale) / ratio / 12
  const base = baseline / 8
  return { left, width, base, top: base - (height * scale) / 8, lean }
}
