import '@fontsource-variable/figtree'
import styles from './App.module.css'
import { Sandbox } from './sandbox/Sandbox'

export default function App() {
  return (
    <>
      <header className={styles.topbar}>
        <span className={styles.brand}>Slushbox</span>
        <nav aria-label="Scenes">
          <ul className={styles.nav}>
            <li>
              <span className={styles.current} aria-current="page">
                Sandbox
              </span>
            </li>
            <li className={styles.soon}>Gearbox (coming soon)</li>
          </ul>
        </nav>
      </header>
      <main>
        <Sandbox />
      </main>
    </>
  )
}
