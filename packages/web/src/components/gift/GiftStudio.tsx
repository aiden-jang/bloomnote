import { useEffect, useRef, useState } from 'react'
import { buildShareUrl, fetchGarden, isShortId, type GardenData } from '../../garden'
import { materialsFor, readGiftWrap, wrapCode, wrapLink, type GiftWrap } from '../../lib/giftWrap'
import { lazyWithReload } from '../../lib/lazyWithReload'
import LetterHeader from '../LetterHeader'
import Collection from './Collection'
import { Icon } from './Primitives'
import { Message, Wrap } from './Wrapping'
import './GiftStudio.css'

const Artwork = lazyWithReload(() => import('./Artwork'))
const tabs = [
  ['wrap', 'Wrap'],
  ['message', 'Message'],
  ['story', 'Story'],
  ['print', 'Postcard'],
  ['collection', 'Collection'],
] as const
type Page = (typeof tabs)[number][0]
type Options = GiftWrap & {
  caption: string
  sky: number
  signed: boolean
  showName: boolean
  back: boolean
  qr: boolean
}
export type StudioProps = {
  garden: GardenData
  options: Options
  update: (changes: Partial<Options>) => void
  url: string
}
function defaults(wrap: GiftWrap): Options {
  return {
    ...wrap,
    caption: 'I grew you a little something.',
    sky: 0,
    showName: false,
    signed: true,
    qr: true,
    back: false,
  }
}
const plain = { paper: 0, ribbon: 0, seal: 0, cover: 0 }

function useGarden(id: string) {
  const [attempt, retry] = useState(0)
  const [result, setResult] = useState<{
    id: string
    attempt: number
    garden?: GardenData
    missing?: boolean
  }>()
  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      controller.abort()
      setResult({ id, attempt })
    }, 10000)
    void fetchGarden(id, controller.signal)
      .then((garden) => {
        if (!controller.signal.aborted)
          setResult(garden ? { id, attempt, garden } : { id, attempt, missing: true })
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ id, attempt })
      })
      .finally(() => window.clearTimeout(timer))
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [id, attempt])
  const ready = result?.id === id && result.attempt === attempt ? result : undefined
  return {
    garden: ready?.garden,
    missing: ready?.missing,
    failed: !!ready && !ready.garden,
    retry: () => retry((n) => n + 1),
  }
}

export default function GiftStudio({ initial }: { initial: string }) {
  const [id, setId] = useState(() => {
    const hash = window.location.hash.slice(1)
    return isShortId(hash) ? hash : ''
  })
  const [sent, setSent] = useState(initial === 'wrap')
  const [page, setPage] = useState<Page>(() =>
    id ? (tabs.find(([key]) => key === initial)?.[0] ?? 'wrap') : 'collection',
  )
  const [options, setOptions] = useState(() => defaults(readGiftWrap(window.location.search) ?? plain))
  const { garden, missing, failed, retry } = useGarden(id)
  const heading = useRef<HTMLHeadingElement>(null)
  const update = (changes: Partial<Options>) => setOptions((prev) => ({ ...prev, ...changes }))
  const code = wrapCode(options)
  const shareUrl = id ? wrapLink(buildShareUrl(id), options) : ''
  useEffect(() => {
    const url = new URL(window.location.href)
    url.searchParams.set('gift', page)
    // Keep the bearer id out of the library request and the caption out of history.
    url.hash = id
    if (id) url.searchParams.set('wrap', code)
    else url.searchParams.delete('wrap')
    if (url.href !== window.location.href) history.replaceState(history.state, '', url)
  }, [id, page, code])

  function go(next: Page) {
    setPage(next)
    heading.current?.focus({ preventScroll: true })
    if (heading.current && heading.current.getBoundingClientRect().top < 0)
      heading.current.scrollIntoView({ block: 'start' })
  }
  function select(nextId: string) {
    setSent(true)
    if (nextId === id && failed) retry()
    if (nextId !== id) {
      setOptions(defaults(materialsFor(nextId)))
      setId(nextId)
    }
    go('wrap')
  }
  const props = garden ? { garden, options, update, url: shareUrl } : null
  return (
    <div className="gw-frame" data-compact-header="" data-letter-page="library">
      <LetterHeader />
      <div className="gw-inner">
        <div className="gw-head">
          <h1 ref={heading} tabIndex={-1}>
            Gift <em>wrap</em>
          </h1>
          <nav aria-label="Gift wrap">
            {tabs.map(([key, label]) => (
              <button
                type="button"
                key={key}
                disabled={!id && key !== 'collection'}
                aria-current={page === key ? 'page' : undefined}
                onClick={() => setPage(key)}
              >
                <Icon kind={key} w={18} />
                {label}
              </button>
            ))}
          </nav>
        </div>
        {page === 'collection' ? (
          <Collection
            onSelect={select}
            current={sent && garden ? { id, garden } : undefined}
            selectedId={id}
            wrap={options}
          />
        ) : failed ? (
          <section className="gw-library gw-empty" role="alert">
            {missing ? 'This garden couldn’t be found.' : 'Couldn’t load this garden.'}
            {!missing && (
              <button type="button" onClick={retry}>
                Try again
              </button>
            )}
            <button type="button" onClick={() => go('collection')}>
              Choose another garden
            </button>
          </section>
        ) : !props ? (
          <p className="gw-empty" role="status">
            Opening your garden…
          </p>
        ) : page === 'wrap' ? (
          <Wrap {...props} next={() => go('message')} />
        ) : page === 'message' ? (
          <Message {...props} />
        ) : (
          <Artwork {...props} page={page} />
        )}
      </div>
    </div>
  )
}
