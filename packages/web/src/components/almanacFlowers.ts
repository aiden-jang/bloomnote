import type { FlowerSpec } from '../garden'
import type { ResponseKind } from '../lib/almanacResponses'
function blossom(name: string, petalColors: FlowerSpec['petalColors'], centerColor = '#d79b44'): FlowerSpec {
  return {
    name,
    petalColors,
    centerColor,
    meaning: '',
    artVersion: 3,
    stemColor: '#567551',
    stemHeight: 90,
    petalCount: 8,
    petalShape: 'round',
  }
}

export const lilac = blossom('Cosmos', ['#a493db', '#c4b2e6', '#dbd1ec'])
export const ivory = blossom('Cosmos', ['#fffceb', '#fffef6', '#ffebce'])
export const specimens: Record<ResponseKind, FlowerSpec> = {
  love: blossom('Dahlia', ['#dc8293', '#efa5b4', '#f3c9ba']),
  joy: blossom('Sunflower', ['#f2b936', '#ffcc53', '#ffe497'], '#9d5a2c'),
  comfort: blossom('Hydrangea', ['#7b9ec3', '#98b4dc', '#c1cce5']),
  hug: blossom('Rose', ['#dc807b', '#ef9f93', '#f8cfb8']),
  water: blossom('Dahlia', ['#885490', '#b876a7', '#d499bd']),
}

export const printedFlowers = [
  blossom('Cosmos', ['#dc7385', '#f8a0a7', '#ffe0c7']),
  specimens.water,
  specimens.joy,
  specimens.hug,
  blossom('Dahlia', ['#d66743', '#f59252', '#ffbc72']),
  lilac,
  specimens.love,
  blossom('Cosmos', ['#e5ae69', '#f3c784', '#ffe5b8']),
  specimens.comfort,
]
