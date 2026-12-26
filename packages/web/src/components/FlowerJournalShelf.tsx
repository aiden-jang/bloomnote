import { useEffect, useState, useRef, type CSSProperties } from 'react'
import {
  FLOWER_JOURNAL_EVENT,
  loadFlowerJournal,
  removeFlowerJournalEntry,
  setJournalDetails,
  type FlowerJournalEntry,
} from '../lib/flowerJournal'
import { entriesOn, isOn, MAX_MEANING, meaningOf, SHELVES, toggled, type ShelfId } from '../lib/shelves'
import styles from './FlowerJournalShelf.module.css'
import { Constellations } from './Constellations'
import { gardenRecap } from '../lib/gardenRecap'
import { isQuiet, QUIET_MODE_EVENT, toggleQuiet } from '../lib/quietMode'
import { VoiceRecording, VoiceRing } from './VoiceRing'
import { canRecord } from '../lib/voiceMemory'
import { useJournalVoice } from '../lib/useJournalVoice'
import StationeryArt from './StationeryArt'
import { formatGardenDate } from '../lib/formatDate'
import FlowerSVG from './FlowerSVG'
import { journalBloom } from '../lib/journalBloom'

const JOURNAL_PREVIEW = 8

export default function FlowerJournalShelf({ currentGardenId }: { currentGardenId?: string }) {
  const [entries, setEntries] = useState<FlowerJournalEntry[]>(() => loadFlowerJournal())
  const [showAll, setShowAll] = useState(false)
  const [quiet, setQuietState] = useState(isQuiet)
  const [journalError, setJournalError] = useState<string | null>(null)
  const [shelf, setShelf] = useState<ShelfId | null>(null)
  const [draft, setDraft] = useState<Pick<FlowerJournalEntry, 'id' | 'mine' | 'shelves'> | null>(null)

  const editorTrigger = useRef<HTMLButtonElement | null>(null)
  const shown = shelf ? entriesOn(entries, shelf) : entries
  const visible = showAll ? shown : shown.slice(0, JOURNAL_PREVIEW)
  // Filtering can hide the stop button while permission is still pending.
  const voice = useJournalVoice(visible.map((entry) => entry.id))

  useEffect(() => {
    const refresh = (): void => setEntries(loadFlowerJournal())
    const syncQuiet = (): void => setQuietState(isQuiet())
    window.addEventListener(FLOWER_JOURNAL_EVENT, refresh)
    window.addEventListener('storage', refresh)
    window.addEventListener('storage', syncQuiet)
    window.addEventListener(QUIET_MODE_EVENT, syncQuiet)
    return () => {
      window.removeEventListener(FLOWER_JOURNAL_EVENT, refresh)
      window.removeEventListener('storage', refresh)
      window.removeEventListener('storage', syncQuiet)
      window.removeEventListener(QUIET_MODE_EVENT, syncQuiet)
    }
  }, [])

  if (entries.length === 0)
    return currentGardenId ? null : (
      <section className={styles.empty} aria-label="my flower journal">
        <StationeryArt kind="seedling" />
        <h2>My flower journal</h2>
        <p>
          Open a garden, choose a flower and select <strong>Keep in my flower journal</strong> to press it
          here.
        </p>
        <p>Kept only on this device</p>
        <a className={styles.emptyLink} href="/mine">
          Your gardens
        </a>
      </section>
    )

  // Describes subjects, never cadence, which is why quiet mode leaves it alone. See gardenRecap.ts.
  const recapLine = gardenRecap(entries).line

  function closeEditor() {
    setDraft(null)
    setJournalError(null)
    editorTrigger.current?.focus()
  }

  function toggleEditor(entry: FlowerJournalEntry, trigger: HTMLButtonElement) {
    if (draft?.id === entry.id) return closeEditor()
    editorTrigger.current = trigger
    setJournalError(null)
    setDraft({ id: entry.id })
  }

  function saveDetails(): void {
    if (!draft) return
    if (!setJournalDetails(draft.id, draft)) {
      setJournalError(
        'could not save on this device. Your words are still here. Try again after freeing storage.',
      )
      return
    }
    closeEditor()
  }

  return (
    <section
      ref={voice.root}
      className={styles.shelf}
      data-album={!currentGardenId || undefined}
      aria-label="my flower journal"
    >
      <div className={styles.heading}>
        <h2 id="flower-journal-heading">My flower journal</h2>
        {!quiet && (
          <span>
            {entries.length} {entries.length === 1 ? 'flower' : 'flowers'}
          </span>
        )}
      </div>
      <p className={styles.privateNote}>
        <svg
          viewBox="0 0 16 16"
          width="13"
          height="13"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          aria-hidden
        >
          <rect x="3" y="7" width="10" height="8" rx="2" />
          <path d="M5 7V5a3 3 0 0 1 6 0v2M8 10v2" />
        </svg>
        Kept only on this device
      </p>
      <div className={styles.tabs} role="group" aria-label="Shelves">
        {([null, 'remember', 'survived'] as const).map((id) => (
          <button
            type="button"
            key={id ?? 'all'}
            aria-pressed={shelf === id}
            onClick={() => setShelf(shelf === id ? null : id)}
            title={SHELVES.find((option) => option.id === id)?.label ?? 'Everything'}
          >
            {id === 'remember' ? 'To remember' : id === 'survived' ? 'I survived' : 'All'}
            {!quiet && <small>{id ? entriesOn(entries, id).length : entries.length}</small>}
          </button>
        ))}
      </div>
      {shown.length === 0 && (
        <p className={styles.recap}>{SHELVES.find((option) => option.id === shelf)?.empty}</p>
      )}
      <ul className={styles.entries}>
        {visible.map((entry) => {
          const flower = journalBloom(entry)
          const saved = formatGardenDate(entry.savedAt)
          const open = draft?.id === entry.id
          const shelves = open && draft.shelves ? draft : entry
          const meaning = meaningOf(entry)
          const memory = voice.loaded[entry.id]
          return (
            <li key={entry.id} className={styles.entry}>
              <div
                className={styles.art}
                aria-hidden
                style={{ '--journal-tint': flower.petalColors[0] } as CSSProperties}
              >
                <span>
                  <FlowerSVG flower={flower} index={entry.flowerIndex} bloomed staticRender />
                </span>
              </div>
              <div className={styles.copy}>
                <div className={styles.title}>
                  <a
                    href={'/g/' + encodeURIComponent(entry.gardenId)}
                    aria-current={entry.gardenId === currentGardenId ? 'page' : undefined}
                  >
                    {entry.flowerName}
                  </a>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-label={'Manage ' + entry.flowerName}
                    className={styles.more}
                    onClick={(event) => toggleEditor(entry, event.currentTarget)}
                  >
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
                      {[5, 12, 19].map((x) => (
                        <circle key={x} cx={x} cy="12" r="1.65" />
                      ))}
                    </svg>
                  </button>
                </div>
                <p className={styles.from}>{entry.from ? 'From ' + entry.from : 'From a bloomnote'}</p>
                {saved && <time dateTime={entry.savedAt}>{saved}</time>}
                {entry.memory && <p className={styles.memory}>“{entry.memory}”</p>}
                <button
                  type="button"
                  className={styles.meaning}
                  aria-expanded={open}
                  aria-label={
                    meaning.mine
                      ? undefined
                      : meaning.text + ' · what would you like to remember about this flower?'
                  }
                  onClick={(event) => toggleEditor(entry, event.currentTarget)}
                >
                  {meaning.text || 'what would you like to remember about this flower?'}
                </button>
              </div>
              <div className={styles.voice}>
                {voice.recordingFor === entry.id ? (
                  <VoiceRecording onStop={() => void voice.finish(entry.id)} />
                ) : memory ? (
                  <VoiceRing
                    blob={memory.blob}
                    seconds={memory.seconds}
                    onDelete={() => void voice.remove(entry.id)}
                  />
                ) : voice.withVoice.has(entry.id) ? (
                  <button
                    type="button"
                    className={styles.voiceLink}
                    onClick={() => void voice.play(entry.id)}
                  >
                    a voice memory is kept here
                  </button>
                ) : (
                  canRecord() && (
                    <button
                      type="button"
                      className={styles.voiceLink}
                      disabled={voice.pending || voice.recordingFor !== null}
                      onClick={() => void voice.begin(entry.id)}
                    >
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.65"
                        strokeLinecap="round"
                        aria-hidden
                      >
                        <rect x="9" y="2" width="6" height="13" rx="3" />
                        <path d="M5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-4 0h8" />
                      </svg>
                      {voice.pending ? 'waiting for microphone…' : 'record a memory'}
                    </button>
                  )
                )}
                {voice.error?.id === entry.id && (
                  <p className={styles.error} role="status">
                    {voice.error.text}
                  </p>
                )}
              </div>
              {open && (
                <div className={styles.manage}>
                  <label>
                    What {entry.flowerName} means to you
                    <textarea
                      // Focus follows the meaning or menu button that opened this editor.
                      // eslint-disable-next-line jsx-a11y/no-autofocus
                      autoFocus
                      rows={2}
                      value={draft.mine ?? entry.mine ?? ''}
                      maxLength={MAX_MEANING}
                      placeholder={entry.meaning}
                      onChange={(event) => setDraft({ ...draft, mine: event.target.value })}
                      onKeyDown={(event) => {
                        if (event.nativeEvent.isComposing) return
                        if (event.key === 'Escape') closeEditor()
                        if (event.key === 'Enter' && !event.shiftKey) {
                          event.preventDefault()
                          saveDetails()
                        }
                      }}
                    />
                  </label>
                  {SHELVES.map((option) => (
                    <label key={option.id}>
                      <input
                        type="checkbox"
                        checked={isOn(shelves, option.id)}
                        onChange={() => setDraft({ ...draft, shelves: toggled(shelves, option.id) })}
                      />
                      {option.label}
                    </label>
                  ))}
                  {journalError && (
                    <p role="alert" className={styles.error}>
                      {journalError}
                    </p>
                  )}
                  <div>
                    <button
                      type="button"
                      aria-label={'Remove ' + entry.flowerName + ' from flower journal'}
                      onClick={() => {
                        if (removeFlowerJournalEntry(entry.id)) closeEditor()
                        else setJournalError('could not remove this flower on this device. Try again.')
                      }}
                    >
                      Remove flower
                    </button>
                    <button type="button" onClick={closeEditor}>
                      cancel
                    </button>
                    <button type="button" onClick={saveDetails}>
                      save
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {shown.length > JOURNAL_PREVIEW && (
        <button type="button" className={styles.sub} onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Show fewer' : 'Show all flowers'}
        </button>
      )}
      {recapLine && <p className={styles.recap}>{recapLine}</p>}
      <Constellations entries={entries} />
      <button
        type="button"
        className={styles.sub}
        aria-pressed={quiet}
        onClick={() => setQuietState(toggleQuiet())}
      >
        {quiet ? 'Show the tallies' : 'Hide the tallies'}
      </button>
    </section>
  )
}
