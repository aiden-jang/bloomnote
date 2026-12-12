import { occasionTone } from '../lib/occasions'
import type { ReactNode } from 'react'
import type { FlowerSpec } from '../garden'
import FlowerSVG from './FlowerSVG'
import LetterHeader from './LetterHeader'
import styles from './ComposerFrame.module.css'

export default function ComposerFrame({
  intro,
  replyContext,
  occasion,
  flowers,
  demo,
  writing,
  children,
  footer,
}: {
  intro: string | undefined
  replyContext?: ReactNode
  occasion: string
  flowers: FlowerSpec[]
  demo: boolean
  writing: boolean
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className={styles.wrap} data-letter-page="writing">
      <LetterHeader brandHeading />
      <div
        className={`${styles.studio} ${writing ? styles.writing : ''} ${replyContext ? styles.replying : ''}`}
      >
        {intro && (
          <div className={styles.intro}>
            <div className={styles.introCopy}>
              <h2 className={styles.headline}>
                A note.
                <br />
                With flowers.
              </h2>
              <p className={styles.subtitle}>{intro}</p>
            </div>
            {demo && (
              <aside className={styles.specimen} aria-label="Garden preview">
                <div className={styles.flowers} aria-hidden="true">
                  {flowers.slice(0, 4).map((flower, index) => (
                    <span key={`${flower.name}-${index}`}>
                      <FlowerSVG flower={flower} index={index} bloomed staticRender />
                    </span>
                  ))}
                </div>
                <p className={styles.specimenLabel}>A garden, grown from a note.</p>
                <p className={styles.caption}>
                  {occasionTone(occasion) === 'ordinary' ? 'No vase required.' : 'A garden for your note.'}
                </p>
              </aside>
            )}
          </div>
        )}
        {replyContext}
        <div className={styles.workspace}>{children}</div>
      </div>
      {footer}
    </div>
  )
}
