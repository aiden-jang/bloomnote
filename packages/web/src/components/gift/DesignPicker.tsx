import { memo, useId } from 'react'
import { wrapDesigns, type WrapDesign } from '../../lib/giftWrap'
import { stationery } from './stationery'
import { PaperPrint } from './PaperPrint'
import styles from './DesignPicker.module.css'

const Sample = memo(function Sample({ design }: { design: WrapDesign }) {
  const id = 'sample' + useId().replace(/[^a-z0-9]/gi, '')
  const { paper, silk } = stationery[design]
  return (
    <svg aria-hidden="true" viewBox="0 0 100 66" focusable="false">
      <PaperPrint design={design} id={id} />
      <rect x="5" y="6" width="90" height="55" rx="3" fill={paper[2]} stroke={paper[3]} strokeWidth=".6" />
      <path d="M5 60L50 23L95 60Z" fill={paper[1]} />
      <path d="M5 7L47 40Q50 43 53 40L95 7" fill={paper[0]} stroke={paper[3]} strokeWidth="1" />
      <rect x="5" y="6" width="90" height="55" rx="3" fill={'url(#' + id + 'print)'} opacity=".5" />
      <path d="M23 6V61M5 36H95" stroke={silk[1]} strokeWidth="9" />
      <path d="M23 6V61M5 36H95" stroke={silk[3]} strokeWidth="6" />
      <path
        d="M23 35Q-1 15 12 35L23 37Q44 30 36 23Q32 23 23 35L12 49L19 47L25 36L31 51L34 45Z"
        fill={silk[2]}
        stroke={silk[1]}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <circle cx="23" cy="35" r="4" fill={silk[3]} />
      <use href={'#' + id + 'motif'} transform="translate(62 35) rotate(11) scale(.72)" />
    </svg>
  )
})

export default function DesignPicker({
  selected,
  select,
}: {
  selected: WrapDesign | undefined
  select: (design: WrapDesign | undefined) => void
}) {
  return (
    <>
      <div role="group" aria-label="Flower Post designs" className={styles.designs}>
        {wrapDesigns.map((design) => (
          <button
            key={design}
            type="button"
            aria-label={stationery[design].label}
            aria-pressed={selected === design}
            onClick={() => select(design)}
          >
            <Sample design={design} />
            <span>{stationery[design].label}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className={styles.custom}
        aria-pressed={!selected}
        onClick={() => select(undefined)}
      >
        Mix your own
      </button>
    </>
  )
}
