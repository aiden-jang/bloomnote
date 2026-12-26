import styles from './BloomBrand.module.css'
import { PostBloom } from './PaperFlower'

export default function BloomBrand() {
  return (
    <a className={styles.brand} href="/" aria-label="bloomnote home">
      <PostBloom />
      bloomnote
    </a>
  )
}
