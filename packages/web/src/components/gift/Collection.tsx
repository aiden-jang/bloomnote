import { memo, useLayoutEffect, useRef, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import type { GardenData } from '../../garden'
import type { CardData } from '../../lib/gardenList'
import { giftCollection } from '../../lib/giftCollection'
import { materialsFor, type GiftWrap } from '../../lib/giftWrap'
import { loadSentGardens } from '../../lib/mine'
import { useAccountGardens } from '../../lib/useAccountGardens'
import StationeryArt from '../StationeryArt'
import Parcel from './Parcel'
import { Foliage, Icon } from './Primitives'

type Props = {
  onSelect: (id: string) => void
  selectedId: string
  wrap: GiftWrap
  current?: { id: string; garden: GardenData } | undefined
}

const pageSize = 12

const Tile = memo(function Tile({ name, design, paper, ribbon, seal }: GiftWrap & { name: string }) {
  return (
    <div className="gw-tile" data-tone={paper} aria-hidden="true">
      <Foliage />
      <Parcel mini design={design} name={name} paper={paper} ribbon={ribbon} seal={seal} />
    </div>
  )
})

function Gifts({ sent, current, onSelect, selectedId, wrap }: Props & { sent: CardData[] }) {
  const [query, setQuery] = useState('')
  const [count, setCount] = useState(pageSize)
  const grid = useRef<HTMLDivElement>(null)
  const firstNew = useRef<number | null>(null)
  const gifts = giftCollection(sent, current, query)

  useLayoutEffect(() => {
    if (firstNew.current === null) return
    grid.current?.querySelectorAll('button')[firstNew.current]?.focus()
    firstNew.current = null
  }, [count])

  function search(value: string) {
    setQuery(value)
    setCount(pageSize)
  }

  return (
    <>
      <div className="gw-libhead">
        <div>
          <h2>
            Wrap it <em>again.</em>
          </h2>
          <p>Pick a sent garden. Your original stays just as it was.</p>
        </div>
        <label>
          <Icon kind="search" />
          <input
            type="search"
            aria-label="Find a recipient"
            placeholder="Find a recipient"
            value={query}
            onChange={(event) => search(event.target.value)}
          />
        </label>
      </div>
      <div className="gw-grid" ref={grid}>
        {gifts.slice(0, count).map(({ id, name, date }) => (
          <button key={id} type="button" onClick={() => onSelect(id)}>
            <Tile name={name} {...(id === selectedId ? wrap : materialsFor(id))} />
            <div className="gw-info">
              <div>
                {date && <small>{date}</small>}
                <span>
                  For <bdi>{name}</bdi>
                </span>
              </div>
              <i>
                Wrap <Icon kind="next" w={16} />
              </i>
            </div>
          </button>
        ))}
      </div>
      {gifts.length > count && (
        <div className="gw-empty">
          <button
            type="button"
            onClick={() => {
              firstNew.current = count
              setCount(count + pageSize)
            }}
          >
            Show more gardens
          </button>
        </div>
      )}
      {!gifts.length && (
        <div className="gw-empty" role="status">
          <StationeryArt kind="seedling" />
          {query.trim() ? (
            <>
              No gardens match your search.
              <button type="button" onClick={() => search('')}>
                Show all gardens
              </button>
            </>
          ) : (
            <>
              Gardens you send will appear here.
              <a href="/">Write a note</a>
            </>
          )}
        </div>
      )}
    </>
  )
}

function Retry({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="gw-empty" role="alert">
      {message}
      <button type="button" onClick={retry}>
        Try again
      </button>
    </div>
  )
}

function Account(props: Props) {
  const { busy, loadError, retryLoad, sent } = useAccountGardens()
  if (busy)
    return (
      <p className="gw-empty" role="status">
        Finding your gardens…
      </p>
    )
  return (
    <>
      {loadError && <Retry message="Couldn’t load your saved gardens." retry={retryLoad} />}
      {(!loadError || props.current) && <Gifts {...props} sent={sent} />}
    </>
  )
}

function readDevice() {
  try {
    return { sent: loadSentGardens(true), error: false }
  } catch {
    // A malformed record can coexist with readable gardens on this device.
    return { sent: loadSentGardens(), error: true }
  }
}

function Device(props: Props) {
  const { sessionError, retrySession } = useAuth()
  const [{ sent, error }, setDevice] = useState(readDevice)
  return (
    <>
      {sessionError && (
        <Retry
          message="Couldn’t check your sign-in. Only gardens on this device are shown."
          retry={retrySession}
        />
      )}
      {error && (
        <Retry
          message="Some saved gardens on this device couldn’t be read."
          retry={() => setDevice(readDevice())}
        />
      )}
      {(!error || sent.length > 0 || props.current) && <Gifts {...props} sent={sent} />}
    </>
  )
}

export default function Collection(props: Props) {
  const { user, loading } = useAuth()
  return (
    <section className="gw-library">
      {loading ? (
        <p className="gw-empty" role="status">
          Checking your sign-in…
        </p>
      ) : user ? (
        <Account key={user.id} {...props} />
      ) : (
        <Device {...props} />
      )}
    </section>
  )
}
