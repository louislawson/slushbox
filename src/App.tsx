import '@fontsource-variable/figtree'
import { useSyncExternalStore } from 'react'
import styles from './App.module.css'
import { Gearbox } from './gearbox/Gearbox'
import { Sandbox } from './sandbox/Sandbox'

type Scene = 'sandbox' | 'gearbox'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** The scene comes from the address bar (#sandbox, otherwise the gearbox), so links and Back work. */
function useScene(): Scene {
  return useSyncExternalStore(subscribe, () => (window.location.hash === '#sandbox' ? 'sandbox' : 'gearbox'))
}

export default function App() {
  const scene = useScene()
  const link = (target: Scene, label: string) => (
    <a href={`#${target}`} className={scene === target ? styles.current : styles.link} aria-current={scene === target ? 'page' : undefined}>
      {label}
    </a>
  )
  return (
    <>
      <header className={styles.topbar}>
        <span className={styles.brand}>Slushbox</span>
        <nav aria-label="Scenes">
          <ul className={styles.nav}>
            <li>{link('gearbox', 'Gearbox')}</li>
            <li>{link('sandbox', 'Sandbox')}</li>
          </ul>
        </nav>
      </header>
      <main>{scene === 'gearbox' ? <Gearbox /> : <Sandbox />}</main>
    </>
  )
}
