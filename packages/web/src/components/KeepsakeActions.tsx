import type { GardenData, FlowerSpec } from '../garden'
import type { useRecipientKeepsakes } from '../lib/useRecipientKeepsakes'
import { postcardLink } from '../lib/giftWrap'
import FlowerSVG from './FlowerSVG'
import styles from './KeepsakeActions.module.css'

type Actions = ReturnType<typeof useRecipientKeepsakes>

const icons = {
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  copy: 'M9 9h11v12H9z M15 6V3H4v12h2',
  print: 'M7 8V3h10v5M6 17H3V9h18v8h-3 M7 14h10v7H7z M17.5 11.5h.6',
  replay: 'M3.5 11A8.5 8.5 0 1 1 6 18M3.5 5v6h6',
}

function Icon({ kind }: { kind: keyof typeof icons }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d={icons[kind]} />
    </svg>
  )
}

function Bouquet({ flowers }: { flowers: FlowerSpec[] }) {
  return (
    <span className={styles.bouquet} style={{ flexGrow: flowers.length }}>
      {flowers.map((flower, index) => (
        <span key={index}>
          <FlowerSVG flower={flower} index={index} bloomed staticRender />
        </span>
      ))}
    </span>
  )
}

const statusText = {
  saving: 'making image…',
  shared: 'share sheet closed',
  downloaded: 'download started',
}

function ImageButton({
  flowers,
  previous,
  status,
  onSave,
}: {
  flowers: FlowerSpec[]
  previous?: GardenData
  status: Actions['imageStatus']
  onSave: Actions['handleSaveImage']
}) {
  const label = previous ? 'Both gardens' : 'This garden'
  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => void onSave()}
      disabled={status !== null}
      aria-label={
        status ? undefined : previous ? 'Save both gardens as an image' : 'Save this garden as an image'
      }
    >
      <span className={styles.picture} data-duet={!!previous} aria-hidden="true">
        {previous && <Bouquet flowers={previous.flowers} />}
        <Bouquet flowers={flowers} />
      </span>
      <span className={styles.label}>
        <span aria-live="polite">{status ? statusText[status] : label}</span>
        <Icon kind="download" />
      </span>
    </button>
  )
}

export default function KeepsakeActions({
  gardenId,
  garden,
  actions,
  onReplay,
}: {
  gardenId: string
  garden: GardenData
  actions: Actions
  onReplay: () => void
}) {
  const { flowers, previous, message } = garden
  const { imageStatus, duetStatus, noteCopied, handleSaveImage, handleSaveDuet, handleCopyNote } = actions
  return (
    <div className={styles.actions}>
      <p>Save as an image</p>
      <div className={styles.cards}>
        <ImageButton flowers={flowers} status={imageStatus} onSave={handleSaveImage} />
        {previous && (
          <ImageButton flowers={flowers} previous={previous} status={duetStatus} onSave={handleSaveDuet} />
        )}
      </div>
      <div className={styles.paper}>
        {message && (
          <button type="button" onClick={() => void handleCopyNote()} disabled={noteCopied}>
            <Icon kind="copy" />
            <span aria-live="polite">{noteCopied ? 'Note copied' : 'Copy note'}</span>
          </button>
        )}
        <a href={postcardLink(gardenId, window.location.search)}>
          <Icon kind="download" />
          Make a postcard
        </a>
        <button type="button" onClick={() => window.print()}>
          <Icon kind="print" />
          Print garden
        </button>
      </div>
      <button type="button" className={styles.replay} onClick={onReplay}>
        <Icon kind="replay" />
        Watch it bloom again
      </button>
    </div>
  )
}
