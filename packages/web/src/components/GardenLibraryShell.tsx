import { Notebook } from './ScrapbookArt'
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
          <div className={styles.book}>
            <Notebook />
          </div>
          <h1 className={styles.title}>
            Your <em>gardens.</em>
          </h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          <nav className={styles.actions} aria-label="Explore your gardens">
            {[
              ['journal', 'Flower journal', 'M5 4h14v16H5zM8 4v16m4-5c0-3 1-5 4-6 0 3-1 5-4 6Z'],
              ['calendar', 'Garden almanac', 'M4 6h16v14H4zM4 10h16M8 4v4m8-4v4m-7 6h1m4 0h1m-6 3h1'],
              ['gift', 'Gift wrap', 'M3 8h18v4H3zM5 12v8h14v-8M12 8V20m0-12C1 9 7-3 12 8c5-11 11 1 0 0'],
            ].map(([page, label, path]) => (
              <a
                key={page}
                className={styles.almanacLink}
                href={page === 'gift' ? '/mine?gift=collection' : '/mine?almanac=' + page}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  stroke="currentColor"
                  strokeWidth="1.55"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  fill="none"
                  aria-hidden
                >
                  <path d={path} />
                </svg>
                {label}
              </a>
            ))}
          </nav>
          {!hideWriteLink && (
            <a href="/" className={styles.writeLink} aria-label="write a note">
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="m5 15 12-12 4 4-12 12-6 2 2-6Zm9-9 4 4M5 15l4 4" />
              </svg>
              <span>
                write<span> a note</span>
              </span>
            </a>
          )}
        </header>
        {children}
        <p className={styles.subtitle}>Removing a garden from your library leaves its shared link working.</p>
      </div>
    </div>
  )
}
