import { useEffect, useMemo, useRef, useState } from 'react'
import { recapData, recapMonths, type AlmanacGarden } from '../lib/almanac'
import { downloadBlob, rasterize } from '../lib/gardenImage'
import type { GardenResponse } from '../lib/water'
import AlmanacPrint, { skies, type PrintProps } from './AlmanacPrint'
import styles from './AlmanacRecap.module.css'

function ShareCard({ art, month, close }: { art: PrintProps; month: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [file, setFile] = useState<File>()
  const [sharing, setSharing] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    let active = true
    async function prepare() {
      try {
        const png = await rasterize(<AlmanacPrint {...art} />, 480, 600)
        if (!png.size) throw new Error('Empty image')
        if (active) setFile(new File([png], 'bloomnote-' + month + '.png', { type: 'image/png' }))
      } catch {
        if (!active) return
        const svg = panel.querySelector('svg')!
        const content = new XMLSerializer().serializeToString(svg)
        setFile(new File([content], 'bloomnote-' + month + '.svg', { type: 'image/svg+xml' }))
      }
    }
    void prepare()
    return () => {
      active = false
      panel.close()
    }
  }, [art, month])
  async function share() {
    if (!file || sharing) return
    setSharing(true)
    setError('')
    try {
      await navigator.share({ files: [file] })
    } catch (e) {
      if (!(e instanceof Error && e.name === 'AbortError'))
        setError('Couldn’t share this card. You can still save it.')
    } finally {
      setSharing(false)
    }
  }
  const png = file?.type === 'image/png'
  return (
    <dialog ref={dialog} className={styles.modal} aria-label="Preview share card" onCancel={close}>
      <button type="button" className={styles.close} aria-label="Close preview" onClick={close}>
        ×
      </button>
      <AlmanacPrint {...art} />
      <div className={styles.tools}>
        {file ? (
          <>
            <button type="button" className={styles.button} onClick={() => downloadBlob(file, file.name)}>
              Save {png ? 'PNG' : 'SVG'}
            </button>
            {png && typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] }) && (
              <button type="button" className={styles.button} onClick={() => void share()} disabled={sharing}>
                Share card
              </button>
            )}
          </>
        ) : (
          <p role="status">Preparing print…</p>
        )}
        {file && !png && <p role="status">PNG export isn’t available. You can save a vector copy instead.</p>}
        {error && <p role="alert">{error}</p>}
      </div>
    </dialog>
  )
}

export default function AlmanacRecap({
  gardens,
  responses,
}: {
  gardens: AlmanacGarden[]
  responses: Record<string, GardenResponse>
}) {
  const months = useMemo(() => recapMonths(gardens), [gardens])
  const [selected, select] = useState('')
  const [theme, setTheme] = useState(0)
  const [show, toggle] = useState(false)
  const [preview, setPreview] = useState<PrintProps | null>(null)
  const month = months.find((x) => x.key === selected) ?? months[0]
  if (!month) return null
  const data = recapData(month, responses)
  const art = { data, theme, show }
  return (
    <section className={styles.recap} aria-label="Monthly garden recap">
      <div className={styles.printplace}>
        <div>
          <AlmanacPrint {...art} />
        </div>
      </div>
      <div className={styles.options}>
        {months.length > 1 ? (
          <select
            className={styles.month}
            aria-label="Recap month"
            value={month.key}
            onChange={(event) => select(event.target.value)}
          >
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {m.date.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
              </option>
            ))}
          </select>
        ) : (
          <span className={styles.small}>
            {data.month} {data.year}
          </span>
        )}
        <h2>
          Your month <br />
          in bloom.
        </h2>
        <p>
          A keepsake for the gardens you sent in {data.month}. You can include how many you sent and the
          responses so far.
        </p>
        <div className={styles.swatchrow} role="group" aria-label="Choose a sky">
          {skies.map((v, i) => (
            <button type="button" key={v.name} aria-pressed={theme === i} onClick={() => setTheme(i)}>
              <i style={{ background: 'linear-gradient(' + v.sky.slice(0, 3).join(',') + ')' }} />
              {v.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={show}
          className={styles.counts}
          onClick={() => toggle(!show)}
        >
          <i />
          Show counts on the card
        </button>
        <button
          type="button"
          className={styles.button}
          aria-haspopup="dialog"
          onClick={() => setPreview(art)}
        >
          <svg
            viewBox="0 0 24 24"
            width="21"
            height="21"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 15V3m-4 4 4-4 4 4M6 10H4v11h16V10h-2" />
          </svg>
          Preview share card
        </button>
        <small>Names, notes and garden links stay private.</small>
      </div>
      {preview && <ShareCard art={preview} month={month.key} close={() => setPreview(null)} />}
    </section>
  )
}
