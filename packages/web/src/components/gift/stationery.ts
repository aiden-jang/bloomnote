export const papers = [
  ['#ffece3', '#f4cdc1', '#ebb4a6', '#b5695a', '#703628'],
  ['#e6ecdc', '#bfcfba', '#9fbba7', '#60816c', '#293b26'],
  ['#fffef4', '#f3e6cc', '#e4d3ac', '#ba9e67', '#785f36'],
] as const
export const silks = [
  ['#091d17', '#123128', '#275342', '#57806a', '#a4c1a4'],
  ['#3d0917', '#60192a', '#9c4053', '#c96474', '#ffb8ab'],
  ['#71491e', '#956631', '#cb9c59', '#edcd88', '#fff9dc'],
] as const
export const waxes = [
  ['#661612', '#a3281c', '#ce4128', '#ef6846', '#ffb48d'],
  ['#783915', '#a66025', '#dc8a28', '#ffbb47', '#ffe09a'],
  ['#493358', '#705177', '#a07da2', '#c098c7', '#f5d1ef'],
] as const

const cream = ['#9e693e', '#d7af7b', '#ffe7b3', '#fff5d8', '#fffef6'] as const
const ivory = ['#907246', '#c8b78a', '#f5edcf', '#fff9e6', '#fffef9'] as const
const gold = ['#683b1a', '#aa6b28', '#dd9a39', '#ffcf68', '#fff2bd'] as const

// Paper runs light to dark. The folded silk and the wax run shadow to highlight.
export const stationery = {
  strawberry: {
    label: 'Strawberry Milk',
    paper: ['#fff1ed', '#ffc8ce', '#ef9ba9', '#ce6c7c', '#7c3042'],
    silk: cream,
    wax: ['#70152c', '#ae1d3a', '#d63551', '#ff7481', '#ffd5b9'],
    seal: 0,
    ink: '#80354b',
    foil: '#af5959',
  },
  picnic: {
    label: 'Sunday Picnic',
    paper: ['#fff9dc', '#ffe69c', '#f4c264', '#c9822f', '#6b3c20'],
    silk: ['#802f29', '#b44832', '#e76e50', '#ffac78', '#ffe8bc'],
    wax: gold,
    seal: 1,
    ink: '#693f25',
    foil: '#ad592b',
  },
  lavender: {
    label: 'Lavender Letter',
    paper: ['#faf5ff', '#e1d3fa', '#c8b2ed', '#9a7cba', '#4e396a'],
    silk: ['#452858', '#694584', '#9369b8', '#c6a4e5', '#fcedff'],
    wax: waxes[2],
    seal: 0,
    ink: '#543961',
    foil: '#855884',
  },
  midnight: {
    label: 'Midnight Meadow',
    paper: ['#344e79', '#182e55', '#132348', '#101f3b', '#090e21'],
    silk: ['#142650', '#293e6c', '#43649b', '#859fd1', '#d1dcff'],
    wax: gold,
    seal: 2,
    ink: '#fff6db',
    foil: '#ffda84',
  },
  matcha: {
    label: 'Matcha Garden',
    paper: ['#f0f5d7', '#c8daae', '#a9c38d', '#698858', '#37543c'],
    silk: ivory,
    wax: ['#183c2e', '#2f5c3d', '#537f54', '#83b278', '#e2e9ae'],
    seal: 0,
    ink: '#294d38',
    foil: '#567146',
  },
  classic: {
    label: 'Classic Bloomnote',
    paper: papers[2],
    silk: silks[0],
    wax: waxes[0],
    seal: 0,
    ink: '#234938',
    foil: '#a57531',
  },
} as const
