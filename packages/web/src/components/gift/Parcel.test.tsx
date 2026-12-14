import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup as render } from 'react-dom/server'
import Parcel from './Parcel'

describe('gift wrapping art', () => {
  it('keeps the paper, ribbon, seal and recipient tag independent for every gift', () => {
    const blush = render(<Parcel paper={0} ribbon={1} seal={2} name="Sam <3" />)
    expect(blush).toContain('For Sam &lt;3')
    expect(blush).toContain('data-parcel="012"')
    expect(blush).toContain('#f4cdc1')
    expect(blush).toContain('#9c4053')
    expect(blush).toContain('#a07da2')
    const sage = render(<Parcel paper={1} ribbon={2} seal={0} name=" " mini />)
    expect(sage).toContain('For you')
    expect(sage).toContain('data-parcel="120"')
    expect(sage).toContain('#bfcfba')
    expect(sage).toContain('#cb9c59')
    expect(sage).toContain('#ce4128')
    expect(sage).not.toContain('grain')
  })

  it('resolves every paint and symbol reference within its own parcel in a collection', () => {
    const html = render(
      <>
        {[0, 1, 2].map((i) => (
          <Parcel key={i} name="Max" paper={i} ribbon={i} seal={i} mini={i !== 1} />
        ))}
      </>,
    )
    const seen = new Set<string>()
    const svgs = html.match(/<svg[^]*?<\/svg>/g)!
    expect(svgs).toHaveLength(3)
    for (const svg of svgs) {
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id!)
      for (const id of ids) {
        expect(seen.has(id)).toBe(false)
        seen.add(id)
      }
      const references = [...svg.matchAll(/(?:url\(#|href="#)([^")]+)/g)]
      expect(references.length).toBeGreaterThan(0)
      for (const [, ref] of references) expect(ids).toContain(ref)
    }
  })
})
