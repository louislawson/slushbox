import '@fontsource-variable/figtree'
import { useState, useSyncExternalStore } from 'react'
import styles from './App.module.css'
import { startEngineSound, stopEngineSound } from './audio/engineSound'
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
  const [soundOn, setSoundOn] = useState(false)
  const toggleSound = () => {
    // Browsers only allow audio to start from a click, so this happens here, not in an effect.
    if (soundOn) stopEngineSound()
    else startEngineSound()
    setSoundOn(!soundOn)
  }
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
            {scene === 'gearbox' && (
              <li>
                <button type="button" className={styles.sound} aria-pressed={soundOn} onClick={toggleSound}>
                  Sound
                </button>
              </li>
            )}
          </ul>
        </nav>
      </header>
      <main>{scene === 'gearbox' ? <Gearbox /> : <Sandbox />}</main>
    </>
  )
}
