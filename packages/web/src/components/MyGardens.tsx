import StationeryArt from './StationeryArt'
import Shell from './GardenLibraryShell'
import GardenRows from './GardenRows'
import LibraryTabs from './LibraryTabs'
import { GardenImpactCard, MemoryLane } from './GardenLibraryHighlights'
import { useState } from 'react'
import { lazyWithReload } from '../lib/lazyWithReload'
import { useAuth } from '../auth/AuthContext'
import { loadSentGardens, removeSentGarden, type MineRecord } from '../lib/mine'
import { useAccountGardens } from '../lib/useAccountGardens'
import { useGardenLibrary, type GardenLibrary } from '../lib/useGardenLibrary'
import { useGardenResponses } from '../lib/useGardenResponses'
import styles from './MyGardens.module.css'
import { DeviceImports } from './DeviceImports'
import BackupRestore from './BackupRestore'
import type { CardData, GardenSort, Tab } from '../lib/gardenList'

const GiftStudio = lazyWithReload(() => import('./gift/GiftStudio'))
const GardenAlmanac = lazyWithReload(() => import('./GardenAlmanac'))

export default function MyGardens() {
  const { user, loading } = useAuth()

  if (loading)
    return (
      <Shell subtitle="">
        <p className={styles.status} role="status">
          checking your sign-in…
        </p>
      </Shell>
    )
  const params = new URLSearchParams(window.location.search)
  const gift = params.get('gift')
  if (gift) return <GiftStudio key={user?.id} initial={gift} />
  const almanac = params.get('almanac')
  if (almanac) return <GardenAlmanac key={user?.id} initial={almanac} />
  return user ? <AccountGardens key={user.id} /> : <LocalGardens />
}

// Both archives share filtering, ordering, and pin controls.
function LibraryTools({
  library,
  searchPlaceholder,
}: {
  library: GardenLibrary<CardData>
  searchPlaceholder: string
}) {
  const { query, setQuery, sort, setSort, pinnedOnly, setPinnedOnly, visiblePinned } = library
  return (
    <div className={styles.libraryTools}>
      <label className={styles.search}>
        <span className={styles.srOnly}>Find a garden</span>
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <circle cx="8" cy="8" r="6" />
          <path d="m13 13 5 5" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={searchPlaceholder}
        />
        {query && (
          <button type="button" onClick={() => setQuery('')} aria-label="Clear garden search">
            clear
          </button>
        )}
      </label>
      <select
        className={styles.sort}
        value={sort}
        onChange={(event) => setSort(event.target.value as GardenSort)}
        aria-label="Sort gardens"
      >
        <option value="newest">newest first</option>
        <option value="oldest">oldest first</option>
        <option value="watered">most watered</option>
      </select>
      {visiblePinned > 0 && (
        <button
          type="button"
          className={pinnedOnly ? `${styles.pinnedFilter} ${styles.pinnedFilterOn}` : styles.pinnedFilter}
          aria-pressed={pinnedOnly}
          onClick={() => setPinnedOnly((value) => !value)}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 30 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M6 26l7-8m-5-5 9 9M9 14c5 0 7-4 9-6l-1-2 2-2 8 8-2 2-2-1c-2 2-6 4-6 9Z" />
          </svg>
          pinned ({visiblePinned})
        </button>
      )}
    </div>
  )
}

