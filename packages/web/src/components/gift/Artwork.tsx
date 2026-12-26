import { useMemo, useState, type ReactElement } from 'react'
import { giftQr } from '../../lib/giftQr'
import { downloadBlob, rasterize } from '../../lib/gardenImage'
import type { StudioProps } from './GiftStudio'
import { Icon, Sheet, Stage, Toggle } from './Primitives'
import { stationery } from './stationery'
import Postcard from './Postcard'
import Story from './Story'

async function vector(art: ReactElement) {
  const { renderToStaticMarkup } = await import('react-dom/server')
  return new Blob([renderToStaticMarkup(art)], { type: 'image/svg+xml;charset=utf-8' })
}

function Save({
  art,
  kind,
  disabled = false,
}: {
  art: ReactElement
  kind: 'story' | 'front' | 'back'
  disabled?: boolean
}) {
  const [state, setState] = useState<'busy' | 'png' | 'svg' | 'error' | null>(null)
  async function save() {
    setState('busy')
    const [width, height] = kind === 'story' ? ([1080, 1920] as const) : ([1800, 1200] as const)
    const file = kind === 'story' ? 'bloomnote-story' : 'bloomnote-postcard-' + kind
    try {
      const blob = await rasterize(art, width, height, 1).catch(() => vector(art))
      const format = blob.type === 'image/png' ? 'png' : 'svg'
      downloadBlob(blob, file + '.' + format)
      setState(format)
    } catch {
      setState('error')
    }
  }
  return (
    <>
      <button
        type="button"
        className="gw-primary"
        disabled={state === 'busy' || disabled}
        onClick={() => void save()}
      >
        {state === 'busy' ? 'Preparing artwork…' : 'Save ' + kind} <Icon kind="save" />
      </button>
      {state && state !== 'busy' && (
        <small className="gw-discreet" role="status">
          {state === 'error'
            ? 'Couldn’t save the artwork. Try again.'
            : state === 'svg'
              ? 'PNG unavailable. Downloading the SVG instead.'
              : 'PNG download started.'}
        </small>
      )}
    </>
  )
}

