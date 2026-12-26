import { useAuth } from '../auth/AuthContext'
import { useCallback, useEffect, useRef, useState } from 'react'
import { buildShareUrl, createShortGarden, type FlowerSpec, type GardenData } from '../garden'
import { buildMineRecord, classifyError } from './composerHelpers'
import {
  trackGardenCanceled,
  trackGardenError,
  trackGardenGenerated,
  trackGardenRerolled,
  trackMakeAnother,
} from './analytics'
import { designGarden, type DesignResult } from './designGarden'
import { uploadOgImage } from './gardenImage'
import { recordSentGarden, updateSentGardenId } from './mine'
import { useStatusLine } from './useStatusLine'
import { withViewTransition } from './viewTransition'
import { playSuccess, playWhoosh } from '../sound'
import type { Draft } from './draft'

type Phase = 'idle' | 'designing' | 'designed'
type GardenDesignResult = GardenData

const SHORTEN_TIMEOUT_MS = 3000

const request = (fields: Draft): Parameters<typeof designGarden>[0] => ({
  message: fields.message.trim(),
  recipient: fields.recipient.trim(),
  from: fields.from.trim() || undefined,
  occasion: fields.occasion,
  mood: fields.mood,
})

export interface GardenDesign {
  phase: Phase
  statusText: string
  errorText: string | null
  garden: GardenDesignResult | null
  flowers: FlowerSpec[]
  shareUrl: string | null
  gardenId: string | null
  isRerolling: boolean
  start: (fields: Draft, onSaved: () => void) => Promise<void>
  cancel: () => void
  reroll: (fields: Draft) => Promise<void>
  startOver: (resetTheForm: () => void) => void
}

/*
 * The design lifecycle: write a note, wait, get a garden and a link, or reroll it.
 *
 * The note arrives as an argument rather than being closed over, because the draft hook needs
 * `phase` to know when to stop restoring, so it has to be built after this one.
 */
