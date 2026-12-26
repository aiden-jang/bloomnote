import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type RefObject } from 'react'
import type { GardenData } from '../garden'
import { placementKey, type Placement } from '../lib/scene'
import { occasionTone } from '../lib/occasions'
import { meadowPlacement } from '../lib/meadow'
import { useMeadowTime } from '../lib/useMeadowTime'
import type { RitualTime } from '../lib/rituals'
import { withoutLeadingFlowerName } from '../lib/flowerMeaning'
import { flowerBoxHeight, flowerHeadOffset } from './FlowerSVG'
import { Scenery, Fringe } from './Landscape'
import { scatter } from './LandscapeDetail'
import MeadowFlower from './MeadowFlower'
import GardenBee from './GardenBee'
import styles from './LivingGarden.module.css'

type FlowerControls = (index: number) => ComponentPropsWithRef<'button'>
type Recipient = Pick<GardenData, 'from' | 'to'>
interface GardenProps {
  paused?: boolean
  instant?: boolean
  placements: Placement[]
  occasion?: string | undefined
  watered: boolean
}
interface Props extends GardenProps {
  sceneRef: RefObject<HTMLDivElement>
  recipient: Recipient
  bloomed: number
  controls: FlowerControls
  focused: number | null
}
interface PictureProps extends GardenProps {
  time: RitualTime
  aspect: number
  focused: number | null
  controls: FlowerControls
  bloomed: number
  replay?: number
}

function ZoomIcon({ close = false }: { close?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      fill="none"
      width="19"
      height="19"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <path d={close ? 'm6 6 12 12M6 18 18 6' : 'M4 10V4H10 M14 4H20V10 M20 14V20H14 M10 20H4V14'} />
    </svg>
  )
}

function Picture({
  paused = false,
  instant,
  time,
  aspect,
  placements,
  controls,
  focused,
  watered,
  occasion,
  bloomed,
  replay,
}: PictureProps) {
  const id = 'lake' + useId().replace(/[^a-z0-9]/gi, '')
  const ratio = aspect / 1.5
  const full = replay !== undefined
  const gentle = occasionTone(occasion) === 'sensitive'
  const [alreadyWet] = useState(watered)
  const plants = placements.map((p, i) => ({
    ...p,
    ...meadowPlacement(i, placements.length, flowerBoxHeight(p.spec), aspect),
  }))
  return (
    <>
      <svg className={styles.back} aria-hidden viewBox="0 0 1200 800" preserveAspectRatio="none">
        <Scenery time={time} id={id} ratio={ratio} />
      </svg>
      {plants.map(({ spec, top, left, width, base, lean, zIndex }, i) => (
        <button
          {...controls(i)}
          key={placementKey(spec, i)}
          className={styles.slot}
          data-selected={focused === i}
          style={{
            left: left + '%',
            top: top + '%',
            height: base - top + '%',
            width: width + '%',
            zIndex: focused === i ? 20 : zIndex,
          }}
        >
          {i < bloomed && (
            <MeadowFlower
              key={replay}
              flower={spec}
              index={i}
              lean={lean}
              wet={watered || time === 'morning'}
              pour={!full && watered && !alreadyWet && !gentle}
              grow={full ? !!replay : !instant}
              delay={full ? 300 * i : 0}
            />
          )}
        </button>
      ))}
      <svg className={styles.front} aria-hidden viewBox="0 0 1200 800" preserveAspectRatio="none">
        <Fringe time={time} id={id} ratio={ratio} />
        {!gentle &&
          Array.from({ length: 10 }, (_, i) => (
            <g
              key={i}
              transform={`translate(${Math.round(1200 * scatter(5 * i + 71))} ${140 + scatter(i) * 530}) scale(${1 / ratio} 1)`}
            >
              <g
                className={styles.petal}
                style={{ animationDelay: -1.9 * i + 's', animationDuration: 11 + scatter(i) * 7 + 's' }}
              >
                <path
                  fill={['#ffada8', '#f9dfbe', '#e6bbdb'][i % 3]}
                  d="M-9 0Q-2-8 10-2Q3 8-9 0Z"
                  opacity={time === 'night' ? 0.55 : 0.8}
                />
              </g>
            </g>
          ))}
      </svg>
      {!full && (
        <GardenBee
          placements={plants}
          perches={plants.map(
            ({ top, base, spec }) =>
              100 - base + ((base - top) * flowerHeadOffset(spec)) / flowerBoxHeight(spec) + 5,
          )}
          paused={paused}
          active={bloomed >= plants.length}
          occasion={occasion}
          clay={plants.some((p) => p.spec.artVersion === 3)}
        />
      )}
    </>
  )
}

