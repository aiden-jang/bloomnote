import { memo, type CSSProperties } from 'react'
import { forecastFlowers, type GardenForecast } from '../lib/gardenForecast'
import type { RitualTime } from '../lib/rituals'
import FlowerSVG from './FlowerSVG'
import { Landscape } from './Landscape'
import styles from './GardenForecastPanel.module.css'

const times: Record<RitualTime, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Golden hour',
  night: 'Moonlight',
}

const ForecastScene = memo(function ForecastScene({
  time,
  flowers,
  colors,
}: Pick<GardenForecast, 'time' | 'flowers' | 'colors'>) {
  return (
    <div className={styles.view} aria-hidden="true">
      <div className={styles.scene} key={time}>
        <Landscape time={time} />
        <div className={styles.aura} />
      </div>
      <div className={styles.field} key={colors.join('')}>
        {forecastFlowers({ flowers, colors }).map((flower, i) => (
          <div className={styles.flower} key={i} style={{ '--forecast-index': i } as CSSProperties}>
            <FlowerSVG flower={flower} index={i} bloomed staticRender />
          </div>
        ))}
        {colors.map((color, i) => (
          <i key={color} style={{ background: color, '--forecast-index': i } as CSSProperties} />
        ))}
      </div>
      <div className={styles.grass} />
    </div>
  )
})

export default function GardenForecastPanel({ forecast }: { forecast: GardenForecast }) {
  const { time, tone, shape, light, colors, flowers, palette } = forecast
  return (
    <section
      className={styles.forecast}
      aria-label="Garden forecast"
      data-quiet={forecast.quiet}
      data-time={time}
    >
      <div className={styles.print}>
        <ForecastScene time={time} flowers={flowers} colors={colors} />
        <div className={styles.copy} aria-live="polite" aria-atomic="true">
          <div className={styles.eyebrow}>One possibility</div>
          <h3>{tone.charAt(0).toUpperCase() + tone.slice(1)}</h3>
          <p>
            {shape.charAt(0).toUpperCase() + shape.slice(1)} in {time === 'night' ? 'soft moonlight' : light}.
          </p>
          <div className={styles.palette}>
            <div role="img" aria-label={palette} title={palette}>
              {colors.map((color, i) => (
                <span key={i} style={{ backgroundColor: color }} />
              ))}
            </div>
            <em>{times[time]}</em>
          </div>
        </div>
      </div>
      <p className={styles.hint} aria-live="polite">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 21Q8 13 17 8M9 14C6 6 14 5 21 3Q20 17 9 14Z" />
        </svg>
        {forecast.detailCopy}
      </p>
    </section>
  )
}