export function useGardenDesign(remixSeed: GardenData | undefined): GardenDesign {
  const { user, loading, sessionError } = useAuth()
  const accountId = loading || sessionError ? undefined : user?.id
  const [phase, setPhase] = useState<Phase>('idle')
  const { statusText, say, think } = useStatusLine()
  const [errorText, setErrorText] = useState<string | null>(null)
  const [rerollAttempt, setRerollAttempt] = useState(0)
  const [isRerolling, setIsRerolling] = useState(false)
  const [garden, setGarden] = useState<GardenDesignResult | null>(null)
  const [gardenId, setGardenId] = useState<string | null>(null)
  const author = useRef<string | undefined>(undefined)
  // Keep flowers and the share link derived from the saved design.
  const flowers = garden?.flowers ?? []
  const shareUrl = gardenId === null ? null : buildShareUrl(gardenId)

  const abortRef = useRef<AbortController | null>(null)
  useEffect(() => () => abortRef.current?.abort(), [])
  // The button doesn't unmount until the view transition swaps the DOM, so without this a
  // fast second tap runs designGarden twice.
  const designingRef = useRef(false)

  const buildGardenData = useCallback(
    (fields: Draft, result: DesignResult): GardenData => {
      // Clamp a time that has already passed, or the capsule ships already unlocked. The
      // 30-second grace matches the server.
      let unlockAt: string | undefined
      if (fields.scheduleOpen && fields.unlockLocal) {
        const t = new Date(fields.unlockLocal).getTime()
        if (Number.isFinite(t) && t > Date.now() + 30_000) {
          unlockAt = new Date(t).toISOString()
        }
      }
      // Only the original garden shown with the reply travels to its new link. Leave out secrets and older replies.
      const seedForPrevious = remixSeed
        ? {
            flowers: remixSeed.flowers,
            bouquetNote: remixSeed.bouquetNote,
            message: remixSeed.message,
            from: remixSeed.from,
            to: remixSeed.to,
            createdAt: remixSeed.createdAt,
            occasion: remixSeed.occasion,
            mood: remixSeed.mood,
          }
        : undefined
      return {
        flowers: result.flowers,
        bouquetNote: result.bouquetNote,
        message: fields.message.trim(),
        ...(fields.secret.trim() ? { secret: fields.secret.trim() } : {}),
        from: fields.from.trim(),
        to: fields.recipient.trim(),
        createdAt: new Date().toISOString(),
        unlockAt,
        occasion: fields.occasion,
        mood: fields.mood,
        previous: seedForPrevious,
      }
    },
    [remixSeed],
  )

  const start = useCallback(
    async (fields: Draft, onSaved: () => void) => {
      if (designingRef.current) return
      designingRef.current = true
      setRerollAttempt(0)
      // A fast response can arrive before the view transition captures the writing desk.
      say('planting the seeds…')
      setGarden(null)
      withViewTransition(() => {
        setPhase('designing')
        setErrorText(null)
      })

      const ctrl = new AbortController()
      abortRef.current = ctrl
      const startedAt = performance.now()

      try {
        playWhoosh()
        const result = await designGarden(request(fields), {
          signal: ctrl.signal,
          onThinking: think,
        })
        ctrl.signal.throwIfAborted()
        const data = buildGardenData(fields, result)
        setGarden(data)

        // Don't fall back to a self-contained URL here. It costs the user the garden they waited
        // five seconds for, but a share link that silently half-works is worse.
        say('wrapping your garden…')

        const shortId = await createShortGarden(
          data,
          AbortSignal.any([ctrl.signal, AbortSignal.timeout(SHORTEN_TIMEOUT_MS)]),
          accountId,
        )
        ctrl.signal.throwIfAborted()
        if (!shortId) throw new Error('Couldn’t save the garden link. Your note is still here. Try again.')

        // Only once it is saved. Clearing on the way out would take the note with it when
        // generation fails, which is the one thing this screen must not do.
        author.current = accountId
        recordSentGarden(buildMineRecord(shortId, data))
        onSaved()

        /* Not awaited. It costs a canvas rasterize and a round trip, and nobody should wait on
           the link preview to get their link. */
        void uploadOgImage(shortId, {
          flowers: result.flowers,
          from: fields.from.trim(),
          to: fields.recipient.trim(),
          occasion: fields.occasion,
        })

        playSuccess()
        withViewTransition(() => {
          setGarden(data)
          setGardenId(shortId)
          if (fields.scheduleOpen && !data.unlockAt)
            setErrorText('The scheduled time passed while growing. This garden opens now.')
          say('')
          setPhase('designed')
        })

        // Structural metadata only. Never the note text or the names.
        trackGardenGenerated({
          occasion: fields.occasion,
          mood: fields.mood,
          flowerCount: result.flowers.length,
          hasFromName: fields.from.trim().length > 0,
          isRemix: !!remixSeed,
          durationMs: Math.round(performance.now() - startedAt),
        })
      } catch (err) {
        setGarden(null)
        if (ctrl.signal.aborted) {
          // Capturing the draft for a view transition while restoring focus can crash WebKit.
          setPhase('idle')
          trackGardenCanceled()
          return
        }
        withViewTransition(() => {
          setErrorText(
            err instanceof Error
              ? err.message
              : 'Couldn’t grow the garden right now. Your note is still here. Try again.',
          )
          setPhase('idle')
        })
        // Bucket by error shape. Raw model error text can carry pieces of the user's note.
        trackGardenError(classifyError(err))
      } finally {
        abortRef.current = null
        designingRef.current = false
      }
    },
    [accountId, buildGardenData, remixSeed, say, think],
  )

  const cancel = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const reroll = useCallback(
    async (fields: Draft) => {
      if (designingRef.current) return
      designingRef.current = true
      const previous = { garden, gardenId }
      const restore = (): void => {
        setGarden(previous.garden)
        setGardenId(previous.gardenId)
        say('')
      }

      setIsRerolling(true)
      say('choosing different flowers…')
      setErrorText(null)

      const ctrl = new AbortController()
      abortRef.current = ctrl
      const startedAt = performance.now()
      const attempt = rerollAttempt + 1

      try {
        const result = await designGarden(request(fields), { signal: ctrl.signal })
        ctrl.signal.throwIfAborted()
        const data = buildGardenData(fields, result)
        say('wrapping the new flowers…')

        const shortId = await createShortGarden(
          data,
          AbortSignal.any([ctrl.signal, AbortSignal.timeout(SHORTEN_TIMEOUT_MS)]),
          // A replacement made after switching accounts still needs a deliberate claim.
          accountId === author.current ? accountId : undefined,
        )
        ctrl.signal.throwIfAborted()
        if (!shortId) throw new Error("couldn't save the new garden. try again?")

        void uploadOgImage(shortId, {
          flowers: result.flowers,
          from: fields.from.trim(),
          to: fields.recipient.trim(),
          occasion: fields.occasion,
        })
        updateSentGardenId(previous.gardenId, buildMineRecord(shortId, data))

        // A new saved id remounts the sender preview so each replacement starts wrapped.
        setGarden(data)
        setGardenId(shortId)
        if (fields.scheduleOpen && !data.unlockAt)
          setErrorText('The scheduled time passed while growing. This garden opens now.')
        say('')
        setRerollAttempt(attempt)

        trackGardenRerolled({ attempt, durationMs: Math.round(performance.now() - startedAt) })
      } catch (err) {
        restore()
        if (ctrl.signal.aborted) return
        setErrorText('Couldn’t grow different flowers. Your previous garden is still available.')
        trackGardenError(classifyError(err))
      } finally {
        abortRef.current = null
        designingRef.current = false
        setIsRerolling(false)
      }
    },
    [accountId, buildGardenData, garden, gardenId, rerollAttempt, say],
  )

  const startOver = useCallback((resetTheForm: () => void) => {
    withViewTransition(() => {
      setPhase('idle')
      setGarden(null)
      setGardenId(null)
      setErrorText(null)
      setRerollAttempt(0)
      resetTheForm()
    })
    trackMakeAnother()
  }, [])

  return {
    phase,
    statusText,
    errorText,
    garden,
    flowers,
    shareUrl,
    gardenId,
    isRerolling,
    start,
    cancel,
    reroll,
    startOver,
  }
}