function FullGarden({
  recipient,
  placements,
  time,
  watered,
  occasion,
}: { recipient: Recipient; time: RitualTime } & GardenProps) {
  const frame = useRef<HTMLDivElement>(null)
  const [aspect, setAspect] = useState(1.5)
  const [selected, pick] = useState<number | null>(null)
  const [replay, repeat] = useState(0)
  const selectedFlower = selected === null ? null : placements[selected]?.spec
  const slots = useRef<Array<HTMLButtonElement | null>>([])
  useLayoutEffect(() => {
    const el = frame.current
    if (!el) return
    const measure = () => {
      if (el.clientHeight && el.clientWidth) setAspect(el.clientWidth / el.clientHeight)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const controls: FlowerControls = (i) => {
    const flower = placements[i]!.spec
    return {
      type: 'button',
      'aria-label': `${flower.name}: ${flower.meaning}`,
      'aria-pressed': selected === i,
      onClick: () => pick(selected === i ? null : i),
      ref: (el) => {
        slots.current[i] = el
      },
    }
  }
  return (
    <div className={styles.full} ref={frame} data-time={time}>
      <Picture
        time={time}
        aspect={aspect}
        placements={placements}
        controls={controls}
        focused={selected}
        watered={watered}
        occasion={occasion}
        bloomed={placements.length}
        replay={replay}
      />
      <div className={styles.poem}>
        {recipient.from && <p>from {recipient.from}</p>}
        <h2>For {recipient.to || 'you'}.</h2>
      </div>
      {selectedFlower && (
        <button
          type="button"
          className={styles.meaning}
          onClick={() => {
            if (selected !== null) slots.current[selected]?.focus()
            pick(null)
          }}
        >
          <i>{selectedFlower.name}</i>
          {withoutLeadingFlowerName(selectedFlower.name, selectedFlower.meaning)}
        </button>
      )}
      <div className={styles.foot}>
        <span>Bloomnote</span>
        <button
          type="button"
          onClick={() => {
            pick(null)
            repeat((n) => n + 1)
          }}
        >
          <span aria-hidden>↻</span> Watch it bloom
        </button>
      </div>
    </div>
  )
}

export default function LivingGarden({
  paused = false,
  instant,
  recipient,
  sceneRef,
  placements,
  bloomed,
  focused,
  controls,
  watered,
  occasion,
}: Props) {
  const time = useMeadowTime()
  const [open, setOpen] = useState(false)
  const expand = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const common = { time, placements, watered, occasion }
  return (
    <>
      <div
        ref={sceneRef}
        className={styles.scene}
        data-meadow=""
        data-time={time}
        data-watered={watered}
        data-paused={open || paused}
      >
        <Picture
          {...common}
          paused={open || paused}
          instant={!!instant}
          controls={controls}
          focused={focused}
          aspect={1.5}
          bloomed={bloomed}
        />
        <button
          ref={expand}
          type="button"
          className={styles.zoom}
          aria-label="Expand garden"
          onClick={(event) => {
            // Safari doesn't focus a button tapped with a pointer. Give the dialog a return target.
            event.currentTarget.focus({ preventScroll: true })
            dialog.current?.showModal()
            setOpen(true)
          }}
        >
          <ZoomIcon />
        </button>
      </div>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="Garden in full screen"
        onClose={() => {
          setOpen(false)
          expand.current?.focus({ preventScroll: true })
        }}
      >
        <button
          type="button"
          className={styles.zoom}
          aria-label="Close garden"
          onClick={() => dialog.current?.close()}
        >
          <ZoomIcon close />
        </button>
        {open && <FullGarden {...common} recipient={recipient} />}
      </dialog>
    </>
  )
}
