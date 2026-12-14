import LetterHeader from './LetterHeader'
import styles from './MyGardens.module.css'

export default function GardenLibraryShell({
  subtitle,
  children,
  hideWriteLink = false,
}: {
  subtitle: string
  children: React.ReactNode
  hideWriteLink?: boolean
}) {
  return (
    <div className={styles.wrap} data-letter-page="library">
      <LetterHeader />
      <div className={styles.body}>
        <header className={styles.header}>
          <h1 className={styles.title}>Your gardens.</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          <div className={styles.actions}>
            <a className={styles.almanacLink} href="/mine?gift=collection">
              Gift wrap <span aria-hidden>↗</span>
            </a>
            <a className={styles.almanacLink} href="/mine?almanac=calendar">
              Garden almanac <span aria-hidden>↗</span>
            </a>
            {!hideWriteLink && (
              <a href="/" className={styles.writeLink}>
                write a note
              </a>
            )}
          </div>
        </header>
        {children}
        <p className={styles.subtitle}>Removing a garden from your library leaves its shared link working.</p>
      </div>
    </div>
  )
}
