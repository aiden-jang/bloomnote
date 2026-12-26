import {
  useState,
  useMemo,
  useEffect,
  useRef,
  useCallback,
  type CSSProperties,
  type ComponentPropsWithRef,
  type RefObject,
} from 'react'
import FlowerSVG, { flowerBoxHeight } from './FlowerSVG'
import type { FlowerSpec, GardenData } from '../garden'
import LivingGarden from './LivingGarden'
import { useSceneMotion } from '../lib/useSceneMotion'
import { useInView, useReducedMotion } from '../lib/useMotion'
import { ritualTime } from '../lib/rituals'
import { occasionTone } from '../lib/occasions'
import { playBloom, pulse } from '../sound'
import FlowerPeek from './FlowerPeek'
import GardenBee from './GardenBee'
import {
  auraFor,
  TIME_SKY,
  STARS,
  PETAL_DRIFTERS,
  MOTES,
  SoilLine,
  SeedBed,
  SproutRow,
} from './GardenScenery'
import styles from './GardenScene.module.css'
import { gradientFor, mixHex, placeFlowers, placementKey } from '../lib/scene'

const GARDEN_MIN_HEIGHT = 200

const BLOOM_STAGGER_MS = 500

function GrowingRow({ flowers, gentle }: { flowers: FlowerSpec[]; gentle: boolean }) {
  if (flowers.length === 0) return <SproutRow gentle={gentle} />
  return (
    <div className={styles.picked} aria-hidden="true" data-gentle={gentle}>
      {flowers.map((flower, index) => (
        <span key={index}>
          <FlowerSVG flower={flower} index={index} bloomed staticRender />
        </span>
      ))}
    </div>
  )
}

interface Props {
  variant?: 'plot' | 'meadow'
  flowers: FlowerSpec[]
  autoBloom: boolean
  instant?: boolean
  occasion?: string | undefined
  mood?: string | undefined
  sprouting?: boolean
  sealed?: boolean
  silent?: boolean
  focused?: number | null
  onPreview?: (index: number | null) => void
  returnTo?: RefObject<HTMLButtonElement>
  onFocus?: (index: number | null) => void
  recipient?: Pick<GardenData, 'from' | 'to'>
  watered?: boolean
  journalGardenId?: string | undefined
  now?: Date
  readOnly?: boolean
}

