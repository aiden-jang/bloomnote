import GiftPacket, { GIFT_OPEN_MS } from './GiftPacket'
import RecipientActions from './RecipientActions'
import PaperFlower from './PaperFlower'
import ReadingSize from './ReadingSize'
import RecipientHeader from './RecipientHeader'
import { useCallback, useEffect, useRef, useState } from 'react'
import BouquetNote from './BouquetNote'
import { SecretNote } from './SecretEnvelope'
import GardenScene from './GardenScene'
import FlowerLegend from './FlowerLegend'
import MemoryTrail from './MemoryTrail'
import LetterHeader from './LetterHeader'
import Watering from './Watering'
import type { GardenData } from '../garden'
import { readGiftWrap } from '../lib/giftWrap'
import { prewarmGardenImage } from '../lib/gardenImage'
import { useAuth } from '../auth/AuthContext'
import { recordReceived } from '../lib/account'
import { trackGardenBloomed, trackGardenOpened } from '../lib/analytics'
import { formatGardenDate } from '../lib/formatDate'
import { playChime } from '../sound'
import { hasWatered } from '../lib/water'
import { prefersReducedMotion } from '../lib/motion'
import { occasionTone } from '../lib/occasions'
import styles from './RecipientView.module.css'

interface Props {
  gardenData: GardenData
  gardenId: string
  preview?: boolean
}

type Phase = 'sealed' | 'opening' | 'blooming' | 'reading'

