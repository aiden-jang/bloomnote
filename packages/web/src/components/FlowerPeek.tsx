import { useCallback, useEffect, useRef, useState } from 'react'
import FlowerSVG from './FlowerSVG'
import { drawableFlower, type FlowerSpec } from '../garden'
import { withoutLeadingFlowerName } from '../lib/flowerMeaning'
import { saveFlowerImage } from '../lib/gardenImage'
import { flowerJournalEntry, saveFlowerJournalEntry } from '../lib/flowerJournal'
import styles from './FlowerPeek.module.css'

const FLASH_MS = 2200

type ShareStatus = 'sharing' | 'shared' | 'copied' | null
type ImageStatus = 'saving' | 'shared' | 'downloaded' | null

type Props = {
  flower: FlowerSpec
  index: number
  journalGardenId?: string | undefined
  journalFrom?: string | undefined
  onClose: () => void
  readOnly?: boolean
}

function Mark({ name }: { name: 'share' | 'save' | 'close' | 'book' }) {
  const lines = {
    share: 'M12 14V3m-4 4 4-4 4 4M7 10H4v11h16V10h-3',
    save: 'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
    close: 'M5 5l14 14M5 19 19 5',
    book: 'M6 3h12v18l-6-4-6 4V3Z',
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={lines[name]} />
    </svg>
  )
}

