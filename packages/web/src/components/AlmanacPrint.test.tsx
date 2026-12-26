import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import AlmanacPrint, { skies } from './AlmanacPrint'
const data = {
  month: 'September',
  year: 2025,
  gardens: 1,
  waterings: 8,
  feelings: 2,
  secret: 'private',
  to: 'Ravi',
  id: 'AbCdEf',
  message: 'private',
}
it.each(skies.map((s, i) => [i, s.name] as const))(
  'keeps the %i %s print anonymous, including its accessible name',
  (theme) => {
    const print = (show: boolean) =>
      renderToStaticMarkup(<AlmanacPrint data={data} theme={theme} show={show} />)
    const visible = print(true)
    expect(visible).toContain('September 2025, 1 garden, 8 waterings, 2 feelings')
    const hidden = print(false)
    expect(hidden).not.toMatch(/watering|feeling|1 garden/i)
    for (const svg of [visible, hidden]) {
      expect(svg).not.toMatch(/private|AbCdEf|Ravi|\/g\/|<image|<script/)
      expect(svg).toContain('width="960" height="1200"')
      const ids = Array.from(svg.matchAll(/ id="([^"]+)"/g), (m) => m[1])
      expect(new Set(ids).size).toBe(ids.length)
      for (const match of svg.matchAll(/url\(#([^)]+)\)/g)) expect(ids).toContain(match[1])
    }
  },
)
it('changes the botanical artwork with the month, even when counts are hidden', () => {
  const print = (month: string) =>
    renderToStaticMarkup(<AlmanacPrint data={{ ...data, month }} theme={0} show={false} />).replaceAll(
      month,
      '',
    )
  expect(print('January')).not.toBe(print('September'))
})
