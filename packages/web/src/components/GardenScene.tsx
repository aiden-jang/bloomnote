import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type CSSProperties,
  type ComponentPropsWithRef,
} from 'react'
import FlowerSVG, { flowerBoxHeight } from './FlowerSVG'
import type { FlowerSpec, GardenData } from '../garden'
import LivingGarden from './LivingGarden'
import { useSceneMotion } from '../lib/useSceneMotion'
import { prefersReducedMotion } from '../lib/motion'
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
  WAIT_SPROUTS,
  MOTES,
  SoilLine,
  SeedBed,
  GhostSprout,
} from './GardenScenery'
import styles from './GardenScene.module.css'
import { gradientFor, mixHex, placeFlowers, placementKey } from '../lib/scene'

const GARDEN_MIN_HEIGHT = 200

export const BLOOM_STAGGER_MS = 500

const BLOOM_HOLD_MS = 1000

interface Props {
  variant?: 'plot' | 'meadow'
  flowers: FlowerSpec[]
  autoBloom: boolean
  onAllBloomed?: () => void
  occasion?: string | undefined
  mood?: string | undefined
  sprouting?: boolean
  sealed?: boolean
  silent?: boolean
  compact?: boolean
  draftGrowth?: 0 | 1 | 2 | 3
  focused?: number | null
  onPreview?: (index: number | null) => void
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
  onAllBloomed,
  occasion,
  mood,
  sprouting = false,
  sealed = false,
  silent = false,
  compact = false,
  draftGrowth = 0,
  focused = null,
  onFocus,
  onPreview,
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
  const [bloomedCount, setBloomedCount] = useState(0)
  const placed = placeFlowers(flowers)
  /* Focus returns to the flower that opened the panel, so tabbing carries on from there rather
     than restarting at the top of the page. */
  const slotRefs = useRef<Array<HTMLButtonElement | null>>([])
  /* A click focuses the button too, so a plain onFocus would set `focused` before onClick's toggle
     runs and the click would close what it just opened. `:focus-visible` excludes mouse clicks. */
  const suppressNextPreview = useRef(false)
  const closeAndRestoreFocus = useCallback(() => {
    const previous = focused
    onFocus?.(null)
    // Handing focus back counts as keyboard focus, so without this the preview reopens the panel
    // Escape just closed.
    suppressNextPreview.current = true
    if (previous !== null) slotRefs.current[previous]?.focus()
  }, [focused, onFocus])

  const gentle = occasionTone(occasion) === 'sensitive'
  const aura = auraFor(gentle ? undefined : mood)

  // The cleanup makes this idempotent: timers from a prior run are torn down before a new run
  // schedules its own.
  const stagger = recipient ? 300 : BLOOM_STAGGER_MS
  const flowerSig = flowers.map((f) => f.name).join('|')

  useEffect(() => {
    if (!autoBloom) return

    if (prefersReducedMotion()) {
      setBloomedCount(placed.length)
      onAllBloomed?.()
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
    if (placed.length > 0 && onAllBloomed) {
      timers.push(setTimeout(onAllBloomed, (placed.length - 1) * stagger + BLOOM_HOLD_MS))
    }

    return () => timers.forEach(clearTimeout)
  }, [autoBloom, flowerSig, placed.length, onAllBloomed, silent, stagger])

  const drifters =
    !recipient && !gentle && autoBloom && flowers.length > 0
      ? PETAL_DRIFTERS.map((cfg, i) => {
          const flower = flowers[i % flowers.length]!
          return {
            ...cfg,
            color: flower.petalColors[i % flower.petalColors.length]!,
            key: `${flowerSig}-drift-${i}`,
          }
        })
      : []

  const showGhostSprout = flowers.length === 0

  const sceneRef = useRef<HTMLDivElement>(null)
  useSceneMotion(sceneRef)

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
      onMouseEnter: () => {
        if (revealed && window.matchMedia('(hover: hover) and (pointer: fine)').matches)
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
          sceneRef={sceneRef}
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
          // Compact only ever applies to an empty plot, so a stale flag can never crop a real garden.
          className={[
            styles.scene,
            compact && flowers.length === 0 && styles.sceneCompact,
            variant === 'meadow' && styles.sceneMeadow,
            clay && styles.sceneClay,
          ]
            .filter(Boolean)
            .join(' ')}
          ref={sceneRef}
          style={sceneStyle}
        >
          <div className={styles.sky} />
          {isNight && (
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
          {aura && autoBloom && flowers.length > 0 && (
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
            {showGhostSprout &&
              (sprouting ? (
                <div className={styles.sproutRow} aria-hidden>
                  {WAIT_SPROUTS.map(([left, scale, delay], i) => (
                    <span
                      key={i}
                      className={styles.sproutSlot}
                      style={{
                        ['--left' as string]: `${left}%`,
                        ['--scale' as string]: String(scale),
                        ['--sprout-delay' as string]: `${delay}s`,
                      }}
                    >
                      <GhostSprout growth={3} />
                    </span>
                  ))}
                </div>
              ) : (
                <GhostSprout growth={draftGrowth} />
              ))}
            <GardenBee
              placements={placed}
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