export default function GardenScene({
  variant = 'plot',
  flowers,
  autoBloom,
  instant = false,
  occasion,
  mood,
  sprouting = false,
  sealed = false,
  silent = false,
  focused = null,
  onFocus,
  onPreview,
  returnTo,
  recipient,
  watered = false,
  journalGardenId,
  now = new Date(),
  readOnly = false,
}: Props) {
  const sky = gradientFor(occasion)
  /* Size to the tallest flower, never a constant: stems run to 160 and a fixed plot clips the heads. */
  const gardenHeight = Math.max(GARDEN_MIN_HEIGHT, ...flowers.map(flowerBoxHeight))
  const clay = flowers.some((flower) => flower.artVersion === 3)
  const hour = ritualTime(now)
  const time = TIME_SKY[hour]
  const isNight = hour === 'night'
  const sceneStyle: CSSProperties = {
    ['--sky-top' as string]: mixHex(sky.top, time.top, time.weight),
    ['--sky-bottom' as string]: mixHex(sky.bottom, time.bottom, time.weight),
    ['--sun-tint' as string]: time.sun,
    ['--sun-strength' as string]: String(time.sunStrength),
    ['--garden-h' as string]: `${gardenHeight}px`,
  }
  const sceneRef = useRef<HTMLDivElement>(null)
  const visible = useInView(sceneRef)
  const reduced = useReducedMotion()
  useSceneMotion(sceneRef, visible && !reduced, !recipient)
  // The replay button remounts the scene. Changing preferences must never replay chimes.
  const [skipIntro, setSkipIntro] = useState(reduced)
  useEffect(() => {
    if (reduced) setSkipIntro(true)
  }, [reduced])
  const [bloomedCount, setBloomedCount] = useState(instant || reduced ? flowers.length : 0)
  const placed = useMemo(() => placeFlowers(flowers), [flowers])
  /* Focus returns to the flower that opened the panel, so tabbing carries on from there rather
     than restarting at the top of the page. */
  const slotRefs = useRef<Array<HTMLButtonElement | null>>([])
  /* A click focuses the button too, so a plain onFocus would set `focused` before onClick's toggle
     runs and the click would close what it just opened. `:focus-visible` excludes mouse clicks. */
  const suppressNextPreview = useRef(false)
  const closeAndRestoreFocus = useCallback(() => {
    const previous = focused
    const trigger = returnTo?.current
    onFocus?.(null)
    if (trigger?.isConnected) {
      trigger.focus()
      return
    }
    // Handing focus back counts as keyboard focus, so without this the preview reopens the panel
    // Escape just closed.
    suppressNextPreview.current = true
    if (previous !== null) slotRefs.current[previous]?.focus()
  }, [focused, onFocus, returnTo])

  const gentle = occasionTone(occasion) === 'sensitive'
  const aura = auraFor(gentle ? undefined : mood)

  // The cleanup makes this idempotent: timers from a prior run are torn down before a new run
  // schedules its own.
  const stagger = recipient ? 300 : BLOOM_STAGGER_MS
  const flowerSig = flowers.map((f) => f.name).join('|')

  useEffect(() => {
    if (!autoBloom || sprouting) return

    if (instant || skipIntro) {
      setBloomedCount(placed.length)
      return
    }
    setBloomedCount(0)
    const timers: ReturnType<typeof setTimeout>[] = []

    Array.from({ length: placed.length }, (_, i) => {
      const t = setTimeout(() => {
        if (!silent) {
          playBloom(i)
          pulse()
        }
        setBloomedCount(i + 1)
      }, i * stagger)
      timers.push(t)
    })

    return () => timers.forEach(clearTimeout)
  }, [autoBloom, flowerSig, placed.length, silent, stagger, sprouting, instant, skipIntro])

  const drifters =
    !recipient && !sprouting && !gentle && autoBloom && flowers.length > 0
      ? PETAL_DRIFTERS.map((cfg, i) => {
          const flower = flowers[i % flowers.length]!
          return {
            ...cfg,
            color: flower.petalColors[i % flower.petalColors.length]!,
            key: `${flowerSig}-drift-${i}`,
          }
        })
      : []

  const flowerControl = (i: number): ComponentPropsWithRef<'button'> => {
    const flower = flowers[i]!
    const revealed = i < bloomedCount
    return {
      type: 'button',
      disabled: !revealed,
      'aria-hidden': !revealed || undefined,
      'aria-label': flower.name + ': ' + flower.meaning,
      'aria-expanded': focused === i,
      'aria-controls': 'flower-peek',
      ref: (element) => {
        slotRefs.current[i] = element
      },
      title: flower.name,
      // The new meadow can appear under the pointer that just opened the envelope.
      onMouseMove: () => {
        if (revealed && focused !== i && window.matchMedia('(hover: hover) and (pointer: fine)').matches)
          (onPreview ?? onFocus)?.(i)
      },
      onFocus: (event) => {
        if (suppressNextPreview.current) {
          suppressNextPreview.current = false
          return
        }
        if (event.currentTarget.matches(':focus-visible')) onFocus?.(i)
      },
      onClick: (event) => {
        const hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
        onFocus?.(hover || event.detail === 0 || focused !== i ? i : null)
      },
    }
  }

  return (
    <div className={styles.plot}>
      {recipient ? (
        <LivingGarden
          instant={instant}
          sceneRef={sceneRef}
          paused={!visible}
          recipient={recipient}
          placements={placed}
          bloomed={bloomedCount}
          controls={flowerControl}
          focused={focused}
          watered={watered}
          occasion={occasion}
        />
      ) : (
        <div
          className={[
            styles.scene,
            sprouting && styles.sceneCompact,
            variant === 'meadow' && styles.sceneMeadow,
            clay && styles.sceneClay,
          ]
            .filter(Boolean)
            .join(' ')}
          ref={sceneRef}
          data-paused={!visible}
          style={sceneStyle}
        >
          <div className={styles.sky} />
          {isNight && !sprouting && (
            <div className={styles.stars} aria-hidden>
              {STARS.map(([left, top, delay]) => (
                <span
                  key={`${left}-${top}`}
                  className={styles.star}
                  style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }}
                />
              ))}
            </div>
          )}
          {aura && autoBloom && !sprouting && flowers.length > 0 && (
            <div className={`${styles.aura} ${aura.className}`} aria-hidden>
              {aura.marks.map((mark, index) => (
                <span key={`${mood}-${index}`} style={{ animationDelay: `${index * 430}ms` }}>
                  {mark}
                </span>
              ))}
            </div>
          )}
          <div className={styles.garden}>
            {sealed && placed.length > 0 && <SeedBed placements={placed} />}
            {sprouting ? (
              <GrowingRow flowers={flowers} gentle={gentle} />
            ) : (
              <>
                <GardenBee
                  placements={placed}
                  paused={!visible}
                  active={autoBloom && bloomedCount >= placed.length}
                  occasion={occasion}
                  clay={clay}
                />
                {placed.map((p, i) => (
                  <button
                    {...flowerControl(i)}
                    key={placementKey(p.spec, i)}
                    className={
                      focused === i
                        ? `${styles.flowerSlot} ${styles.flowerSlotOn}`
                        : focused !== null
                          ? `${styles.flowerSlot} ${styles.flowerSlotOff}`
                          : styles.flowerSlot
                    }
                    style={{
                      left: `${p.left}%`,
                      zIndex: focused === i ? 20 : p.zIndex,
                      ['--depth' as string]: String(p.depth),
                    }}
                  >
                    <FlowerSVG flower={p.spec} index={i} bloomed={i < bloomedCount} swayDelay={i} />
                  </button>
                ))}
              </>
            )}
          </div>
          {sealed && (
            <div className={styles.moteLayer} aria-hidden>
              {MOTES.map(([left, top, delay], i) => (
                <span
                  key={i}
                  className={styles.mote}
                  style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }}
                />
              ))}
            </div>
          )}
          <div className={styles.ground}>
            <div className={styles.groundTop} />
            <SoilLine />
            <div className={styles.groundBase} />
          </div>
          {drifters.length > 0 && (
            <div className={styles.petalLayer} aria-hidden>
              {drifters.map((p) => (
                <span
                  key={p.key}
                  className={styles.driftPetal}
                  style={{
                    ['--start-x' as string]: `${p.startX}%`,
                    ['--drift-x' as string]: `${p.driftX}%`,
                    ['--size' as string]: `${p.size}px`,
                    ['--color' as string]: p.color,
                    ['--delay' as string]: `${p.delay}ms`,
                    ['--duration' as string]: `${p.duration}ms`,
                    ['--rotate' as string]: `${p.rotate}deg`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
      {focused !== null && flowers[focused] && (
        <FlowerPeek
          key={focused}
          flower={flowers[focused]}
          index={focused}
          journalGardenId={journalGardenId}
          journalFrom={recipient?.from}
          onClose={closeAndRestoreFocus}
          readOnly={readOnly}
        />
      )}
    </div>
  )
}
