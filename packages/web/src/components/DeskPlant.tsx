import { memo } from 'react'
import { usePetalHat } from '../lib/usePetalHat'
import ClayBee from './ClayBee'
import ClayPaint, { useClayPaint } from './ClayPaint'
import { PostBloom } from './PaperFlower'
import styles from './DeskPlant.module.css'

const poses = {
  pot: 'A little terracotta pot',
  sprout: 'A sprout with two leaves',
  bud: 'A pink bud on the sprout',
  bloom: 'An open pink flower',
}

function DeskBee() {
  const { hat, toggleHat } = usePetalHat()
  return (
    <button
      type="button"
      className={styles.bee}
      aria-label="give the bee a petal hat"
      aria-pressed={hat}
      onClick={toggleHat}
    >
      <ClayBee hat={hat} petalColor="#ff9fae" />
    </button>
  )
}

function PotFace() {
  return (
    <g>
      <g fill="#f56e69" opacity=".72">
        <ellipse cx="142" cy="220" rx="8" ry="4" />
        <ellipse cx="208" cy="220" rx="8" ry="4" />
      </g>
      {[152, 198].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="212" rx="4.2" ry="5.5" fill="#432c2a" />
          <circle cx={x - 1} cy="210" r="1.5" fill="white" />
        </g>
      ))}
      <path d="M169 216q6 8 12 0" stroke="#482d28" strokeLinecap="round" fill="none" strokeWidth="3.2" />
    </g>
  )
}

interface Props {
  stage: keyof typeof poses
  playful: boolean
}

export default memo(function DeskPlant({ stage, playful }: Props) {
  const { id, paint } = useClayPaint()
  return (
    <div className={styles.plant} data-plant={stage} data-playful={playful}>
      <svg viewBox="0 0 360 278" role="img" aria-label={poses[stage]} focusable="false">
        <ClayPaint
          id={id}
          colors={{ terra: '#ffa374', leaf: '#a1c764', blush: '#ff9fae', gold: '#ffc744' }}
        />
        <defs>
          <linearGradient id={id + '-lip'} x2="0" y2="1">
            <stop stopColor="#fff" stopOpacity=".65" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <g id={id + '-leaf-shape'}>
            <path d="M0 0C-33 11-77-12-81-47Q-21-60 0 0" fill={paint('leaf')} />
            <path
              d="M-58-36Q-18-20 0 0"
              fill="none"
              stroke="#326932"
              strokeOpacity=".46"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <path
              d="M-63-42Q-45-45-30-35"
              fill="none"
              stroke="#f6f8b2"
              strokeOpacity=".52"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        </defs>
        <ellipse cx="176" cy="249" rx="124" ry="11" fill="#5e3927" opacity=".16" className={styles.shadow} />
        <ellipse cx="175" cy="249" rx="66" ry="8" fill="#523323" opacity=".18" />
        <path d="M102 166Q100 231 133 245Q175 261 219 245Q249 232 248 166Z" fill={paint('terra')} />
        <path d="M102 175Q168 206 248 175L247 187Q180 216 103 187Z" fill="#57241f" opacity=".15" />
        <path d="M96 158C97 130 254 130 255 158V173C255 200 96 200 96 173Z" fill={paint('terra')} />
        <ellipse cx="175" cy="157" rx="79" ry="18" fill={paint('lip')} />
        <ellipse cx="175" cy="157" rx="69" ry="13" fill="#8c4c36" />
        <ellipse cx="175" cy="160" rx="64" ry="10" fill="#693d2d" />
        <path
          d="M111 179Q126 184 145 184"
          stroke="#fff9e8"
          opacity=".54"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <g fill="#73382d" opacity=".22">
          <circle cx="118" cy="196" r="2" />
          <circle cx="123" cy="200" r="1.2" />
          <circle cx="214" cy="231" r="1.7" />
          <circle cx="220" cy="227" r="1" />
        </g>
        {playful && (
          <>
            <PotFace />
            <path
              d="M280 74C321 76 325 47 311 52C289 60 337 93 334 114"
              stroke="#977343"
              fill="none"
              strokeWidth="2"
              strokeDasharray="3 6"
              strokeLinecap="round"
            />
            <path
              d="M76 39Q77 48 83 49Q77 50 76 59Q75 50 69 49Q75 48 76 39M60 57Q61 61 64 62Q61 63 60 67Q59 63 56 62Q59 61 60 57"
              fill="#efb742"
            />
          </>
        )}
        <ellipse cx="101" cy="251" rx="8" ry="4" fill={paint('blush')} transform="rotate(-14 101 251)" />
        <ellipse cx="289" cy="243" rx="6" ry="3" fill={paint('gold')} />
        <svg x="238" y="228" width="40" height="34">
          <PostBloom />
        </svg>
        <g transform="translate(74 242) scale(1 .65)">
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cy="-9" rx="4" ry="8" transform={`rotate(${45 * i})`} fill="#fffdf1" />
          ))}
          <circle r="5" fill={paint('gold')} />
        </g>
        {stage !== 'pot' && (
          <g className={styles.shoot}>
            <path
              d="M177 158Q182 135 166 109Q158 97 162 65"
              stroke="#568246"
              strokeLinecap="round"
              strokeWidth="9"
              fill="none"
            />
            <g className={styles.leaves}>
              <use href={`#${id}-leaf-shape`} transform="translate(172 124) rotate(-4) scale(1.12 1)" />
              <use href={`#${id}-leaf-shape`} transform="translate(177 143) rotate(-8) scale(-1.05 1.08)" />
            </g>
            {stage === 'bud' && (
              <g className={styles.bud}>
                <g transform="translate(162 65) rotate(-12)">
                  <ellipse cy="-6" rx="25" ry="32" fill={paint('blush')} />
                  <path d="M-30-17Q-4-11 1 15Q8-11 30-17C33 36-30 40-30-17" fill={paint('blush')} />
                  <path d="M-22 14Q-14 13 0 23Q12 13 22 14Q13 31 0 30Q-14 30-22 14" fill={paint('leaf')} />
                </g>
              </g>
            )}
            {stage === 'bloom' && (
              <g className={styles.bloom}>
                <svg x="98" y="1" width="128" height="128">
                  <PostBloom />
                </svg>
              </g>
            )}
          </g>
        )}
      </svg>
      {playful && <DeskBee />}
    </div>
  )
})