export default function RecipientView({ gardenData, gardenId, preview = false }: Props) {
  const { flowers, message, secret, from, to, bouquetNote, previous, createdAt, occasion, mood } = gardenData
  const grownOn = formatGardenDate(createdAt)

  const { user, loading } = useAuth()
  const openedBy = useRef<{ gardenId: string; accountId: string | undefined } | null>(null)
  const [savedFor, setSavedFor] = useState<{ accountId: string; gardenId: string } | null>(null)
  useEffect(() => {
    if (preview || loading || !gardenId) return
    // Restoring this page under another identity must not file a private gift there.
    if (openedBy.current?.gardenId !== gardenId) openedBy.current = { gardenId, accountId: user?.id }
    if (!user || openedBy.current.accountId !== user.id) return
    let cancelled = false
    void recordReceived(gardenId, user.id).then((saved) => {
      if (saved && !cancelled) setSavedFor({ accountId: user.id, gardenId })
    })
    return () => {
      cancelled = true
    }
  }, [user, loading, gardenId, preview])
  const [phase, setPhase] = useState<Phase>('sealed')
  const [twoColumns, setTwoColumns] = useState(false)
  // Keep the focus order consistent with the page when the meanings move below the letter.
  useEffect(() => {
    if (preview) return
    const wide = window.matchMedia('screen and (min-width: 801px)')
    const sync = () => setTwoColumns(wide.matches)
    sync()
    wide.addEventListener('change', sync)
    return () => wide.removeEventListener('change', sync)
  }, [preview])
  const opened = phase === 'blooming' || phase === 'reading'
  const gentle = occasionTone(occasion) === 'sensitive'
  // Re-key rather than reverse: the bloom timeline is local animation state, and replaying
  // should grow the same garden again.
  const [bloomVersion, setBloomVersion] = useState(0)

  useEffect(() => {
    if (preview) return
    trackGardenOpened({
      flowerCount: flowers.length,
      hasFromName: !!from,
      hasThread: !!previous,
    })
  }, [flowers.length, from, previous, preview])

  const headingRef = useRef<HTMLHeadingElement>(null)
  const packetRef = useRef<HTMLButtonElement>(null)
  const letterRef = useRef<HTMLDivElement>(null)
  const meaningsRef = useRef<HTMLDivElement>(null)
  const skipRef = useRef<HTMLButtonElement>(null)

  const handleOpen = (direct = false): void => {
    if (phase === 'sealed' && !preview) trackGardenBloomed()
    if (direct) {
      setPhase('reading')
    } else {
      setPhase(prefersReducedMotion() || gentle ? 'blooming' : 'opening')
      playChime()
    }
  }

  useEffect(() => {
    if (phase === 'opening') {
      skipRef.current?.focus({ preventScroll: true })
      const skip = (event: KeyboardEvent) => {
        if (event.key === 'Escape') setPhase('reading')
      }
      window.addEventListener('keydown', skip)
      const timer = setTimeout(() => setPhase('blooming'), GIFT_OPEN_MS)
      return () => {
        clearTimeout(timer)
        window.removeEventListener('keydown', skip)
      }
    }
    if (phase === 'blooming') headingRef.current?.focus()
    if (phase === 'reading') {
      letterRef.current?.focus({ preventScroll: true })
      letterRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [phase])

  const handleReplayBloom = (): void => {
    focusFlower(null)
    setBloomVersion((version) => version + 1)
    plot.current?.focus({ preventScroll: true })
    plot.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    playChime()
  }

  const [focused, setFocused] = useState<number | null>(null)

  const panelPinned = useRef(false)
  const legendButton = useRef<HTMLButtonElement | null>(null)
  const focusFlower = useCallback((index: number | null) => {
    panelPinned.current = false
    legendButton.current = null
    setFocused(index)
  }, [])
  const previewFlower = useCallback(
    (index: number | null) => {
      if (!panelPinned.current) focusFlower(index)
    },
    [focusFlower],
  )
  const exploreFlower = (index: number, button: HTMLButtonElement) => {
    legendButton.current = button
    panelPinned.current = true
    setFocused(index)
    requestAnimationFrame(() => {
      const detail = plot.current?.querySelector<HTMLElement>('[data-flower-peek]')
      detail?.focus({ preventScroll: true })
      detail?.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
    })
  }

  /* Render the PNG before the tap: navigator.share needs the gesture still live. */
  useEffect(() => {
    if (preview || !opened || flowers.length === 0) return
    prewarmGardenImage({ flowers, from, to, occasion })
  }, [opened, flowers, from, to, preview, occasion])

  const [watered, setWatered] = useState(() => !preview && !!gardenId && hasWatered(gardenId))
  const plot = useRef<HTMLDivElement>(null)
  const waterGarden = () => {
    setWatered(true)
    const garden = plot.current
    if (!garden || garden.getBoundingClientRect().top >= 0) return
    garden.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
  }

  const rewrap = () => {
    setPhase('sealed')
    focusFlower(null)
    setBloomVersion(0)
    requestAnimationFrame(() => packetRef.current?.focus())
  }

  const meanings = opened && flowers.length > 0 && (
    <div
      className={styles.legendWrap}
      ref={meaningsRef}
      tabIndex={-1}
      role="group"
      aria-label="Flower meanings"
    >
      <FlowerLegend flowers={flowers} focused={focused} onExplore={exploreFlower} />
    </div>
  )

  return (
    <div
      data-letter-page={preview ? undefined : 'recipient'}
      data-recipient-preview={preview || undefined}
      data-reveal={phase}
      data-gentle={gentle}
      className={preview ? styles.inlinePreview : styles.wrap}
      onPointerDownCapture={({ target }) => {
        if (target instanceof Element && target.closest('[data-flower-peek]')) panelPinned.current = true
      }}
      onFocusCapture={({ target }) => {
        if (target instanceof Element && target.closest('[data-flower-peek]')) panelPinned.current = true
      }}
    >
      {!preview && <LetterHeader />}
      {preview && opened && (
        <div className={styles.previewBar}>
          <span>Recipient preview</span>
          <button type="button" onClick={rewrap}>
            wrap it back up
          </button>
        </div>
      )}
      {(!preview || opened) && (
        <RecipientHeader
          from={from}
          to={to}
          headingRef={headingRef}
          saved={!preview && savedFor?.accountId === user?.id && savedFor?.gardenId === gardenId}
          preview={preview}
        />
      )}

      <div className={styles.folio}>
        <div className={styles.gardenPlot} ref={plot} tabIndex={-1}>
          {!opened ? (
            <>
              <GiftPacket
                from={from}
                to={to}
                count={flowers.length}
                opening={phase === 'opening'}
                onOpen={() => handleOpen()}
                buttonRef={packetRef}
                flowers={flowers}
                occasion={occasion}
                wrap={preview || typeof window === 'undefined' ? null : readGiftWrap(window.location.search)}
                preview={preview}
              />
              {(!preview || phase === 'opening') && (
                <button type="button" className={styles.skip} ref={skipRef} onClick={() => handleOpen(true)}>
                  read the note now
                </button>
              )}
            </>
          ) : (
            <>
              <GardenScene
                recipient={{ from, to }}
                flowers={flowers}
                autoBloom
                instant={bloomVersion === 0 && (phase === 'reading' || gentle)}
                focused={focused}
                onFocus={focusFlower}
                onPreview={previewFlower}
                returnTo={legendButton}
                watered={watered}
                journalGardenId={preview ? undefined : gardenId}
                readOnly={preview}
                occasion={occasion}
                mood={mood}
                key={`recipient-${bloomVersion}`}
              />
              {flowers.length > 0 && (
                <div className={styles.caption}>
                  <span>tap a flower to explore</span>
                  <button
                    type="button"
                    onClick={() => {
                      meaningsRef.current?.focus({ preventScroll: true })
                      meaningsRef.current?.scrollIntoView({
                        block: 'start',
                        behavior: prefersReducedMotion() ? 'instant' : 'smooth',
                      })
                    }}
                  >
                    flower meanings <span aria-hidden>↓</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {opened && (
          <>
            {twoColumns && meanings}
            <div className={styles.letterSide}>
              <div
                className={styles.messageWrap}
                ref={letterRef}
                tabIndex={-1}
                role="region"
                aria-label="The letter"
              >
                <span className={styles.paperMark} aria-hidden="true">
                  <PaperFlower />
                </span>
                {message ? (
                  <ReadingSize>
                    <p className={styles.messageText} dir="auto">
                      {message}
                    </p>
                    {from && <p className={styles.sig}>{from}</p>}
                  </ReadingSize>
                ) : (
                  <p className={styles.messageText} style={{ fontStyle: 'italic', opacity: 0.6 }}>
                    a garden, for you.
                  </p>
                )}
                {bouquetNote && <BouquetNote note={bouquetNote} instant={phase === 'reading' || gentle} />}
                {secret && <SecretNote key={gardenId} secret={secret} />}
                {grownOn && <p className={styles.grownOn}>grown {grownOn}</p>}
              </div>

              {!twoColumns && meanings}
              {!preview && gardenId && (
                <Watering
                  key={gardenId}
                  from={from}
                  gardenId={gardenId}
                  occasion={occasion}
                  onWatered={waterGarden}
                />
              )}
              {!preview && (
                <RecipientActions gardenData={gardenData} gardenId={gardenId} onReplay={handleReplayBloom} />
              )}
            </div>

            {!preview && previous && (
              <div className={styles.threadWrap}>
                <MemoryTrail previous={previous} current={gardenData} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
