import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { isShortId } from '../garden'
import { almanacGardens, postcardDeck, type AlmanacGarden } from '../lib/almanac'
import { FLOWER_JOURNAL_EVENT, loadFlowerJournal } from '../lib/flowerJournal'
import { loadSentGardens } from '../lib/mine'
import { useAccountGardens } from '../lib/useAccountGardens'
import { loadResponses, type GardenResponse } from '../lib/water'
import { lazyWithReload } from '../lib/lazyWithReload'
import LetterHeader from './LetterHeader'
import StationeryArt from './StationeryArt'
import AlmanacCalendar from './AlmanacCalendar'
import AlmanacPostcards from './AlmanacPostcards'
import AlmanacStars from './AlmanacStars'
import AlmanacResponses from './AlmanacResponses'
import AlmanacRecap from './AlmanacRecap'
import styles from './GardenAlmanac.module.css'

const FlowerJournalShelf = lazyWithReload(() => import('./FlowerJournalShelf'))

const pages = [
  { id: 'calendar', label: 'Calendar', icon: 'M4 6h16v15H4zM4 10h16M8 4v4m8-4v4M9 14h1m4 0h1m-6 3h1' },
  { id: 'journal', label: 'Journal', icon: 'M5 4h14v16H5zM8 4v16m4-5c0-3 1-5 4-6 0 3-1 5-4 6Z' },
  { id: 'postcards', label: 'Postcards', icon: 'M2 5h20v14H2zm0 1 10 8L22 6' },
  {
    id: 'stars',
    label: 'Stars',
    icon: 'M4 8l6 3 6-7m-6 7-2 9m2-9 10 5M2 8h4m-2-2v4m10-6h4m-2-2v4M6 20h4m-2-2v4m10-6h4m-2-2v4',
  },
  {
    id: 'responses',
    label: 'Responses',
    icon: 'M12 21C8 18 2 13 2 8a5.3 5.3 0 0 1 10-2 5.3 5.3 0 0 1 10 2c0 5-6 10-10 13z',
  },
  { id: 'recap', label: 'Recap', icon: 'M5 3h14v18H5zM5 16l5-5 3 3 2-2 4 4M14 8h1' },
] as const
type Page = (typeof pages)[number]['id']
type CollectionProps = { page: Exclude<Page, 'stars' | 'journal'>; onRecap: () => void }

function JournalStars() {
  const [entries, setEntries] = useState(() => loadFlowerJournal())
  useEffect(() => {
    const refresh = () => setEntries(loadFlowerJournal())
    window.addEventListener(FLOWER_JOURNAL_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(FLOWER_JOURNAL_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  return <AlmanacStars entries={entries.filter((e) => isShortId(e.gardenId))} />
}

function Empty({ sentOnly }: { sentOnly: boolean }) {
  return (
    <div className={styles.notice}>
      <StationeryArt kind="seedling" />
      <p>
        {sentOnly
          ? 'Your first open garden will have a place here once you send it.'
          : 'Your gardens will appear here as they open.'}
      </p>
      <a href="/">Write a note</a>
    </div>
  )
}

function Feedback({ gardens, page, onRecap }: CollectionProps & { gardens: AlmanacGarden[] }) {
  const [attempt, retry] = useState(0)
  const [result, setResult] = useState<{
    attempt: number
    ids: string
    responses: Record<string, GardenResponse> | null
  }>()
  const ids = gardens.map((g) => g.id).join(',')
  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      controller.abort()
      setResult({ attempt, ids, responses: null })
    }, 20000)
    void loadResponses(ids.split(','), controller.signal)
      .then((responses) => {
        if (!controller.signal.aborted) setResult({ attempt, ids, responses })
      })
      .finally(() => window.clearTimeout(timer))
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [ids, attempt])
  if (result?.attempt !== attempt || result.ids !== ids) return <p role="status">Loading responses…</p>
  if (!result.responses)
    return (
      <div role="alert" className={styles.notice}>
        <p>Couldn’t load your garden responses.</p>
        <button type="button" onClick={() => retry((a) => a + 1)}>
          Try again
        </button>
      </div>
    )
  return page === 'recap' ? (
    <AlmanacRecap gardens={gardens} responses={result.responses} />
  ) : (
    <AlmanacResponses gardens={gardens} responses={result.responses} onRecap={onRecap} />
  )
}

function Collection({ gardens, page, onRecap }: CollectionProps & { gardens: AlmanacGarden[] }) {
  const [today] = useState(() => new Date())
  if (!gardens.length) return <Empty sentOnly={false} />
  if (page === 'calendar') return <AlmanacCalendar gardens={gardens} />
  if (page === 'postcards') return <AlmanacPostcards today={today} gardens={postcardDeck(gardens, today)} />
  const sent = gardens.filter((g) => !g.received)
  return sent.length ? <Feedback gardens={sent} page={page} onRecap={onRecap} /> : <Empty sentOnly />
}

function Account(props: CollectionProps) {
  const { busy, loadError, sent, received, retryLoad } = useAccountGardens()
  const gardens = useMemo(() => almanacGardens(sent, received), [sent, received])
  if (busy) return <p role="status">Loading your gardens…</p>
  if (loadError)
    return (
      <div className={styles.notice} role="alert">
        <p>Couldn’t load your gardens. Your saved links are unchanged.</p>
        <button type="button" onClick={retryLoad}>
          Try again
        </button>
      </div>
    )
  return <Collection {...props} gardens={gardens} />
}

function Device(props: CollectionProps) {
  const [gardens] = useState(() => almanacGardens(loadSentGardens(), []))
  const { sessionError, retrySession } = useAuth()
  return (
    <>
      {sessionError && (
        <p role="alert" className={styles.error}>
          Couldn’t check your sign-in. Only gardens saved on this device are shown.{' '}
          <button type="button" onClick={retrySession}>
            Try again
          </button>
        </p>
      )}
      <Collection {...props} gardens={gardens} />
    </>
  )
}

export default function GardenAlmanac({ initial }: { initial: string }) {
  const { user } = useAuth()
  const [page, setPage] = useState<Page>(() => pages.find((item) => item.id === initial)?.id ?? 'calendar')
  const recap = useRef<HTMLButtonElement>(null)
  const Archive = user ? Account : Device
  function select(next: Page) {
    const url = new URL(window.location.href)
    url.searchParams.set('almanac', next)
    window.history.replaceState(window.history.state, '', url)
    setPage(next)
  }
  function onRecap() {
    select('recap')
    recap.current?.focus()
  }
  return (
    <div data-letter-page="library" data-compact-header="" className={styles.wrap}>
      <LetterHeader />
      <div className={styles.body}>
        <div className={styles.head}>
          <h1>
            Garden <em>almanac</em>
          </h1>
          <nav aria-label="Garden almanac">
            {pages.map((item) => (
              <button
                type="button"
                key={item.id}
                aria-current={page === item.id ? 'page' : undefined}
                ref={item.id === 'recap' ? recap : undefined}
                onClick={() => select(item.id)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="19"
                  height="19"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.55"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={item.icon} />
                </svg>
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        {page === 'journal' ? (
          <FlowerJournalShelf />
        ) : page === 'stars' ? (
          <JournalStars />
        ) : (
          <Archive page={page} onRecap={onRecap} />
        )}
      </div>
    </div>
  )
}