export default function FlowerPeek({
  flower,
  index,
  journalGardenId,
  journalFrom,
  onClose,
  readOnly = false,
}: Props) {
  const [shareStatus, setShareStatus] = useState<ShareStatus>(null)
  const [imageStatus, setImageStatus] = useState<ImageStatus>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [journalOpen, setJournalOpen] = useState(false)
  const [journalError, setJournalError] = useState<string | null>(null)
  const [journal, setJournal] = useState(() => {
    const existing = journalGardenId && !readOnly ? flowerJournalEntry(journalGardenId, index) : null
    return { memory: existing?.memory ?? '', savedMemory: existing?.memory ?? null }
  })

  const keepButton = useRef<HTMLButtonElement>(null)
  const closeEditor = useCallback(() => {
    setJournalError(null)
    setJournalOpen(false)
    requestAnimationFrame(() => keepButton.current?.focus())
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) return
      if (event.target instanceof Element && event.target.closest('details, dialog')) return
      // One layer at a time: closing the whole panel here would discard a half-written memory.
      if (journalOpen) {
        closeEditor()
        return
      }
      onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [journalOpen, onClose, closeEditor])

  const { name, meaning: description, petalColors } = drawableFlower(flower)
  const meaning = withoutLeadingFlowerName(name, description)

  const share = async (): Promise<void> => {
    if (shareStatus) return
    setActionError(null)
    const text = `${name}: ${meaning}`
    const finish = (status: 'shared' | 'copied'): void => {
      setShareStatus(status)
      window.setTimeout(() => setShareStatus(null), FLASH_MS)
    }
    setShareStatus('sharing')
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: name, text, url: window.location.href })
        finish('shared')
        return
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          setShareStatus(null)
          return
        }
      }
    }
    try {
      await navigator.clipboard.writeText(text)
      finish('copied')
    } catch {
      setShareStatus(null)
      setActionError('couldn’t share. Select and copy the flower meaning below, or try again.')
    }
  }

  const saveImage = async (): Promise<void> => {
    if (imageStatus) return
    setActionError(null)
    setImageStatus('saving')
    try {
      const result = await saveFlowerImage(flower, meaning)
      if (result === 'dismissed') {
        setImageStatus(null)
        return
      }
      setImageStatus(result)
      window.setTimeout(() => setImageStatus(null), FLASH_MS)
    } catch {
      setImageStatus(null)
      setActionError('couldn’t make the card. Try again, or share this garden’s link.')
    }
  }

  const keep = (): void => {
    if (!journalGardenId) return
    const saved = saveFlowerJournalEntry({
      gardenId: journalGardenId,
      flowerIndex: index,
      flower,
      memory: journal.memory,
      from: journalFrom,
    })
    if (!saved) {
      setJournalError(
        'could not save on this device. Your words are still here. Try again after freeing storage.',
      )
      return
    }
    setJournal({ memory: saved.memory, savedMemory: saved.memory })
    closeEditor()
  }

  const savedBefore = journal.savedMemory !== null
  const memoryId = `flower-memory-${index}`

  return (
    <aside
      id="flower-peek"
      tabIndex={-1}
      className={styles.flowerPeek}
      aria-label={`${name} meaning and journal`}
      aria-live="polite"
      data-flower-peek=""
    >
      <div className={styles.sheet}>
        <div className={styles.detail}>
          <div
            className={styles.specimen}
            aria-hidden
            style={{ ['--flower-tint' as string]: petalColors[1] ?? petalColors[0] }}
          >
            <FlowerSVG flower={flower} index={index} bloomed staticRender />
          </div>
          <div className={styles.words}>
            {journalFrom && <p className={styles.byline}>From {journalFrom}</p>}
            <h2>{name}</h2>
            <p className={styles.flowerMeaning}>{meaning}</p>
          </div>
        </div>
        {journalGardenId &&
          !readOnly &&
          (journalOpen ? (
            <div className={styles.journalEditor}>
              <div className={styles.label}>
                <label htmlFor={memoryId}>what do you want to remember?</label>
                <small aria-live="off">{journal.memory.length}/240</small>
              </div>
              <textarea
                id={memoryId}
                aria-describedby={`${memoryId}-privacy`}
                value={journal.memory}
                onChange={(event) => setJournal({ ...journal, memory: event.target.value })}
                maxLength={240}
                rows={3}
                placeholder="The moment, the person, the reason…"
                // The button that opened the editor is no longer in the tab order.
                // eslint-disable-next-line jsx-a11y/no-autofocus
                autoFocus
              />
              <p id={`${memoryId}-privacy`}>Only in your journal on this device.</p>
              {journalError && <p role="alert">{journalError}</p>}
              <div className={styles.row}>
                <button
                  type="button"
                  className={styles.cancel}
                  onClick={() => {
                    setJournal({ ...journal, memory: journal.savedMemory ?? '' })
                    closeEditor()
                  }}
                >
                  cancel
                </button>
                <button type="button" className={styles.primary} onClick={keep}>
                  {savedBefore ? 'update memory' : 'press into journal'}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              ref={keepButton}
              className={`${styles.primary} ${styles.flowerPeekKeep}`}
              onClick={() => setJournalOpen(true)}
            >
              <Mark name="book" />
              {savedBefore ? 'edit journal memory' : 'keep in my flower journal'}
            </button>
          ))}
        {!readOnly && (
          <div className={styles.flowerPeekActions}>
            <button
              type="button"
              className={styles.flowerPeekShare}
              onClick={() => void share()}
              disabled={shareStatus !== null}
              title={shareStatus ? undefined : 'share this flower'}
            >
              <Mark name="share" />
              {shareStatus === 'sharing'
                ? 'opening sharing…'
                : shareStatus === 'shared'
                  ? 'share sheet closed'
                  : shareStatus === 'copied'
                    ? 'meaning copied'
                    : 'share flower'}
            </button>
            <button
              type="button"
              className={styles.flowerPeekShare}
              onClick={() => void saveImage()}
              disabled={imageStatus !== null}
              title={imageStatus ? undefined : 'save a pressed-flower card'}
            >
              <Mark name="save" />
              {imageStatus === 'saving'
                ? 'making image…'
                : imageStatus === 'shared'
                  ? 'share sheet closed'
                  : imageStatus === 'downloaded'
                    ? 'download started'
                    : 'save card'}
            </button>
          </div>
        )}
        {actionError && (
          <div className={styles.flowerPeekError}>
            <p role="alert">{actionError}</p>
            <textarea
              aria-label="Flower meaning to copy"
              readOnly
              rows={2}
              value={`${name}: ${meaning}`}
              onFocus={(event) => event.currentTarget.select()}
            />
          </div>
        )}
        <button
          type="button"
          className={styles.flowerPeekClose}
          onClick={onClose}
          aria-label="Close flower meaning"
        >
          <Mark name="close" />
        </button>
      </div>
    </aside>
  )
}
