import type { FlowerSpec } from '../garden'
import { occasionTone } from './occasions'
import type { RitualTime } from './rituals'
import { mixHex } from './scene'

interface ForecastProfile {
  flowers: [string, string, string]
  tone: string
  palette: string
  shape: string
  colors: [string, string, string]
}

export interface GardenForecast extends ForecastProfile {
  light: string
  time: RitualTime
  quiet: boolean
  detailLevel: 1 | 2 | 3
  detailCopy: string
}

const PROFILES = {
  tender: {
    flowers: ['Cosmos', 'Dahlia', 'Rose'],
    tone: 'soft & close',
    palette: 'blush, ivory, and washed lavender',
    shape: 'small rounded blooms',
    colors: ['#e8b7bd', '#f5ead8', '#c8bfd7'],
  },
  playful: {
    flowers: ['Cosmos', 'Sunflower', 'Dahlia'],
    tone: 'bright & mischievous',
    palette: 'sunny yellow, coral, and a surprise pop',
    shape: 'mixed, offbeat petals',
    colors: ['#efc85a', '#e98b70', '#d46e91'],
  },
  wistful: {
    flowers: ['Bluebell', 'Hydrangea', 'Bluebell'],
    tone: 'quietly nostalgic',
    palette: 'dusty blue, faded mauve, and sage',
    shape: 'long, bell-like blooms',
    colors: ['#9eb2bf', '#b596a8', '#91a68d'],
  },
  celebratory: {
    flowers: ['Dahlia', 'Sunflower', 'Cosmos'],
    tone: 'big & buoyant',
    palette: 'gold, magenta, and hot orange',
    shape: 'tall, full blooms',
    colors: ['#e5b83e', '#c95b88', '#e67d46'],
  },
  steady: {
    flowers: ['Dahlia', 'Rose', 'Cosmos'],
    tone: 'grounded & reassuring',
    palette: 'forest, terracotta, and deep cream',
    shape: 'calm, even blooms',
    colors: ['#567451', '#bd765b', '#e6d7b8'],
  },
  natural: {
    flowers: ['Cosmos', 'Dahlia', 'Bluebell'],
    tone: 'warm & unforced',
    palette: 'meadow green, cream, and soft rose',
    shape: 'a loose mix of blooms',
    colors: ['#78946a', '#eadfca', '#d99a9f'],
  },
} satisfies Record<string, ForecastProfile>

const DIRECTIONS: Record<string, { profile: ForecastProfile; light: string; time: RitualTime }> = {
  birthday: { profile: PROFILES.celebratory, light: 'bright afternoon light', time: 'afternoon' },
  congrats: { profile: PROFILES.celebratory, light: 'bright afternoon light', time: 'afternoon' },
  anniversary: { profile: PROFILES.tender, light: 'golden-hour light', time: 'evening' },
  'thank-you': { profile: PROFILES.steady, light: 'warm afternoon light', time: 'afternoon' },
  'get-well': { profile: PROFILES.tender, light: 'open-window morning light', time: 'morning' },
  sympathy: { profile: PROFILES.steady, light: 'soft morning light', time: 'morning' },
  'just-because': { profile: PROFILES.natural, light: 'easy sunlit warmth', time: 'afternoon' },
}

export function forecastFlowers({
  flowers,
  colors,
}: Pick<ForecastProfile, 'flowers' | 'colors'>): FlowerSpec[] {
  const [main, first, second] = colors
  const petals = flowers[1] === 'Sunflower' ? [first, main, second] : [second, main, first]
  return flowers.map((name, index) => {
    const color = petals[index]!
    return {
      name,
      meaning: '',
      petalShape: name === 'Bluebell' ? 'bell' : 'round',
      artVersion: 3,
      petalCount: 8,
      stemHeight: [70, 106, 84][index]!,
      stemColor: '#4f774f',
      petalColors: [mixHex(color, '#000000', 0.12), color, mixHex(color, '#ffffff', 0.28)],
      centerColor: name === 'Sunflower' ? '#9b572e' : '#d19d4a',
    }
  })
}

function noteDetail(message: string): Pick<GardenForecast, 'detailLevel' | 'detailCopy'> {
  const note = message.trim()
  const personalSignals = [
    /\b(remember|that time|when we|you always|you still|our first|our last|every time)\b/i,
    /\d/,
    /[“”"']/,
    /[!?]/,
  ].filter((pattern) => pattern.test(note)).length
  const score = note.length >= 130 ? 2 : note.length >= 45 ? 1 : 0
  const detailLevel = Math.min(3, 1 + score + (personalSignals >= 2 ? 1 : 0)) as 1 | 2 | 3
  if (detailLevel === 3) {
    return {
      detailLevel,
      detailCopy: 'These details give the garden its direction.',
    }
  }
  if (detailLevel === 2) {
    return {
      detailLevel,
      detailCopy: 'There’s something to work with here. Add more if you want.',
    }
  }
  return {
    detailLevel,
    detailCopy: 'A memory, place, or habit can help. Short notes work too.',
  }
}

/** A deterministic, local preview of the direction sent to the model, never a fake final result. */
export function gardenForecast(message: string, mood: string, occasion: string): GardenForecast {
  const direction = Object.hasOwn(DIRECTIONS, occasion) ? DIRECTIONS[occasion]! : DIRECTIONS['just-because']!
  const profile = Object.hasOwn(PROFILES, mood) ? PROFILES[mood as keyof typeof PROFILES] : direction.profile
  const quiet = occasionTone(occasion) !== 'ordinary'
  return {
    ...profile,
    light: direction.light,
    time: mood === 'wistful' && !quiet ? 'night' : direction.time,
    quiet,
    ...noteDetail(message),
    ...(quiet ? { detailCopy: 'Your note can stay simple.' } : {}),
  }
}
