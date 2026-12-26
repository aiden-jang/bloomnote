import { describe, expect, it } from 'vitest'
import { PassThrough } from 'node:stream'
import { text } from 'node:stream/consumers'
import { renderToPipeableStream, renderToStaticMarkup as render } from 'react-dom/server'
// Compile the preview with the test module so the first assertion only waits for rendering.
import '../components/RecipientView'
import GiftPacket from '../components/GiftPacket'
import { SecretNote } from '../components/SecretEnvelope'
import ShareCard from '../components/ShareCard'
import FlowerPeek from '../components/FlowerPeek'
import { AuthProvider } from '../auth/AuthContext'
import type { GardenData } from '../garden'

const garden: GardenData = {
  from: 'Alex & Bea',
  to: 'Sam <3',
  message: 'These are my exact words.',
  secret: 'Our private aside.',
  bouquetNote: '',
  flowers: [
    {
      artVersion: 3,
      name: 'Cosmos',
      meaning: 'For the little things.',
      petalColors: ['#b8a0cf', '#cebddf', '#e2d5ec'],
      centerColor: '#d9ac50',
      stemColor: '#78905b',
      petalShape: 'round',
      petalCount: 8,
      stemHeight: 95,
    },
  ],
}
const props = {
  garden,
  gardenId: 'AbCdEf',
  shareUrl: 'https://example.test/g/AbCdEf',
  copied: false,
  shareStatus: null,
  imageStatus: null,
  canShare: false,
  shareError: null,
  isRerolling: false,
  errorText: null,
  statusText: '',
  onShare() {},
  onCopy() {},
  onSaveImage() {},
  onReroll() {},
  onStartOver() {},
}
const gift = (overrides: Partial<Parameters<typeof ShareCard>[0]> = {}) => (
  <AuthProvider>
    <ShareCard {...props} {...overrides} />
  </AuthProvider>
)
const card = (overrides: Partial<Parameters<typeof ShareCard>[0]> = {}) => render(gift(overrides))

describe('ready-to-give presentation', () => {
  it('addresses the gift without revealing the note or secret before opening', async () => {
    // Wait for the lazy preview, then join text separated by React hydration markers.
    const output = new PassThrough()
    const { pipe } = renderToPipeableStream(gift(), {
      onAllReady: () => pipe(output),
      onError: (error) => {
        output.destroy(error instanceof Error ? error : new Error(String(error)))
      },
    })
    const html = (await text(output)).replaceAll('<!-- -->', '')
    expect(html).toContain('for Sam &lt;3')
    expect(html).toContain('from Alex &amp; Bea')
    expect(html).toContain('aria-label="preview the opening"')
    expect(html).toContain('Share the link with')
    expect(html).not.toContain(garden.message)
    expect(html).not.toContain(garden.secret)
    expect(html).toContain('data-recipient-preview="true"')
    expect(html).toContain('data-tucked')
    expect(html).toContain('data-flower-seal')
    expect(html).not.toContain(garden.flowers[0]!.meaning)
    expect(html).not.toContain('data-letter-page="recipient"')
  })

  it('shows the chosen flowers only during opening, without their private meanings', () => {
    const rose = { ...garden.flowers[0]!, name: 'Rose' }
    const packet = (opening: boolean) =>
      render(<GiftPacket from="" count={1} opening={opening} onOpen={() => {}} flowers={[rose]} />)
    const sealed = packet(false)
    expect(sealed).toContain('1 flower, chosen for you.')
    expect(sealed).not.toContain('data-clay="rose"')
    const opening = packet(true)
    expect(opening).toContain('disabled=""')
    expect(opening).toContain('data-clay="rose"')
    expect(opening).not.toContain(rose.meaning)
  })

  it('keeps the aside out of the markup and scopes every seal to its own note', () => {
    const html = render(
      <>
        <SecretNote secret="Do not print this." />
        <SecretNote secret="Stay folded." />
      </>,
    )
    expect(html).not.toContain('Do not print this.')
    expect(html).not.toContain('Stay folded.')
    expect(html.match(/aria-expanded="false"/g)).toHaveLength(2)
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id)
    expect(new Set(ids).size).toBe(ids.length)
    const controls = [...html.matchAll(/aria-controls="([^"]+)"/g)].map(([, id]) => id)
    expect(new Set(controls).size).toBe(2)
    for (const id of controls) expect(ids).toContain(id)
  })

  it('offers the available sharing action and retains a manually selectable link after failure', () => {
    const fallback = card({ shareError: 'Couldn’t copy the link.' })
    expect(fallback).toContain('role="alert"')
    expect(fallback).toContain('readonly=""')
    expect(fallback).toContain(`value="${props.shareUrl}"`)
    expect(fallback).toContain('copy link')
    expect(fallback).not.toContain('>share garden<')
    const native = card({ canShare: true })
    expect(native).toContain('>share garden<')
    expect(native).toContain('>copy link<')
    expect(native).toContain('aria-describedby="link-access"')
    expect(native).toContain('Anyone with it can read the note and its secret.')
  })

  it('distinguishes a scheduled recipient link from the sender’s available preview', () => {
    const html = card({ garden: { ...garden, unlockAt: '2030-06-10T12:00:00Z' } })
    expect(html).toContain('opens later')
    expect(html).toContain('Their link opens')
    expect(html).toContain('2030')
    expect(html).toContain('You can preview the opening now.')
    expect(html).toContain(`href="${props.shareUrl}"`)
  })

  it('withholds the previous link during a reroll and restores it on failure', () => {
    const html = card({ isRerolling: true, statusText: 'choosing different flowers…' })
    expect(html).toContain('role="status"')
    expect(html).toContain('choosing different flowers…')
    expect(html).not.toContain('data-recipient-preview')
    expect(html).not.toContain(props.shareUrl)
    expect(card({ errorText: 'Your previous garden is still available.' })).toContain(
      `value="${props.shareUrl}"`,
    )
  })

  it('makes a preview flower informational even when an identifier is supplied', () => {
    const html = render(
      <FlowerPeek
        flower={garden.flowers[0]!}
        index={0}
        journalGardenId="AbCdEf"
        readOnly
        onClose={() => {}}
      />,
    )
    expect(html).toContain('For the little things.')
    expect(html).toContain('Close flower meaning')
    expect(html).not.toContain('keep in my flower journal')
    expect(html).not.toContain('share this flower')
    expect(html).not.toContain('save a pressed-flower card')
  })
})
