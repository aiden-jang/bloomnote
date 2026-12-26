import { occasionTone } from '../lib/occasions'
import type { ReactNode, RefObject } from 'react'
import type { FlowerSpec } from '../garden'
import FlowerSVG from './FlowerSVG'
import DeskPlant from './DeskPlant'
import LetterHeader from './LetterHeader'
import styles from './ComposerFrame.module.css'

export default function ComposerFrame({
  portrait,
  visible,
  recovered,
  replyContext,
  occasion,
  samples,
  stage,
  writing,
  children,
  footer,
}: {
  portrait: RefObject<HTMLDivElement>
  visible: boolean
  recovered: boolean
  replyContext?: ReactNode
  occasion: string
  samples: FlowerSpec[] | undefined
  stage: 'pot' | 'sprout' | 'bud'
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
        {writing && (
          <div className={styles.intro}>
            <div className={styles.introCopy}>
              <h2 className={styles.headline}>
                A note.
                <br />
                With flowers.
              </h2>
              <p className={styles.subtitle} role={recovered ? 'status' : undefined}>
                {recovered
                  ? 'Your draft is still here. Pick up wherever you left off.'
                  : replyContext
                    ? 'A garden came your way. Leave something back.'
                    : 'Write someone a note. We’ll grow a garden from the details.'}
              </p>
            </div>
            <div ref={portrait} className={styles.portrait} data-paused={!visible}>
              {samples && (
                <aside className={styles.specimen} aria-label="Garden preview">
                  <div className={styles.flowers} aria-hidden="true">
                    {samples.slice(0, 4).map((flower, index) => (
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
              <DeskPlant stage={stage} playful={occasionTone(occasion) === 'ordinary'} />
            </div>
          </div>
        )}
        {replyContext}
        <div className={styles.workspace}>{children}</div>
      </div>
      {footer}
    </div>
  )
}
