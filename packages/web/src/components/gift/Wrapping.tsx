import { useState } from 'react'
import type { GardenData } from '../../garden'
import { OgCard } from '../../lib/imageCards'
import { useShareActions } from '../../lib/useShareActions'
import type { StudioProps } from './GiftStudio'
import Parcel from './Parcel'
import DesignPicker from './DesignPicker'
import { Blossom, Icon, Sheet, Stage } from './Primitives'

const materials = [
  { key: 'paper', label: 'Paper', choices: ['Blush', 'Sage', 'Ivory'] },
  { key: 'ribbon', label: 'Silk ribbon', choices: ['Pine', 'Merlot', 'Honey'] },
  { key: 'seal', label: 'Wax seal', choices: ['Daisy', 'Sun', 'Star'] },
] as const

function Opening({ garden, close }: { garden: GardenData; close: () => void }) {
  return (
    <Sheet label="Opened garden" close={close}>
      <div className="gw-read">
        <OgCard {...garden} />
        <div>
          <h2>For {garden.to?.trim() || 'you'}</h2>
          <p>{garden.message}</p>
          {garden.from && <em>— {garden.from}</em>}
        </div>
      </div>
    </Sheet>
  )
}

export function Wrap({ garden, options, update, next }: StudioProps & { next: () => void }) {
  const [modal, show] = useState<'opening' | 'zoom' | null>(null)
  const name = garden.to?.trim() || 'you'
  const parcel = (
    <Parcel
      design={options.design}
      name={name}
      paper={options.paper}
      ribbon={options.ribbon}
      seal={options.seal}
    />
  )
  const open = () => show('opening')
  return (
    <section className="gw-desk">
      <Stage type="wrap" flowers={garden.flowers} open={() => show('zoom')}>
        <div className="gw-parcel">
          {parcel}
          <button type="button" className="gw-surface" onClick={open} aria-label="Open garden preview" />
        </div>
        <button type="button" className="gw-under" onClick={open}>
          Preview opening <Icon kind="next" w={16} />
        </button>
      </Stage>
      <div className="gw-inside gw-wrapping">
        <small className="gw-kicker">For {name}</small>
        <h2>
          One last <em>touch.</em>
        </h2>
        <DesignPicker selected={options.design} select={(design) => update({ design })} />

        {materials.map(({ key, label, choices }, i) => (
          <div key={key} role="group" aria-label={label} className={'gw-sel gw-sel' + i}>
            <span>
              {label}
              {!options.design && <small>{choices[options[key]]}</small>}
            </span>
            <div>
              {choices.map((title, tone) => (
                <button
                  title={title}
                  aria-label={title}
                  key={title}
                  type="button"
                  data-tone={tone}
                  aria-pressed={!options.design && tone === options[key]}
                  onClick={() => update({ design: undefined, [key]: tone })}
                >
                  <i>{key === 'seal' ? ['✿', '☀', '✦'][tone] : ''}</i>
                </button>
              ))}
            </div>
          </div>
        ))}
        <button type="button" className="gw-primary" onClick={next}>
          Preview message <Icon kind="next" w={20} />
        </button>
      </div>
      {modal === 'opening' && <Opening garden={garden} close={() => show(null)} />}
      {modal === 'zoom' && (
        <Sheet label="Enlarged gift" close={() => show(null)}>
          <div className="gw-magnified">{parcel}</div>
        </Sheet>
      )}
    </section>
  )
}

function Send({ garden, url, caption }: { garden: GardenData; url: string; caption: string }) {
  const { canShare, shareError, shareStatus, handleShare, copied, handleCopy } = useShareActions(
    url,
    garden.to || '',
    garden.from,
    garden.flowers,
    garden.occasion || '',
    caption,
  )
  const label = caption ? 'Copy message' : 'Copy link'
  return (
    <>
      <div className="gw-split">
        {canShare && (
          <button
            type="button"
            className="gw-primary"
            onClick={() => void handleShare()}
            disabled={shareStatus !== null}
          >
            {shareStatus === 'sharing'
              ? 'Sharing…'
              : shareStatus === 'shared'
                ? 'Sheet closed'
                : 'Share gift'}
            <Icon kind="share" w={18} />
          </button>
        )}
        <button
          type="button"
          className={canShare ? 'gw-secondary' : 'gw-primary'}
          onClick={() => void handleCopy()}
        >
          {copied ? 'Copied' : label}
        </button>
      </div>
      {shareError ? (
        <div role="alert">
          <p className="gw-error">{shareError}</p>
          <textarea
            className="gw-fallback"
            readOnly
            aria-label="Message and garden link"
            value={[caption, url].filter(Boolean).join('\n')}
            onFocus={(e) => e.target.select()}
          />
        </div>
      ) : (
        <small className="gw-discreet" role="status">
          {copied
            ? 'Ready to paste.'
            : caption
              ? 'Includes your wrapped link.'
              : 'Only your wrapped link will be shared.'}
        </small>
      )}
    </>
  )
}

export function Message({ garden, options, update, url }: StudioProps) {
  const [opened, show] = useState(false)
  const { paper, ribbon, seal, cover, caption } = options
  const name = garden.to?.trim() || 'you'
  return (
    <section className="gw-desk">
      <Stage type="message">
        <div className="gw-chat">
          <div className="gw-to">
            <Blossom flowers={garden.flowers} n={1} />
            <strong>{name}</strong>
          </div>
          <div className="gw-bubbles">
            {caption.trim() && <div className="gw-bubble">{caption.trim()}</div>}
            <button
              type="button"
              aria-label="Open garden preview"
              onClick={() => show(true)}
              className="gw-link"
            >
              <div className={'gw-cover' + (cover ? ' gw-opened' : '')}>
                {cover ? (
                  <OgCard {...garden} />
                ) : (
                  <Parcel design={options.design} mini name="you" paper={paper} ribbon={ribbon} seal={seal} />
                )}
              </div>
              <div>
                <b>A garden for {name}</b>
                <small>{new URL(url).host}</small>
              </div>
            </button>
          </div>
        </div>
      </Stage>
      <div className="gw-inside">
        <small className="gw-kicker">Link preview</small>
        <h2>
          A little <em>hello.</em>
        </h2>
        <p>Try a few words to go with the link.</p>
        <label className="gw-captionbox">
          Message
          <textarea
            rows={2}
            maxLength={88}
            value={caption}
            onChange={(e) => update({ caption: e.target.value })}
            placeholder="Add a message…"
          />
        </label>
        <div className="gw-pair" role="group" aria-label="Link artwork">
          {['Sealed gift', 'Garden'].map((label, i) => (
            <button type="button" key={label} aria-pressed={cover === i} onClick={() => update({ cover: i })}>
              <Icon kind={i ? 'story' : 'wrap'} />
              {label}
            </button>
          ))}
        </div>
        <Send garden={garden} url={url} caption={caption.trim()} />
        <button className="gw-extra" type="button" onClick={() => show(true)}>
          Preview opening
        </button>
      </div>
      {opened && <Opening garden={garden} close={() => show(false)} />}
    </section>
  )
}
