import { drawableFlower, type GardenData } from '../../garden'
import { clipText } from '../../lib/graphemes'
import { lilac } from '../almanacFlowers'
import ClayHead from '../ClayHead'

export function artName(value: string | undefined): string {
  return typeof value === 'string' ? clipText(value.trim().replace(/\s+/g, ' '), 16) : ''
}

export default function ArtFlower({ garden, index }: { garden: GardenData; index: number }) {
  const { flowers } = garden
  const flower = Array.isArray(flowers) && flowers.length ? flowers[index % flowers.length] : undefined
  return <ClayHead flower={flower ? drawableFlower(flower) : lilac} />
}