// A separate image keeps the page's print rules for motion and opacity out of the illustration.
function PrintPair({
  front,
  back,
  disabled,
}: {
  front: ReactElement
  back: ReactElement
  disabled: boolean
}) {
  const [status, setStatus] = useState<'preparing' | 'failed' | null>(null)
  async function print() {
    setStatus('preparing')
    const pages = document.createElement('div')
    pages.className = 'gw-pages'
    const urls: string[] = []
    let timer: number | undefined
    function cleanup() {
      window.clearTimeout(timer)
      window.removeEventListener('afterprint', cleanup)
      pages.remove()
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
    try {
      for (const side of [front, back]) {
        const img = new Image()
        const url = URL.createObjectURL(await vector(side))
        urls.push(url)
        img.src = url
        img.alt = ''
        pages.appendChild(img)
        await img.decode()
      }
      // Safari can return from print() before taking the page snapshot.
      document.body.appendChild(pages)
      window.addEventListener('afterprint', cleanup, { once: true })
      timer = window.setTimeout(cleanup, 60000)
      window.print()
      setStatus(null)
    } catch {
      cleanup()
      setStatus('failed')
    }
  }
  return (
    <>
      <button
        type="button"
        className="gw-extra"
        disabled={status === 'preparing' || disabled}
        onClick={() => void print()}
      >
        {status === 'preparing' ? 'Preparing both sides…' : 'Print both sides'}
      </button>
      {status === 'failed' && (
        <small role="alert">Couldn’t print. Save each side to print it separately.</small>
      )}
    </>
  )
}

export default function Artwork({
  page,
  garden,
  url,
  options,
  update,
}: StudioProps & { page: 'story' | 'print' }) {
  const [zoom, setZoom] = useState(false)
  const { design, sky, showName, signed, qr, back } = options
  const code = useMemo(() => (page === 'print' && qr ? giftQr(url) : null), [page, qr, url])
  const flip = () => update({ back: !back })
  const open = () => setZoom(true)
  const name = garden.to?.trim()
  const story = <Story design={design} garden={garden} sky={sky} signed={showName} />
  const front = <Postcard design={design} garden={garden} back={false} signed={signed} code={null} />
  const reverse = <Postcard key="back" design={design} garden={garden} back signed={signed} code={code} />
  const card = back ? reverse : front
  const failed = qr && !code
  return (
    <section className="gw-desk">
      {page === 'story' ? (
        <>
          <Stage type="story" theme={sky} open={open}>
            <div className="gw-art">
              {story}
              <button type="button" className="gw-surface" aria-label="View full story" onClick={open} />
            </div>
          </Stage>
          <div className="gw-inside">
            <small className="gw-kicker">{design ? stationery[design].label : 'Story'} · 9 × 16</small>
            <h2>
              Pick a <em>sky.</em>
            </h2>
            <p>A little piece of your garden to share.</p>
            <div className="gw-skies" role="group" aria-label="Story lighting">
              {['Sunset', 'Midnight', 'Dawn'].map((title, i) => (
                <button type="button" key={title} aria-pressed={i === sky} onClick={() => update({ sky: i })}>
                  <span aria-hidden="true">
                    <Story design={design} garden={garden} sky={i} signed={false} />
                  </span>
                  {title}
                </button>
              ))}
            </div>
            {name && (
              <Toggle value={showName} onChange={(showName) => update({ showName })}>
                Add “For {name}”
              </Toggle>
            )}
            <Save key={'story' + sky + showName} art={story} kind="story" />
            <small className="gw-discreet">
              <Icon kind="lock" w={14} />
              Your note and garden link stay private.
            </small>
          </div>
        </>
      ) : (
        <>
          <Stage type="print" open={open}>
            <div className="gw-art">
              {card}
              <button type="button" className="gw-surface" aria-label="Turn postcard over" onClick={flip} />
            </div>
            <button type="button" onClick={flip} className="gw-under">
              <Icon kind="flip" w={17} />
              Show {back ? 'front' : 'back'}
            </button>
          </Stage>
          <div className="gw-inside">
            <small className="gw-kicker">{design ? stationery[design].label : 'Postcard'} · 6 × 4 in</small>
            <h2>
              Send it by <em>post.</em>
            </h2>
            <p>Print both sides and tuck it into a gift.</p>
            <div className="gw-pair" role="group" aria-label="Postcard side">
              {['Front', 'Back'].map((title, i) => (
                <button
                  type="button"
                  key={title}
                  aria-pressed={back === Boolean(i)}
                  onClick={() => update({ back: Boolean(i) })}
                >
                  {title}
                </button>
              ))}
            </div>
            <Toggle value={signed} onChange={(signed) => update({ signed })}>
              Include names
            </Toggle>
            <Toggle describedBy="qr-access" value={qr} onChange={(qr) => update({ qr, back: true })}>
              QR code on the back
            </Toggle>
            {failed ? (
              <small id="qr-access" role="alert" className="gw-warning">
                Couldn’t make a QR code. Turn it off to print without one.
              </small>
            ) : (
              <small id="qr-access" className="gw-warning" role="status">
                {qr
                  ? 'Anyone with the code can open your garden, including the note.' +
                    (garden.unlockAt ? ' They can read it before the scheduled opening.' : '')
                  : 'The postcard won’t include a link to your garden.'}
              </small>
            )}
            <Save
              key={'print' + back + qr + signed}
              art={card}
              kind={back ? 'back' : 'front'}
              disabled={failed && back}
            />
            <PrintPair front={front} back={reverse} disabled={failed} />
          </div>
        </>
      )}
      {zoom && (
        <Sheet label="Enlarged artwork" close={() => setZoom(false)}>
          <div className={'gw-magnified gw-view-' + page}>{page === 'story' ? story : card}</div>
        </Sheet>
      )}
    </section>
  )
}