function AccountGardens() {
  const {
    sent,
    received,
    busy,
    loadError,
    pending,
    removalError,
    remove,
    undo,
    retryLoad,
    dismissRemovalError,
  } = useAccountGardens()
  const [tab, setTab] = useState<Tab>(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('tab') === 'received'
      ? 'received'
      : 'sent',
  )
  const list = tab === 'sent' ? sent : received
  const { waters, feelings } = useGardenResponses(list.map((g) => g.id))
  const library = useGardenLibrary(list, waters)
  const { query, setQuery, pinnedOnly, setPinnedOnly, pinned, togglePinned, filtered } = library

  const switchTab = (nextTab: Tab) => {
    setTab(nextTab)
    const url = new URL(location.href)
    if (nextTab === 'received') url.searchParams.set('tab', 'received')
    else url.searchParams.delete('tab')
    history.replaceState(history.state, '', url)
    // A search for a recipient must not make the other collection look empty on arrival.
    setQuery('')
    setPinnedOnly(false)
  }

  return (
    <Shell
      subtitle="the gardens you’ve grown and kept, saved to your account."
      hideWriteLink={!busy && !loadError && list.length === 0}
    >
      {pending && (
        <div className={styles.undoToast} role="status">
          <span>removed</span>
          <button type="button" onClick={undo} className={styles.undoButton}>
            undo
          </button>
        </div>
      )}
      {removalError && (
        <div className={styles.notice} role="alert">
          <p>Couldn’t remove that garden. It’s back in your library. Try again.</p>
          <button type="button" className={styles.emptyLink} onClick={dismissRemovalError}>
            dismiss
          </button>
        </div>
      )}
      {!busy && !loadError && <DeviceImports onSaved={retryLoad} />}
      <div className={styles.filters}>
        <LibraryTabs tab={tab} sent={sent.length} received={received.length} onChange={switchTab} />
        {(list.length > 1 || query || pinnedOnly) && (
          <LibraryTools
            library={library as GardenLibrary<CardData>}
            searchPlaceholder={tab === 'received' ? 'find someone’s garden' : 'find a garden'}
          />
        )}
      </div>
      <section role="tabpanel" id="garden-collection" aria-labelledby={`garden-tab-${tab}`}>
        {busy ? (
          <p className={styles.status} role="status">
            loading…
          </p>
        ) : loadError ? (
          <div className={styles.empty} role="alert">
            <p className={styles.emptyText}>
              Couldn’t load your gardens. Try again. Your saved links are unchanged.
            </p>
            <button type="button" className={styles.emptyLink} onClick={retryLoad}>
              try again
            </button>
          </div>
        ) : list.length === 0 ? (
          <div className={styles.empty}>
            <StationeryArt kind="seedling" />
            <p className={styles.emptyText}>
              {tab === 'sent'
                ? 'Nothing growing yet. Very low maintenance.'
                : 'Gardens you keep will appear here.'}
            </p>
            {tab === 'sent' && (
              <a href="/" className={styles.emptyLink}>
                grow one
              </a>
            )}
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyText}>
              {pinnedOnly ? 'no pinned gardens here yet.' : `no gardens match “${query.trim()}”.`}
            </p>
            <button
              type="button"
              className={styles.emptyLink}
              onClick={() => {
                setQuery('')
                setPinnedOnly(false)
              }}
            >
              show them all
            </button>
          </div>
        ) : (
          <GardenRows
            key={`${tab}:${query}:${library.sort}:${pinnedOnly}`}
            records={filtered}
            kind={tab}
            waters={waters}
            feelings={feelings}
            pinned={pinned}
            onPin={togglePinned}
            onRemove={remove}
          />
        )}
        {!busy && !loadError && <MemoryLane gardens={list} kind={tab} />}
        {!busy && !loadError && tab === 'sent' && (
          <GardenImpactCard gardens={sent} waters={waters} feelings={feelings} />
        )}
      </section>
      <BackupRestore
        blocked={busy || pending !== null}
        onRestored={() => {
          library.refreshPinned()
          retryLoad()
        }}
      />
    </Shell>
  )
}

function LocalGardens() {
  const { login, sessionError, retrySession } = useAuth()
  const [records, setRecords] = useState<MineRecord[]>(() => loadSentGardens())
  const { waters, feelings } = useGardenResponses(records.map((r) => r.id))
  const library = useGardenLibrary(records, waters)
  const { query, setQuery, pinnedOnly, setPinnedOnly, pinned, togglePinned, filtered } = library

  const handleRemove = (id: string) => {
    removeSentGarden(id)
    setRecords((rs) => rs.filter((r) => r.id !== id))
  }

  return (
    <Shell subtitle="the gardens you’ve grown, saved on this device." hideWriteLink={records.length === 0}>
      {sessionError && (
        <div className={styles.notice} role="alert">
          <p>Couldn’t check your sign-in. Only gardens saved on this device are shown.</p>
          <button type="button" className={styles.emptyLink} onClick={() => void retrySession()}>
            try again
          </button>
        </div>
      )}
      {!sessionError && records.length > 0 && (
        <p className={styles.status}>
          <button type="button" className={styles.emptyLink} onClick={() => login()}>
            sign in
          </button>{' '}
          to keep them across devices.
        </p>
      )}
      {records.length === 0 ? (
        <div className={styles.empty}>
          <StationeryArt kind="seedling" />
          <p className={styles.emptyText}>Nothing growing yet. Very low maintenance.</p>
          <a href="/" className={styles.emptyLink}>
            grow one
          </a>
        </div>
      ) : (
        <>
          {(records.length > 1 || query || pinnedOnly) && (
            <LibraryTools library={library as GardenLibrary<CardData>} searchPlaceholder="find a garden" />
          )}
          {filtered.length === 0 ? (
            <div className={styles.empty}>
              <p className={styles.emptyText}>
                {pinnedOnly ? 'no pinned gardens here yet.' : `no gardens match “${query.trim()}”.`}
              </p>
              <button
                type="button"
                className={styles.emptyLink}
                onClick={() => {
                  setQuery('')
                  setPinnedOnly(false)
                }}
              >
                show them all
              </button>
            </div>
          ) : (
            <GardenRows
              key={`${query}:${library.sort}:${pinnedOnly}`}
              records={filtered}
              kind="sent"
              waters={waters}
              feelings={feelings}
              pinned={pinned}
              onPin={togglePinned}
              onRemove={handleRemove}
            />
          )}
          <MemoryLane gardens={records} kind="sent" />
          <GardenImpactCard gardens={records} waters={waters} feelings={feelings} />
        </>
      )}
      <BackupRestore />
    </Shell>
  )
}
