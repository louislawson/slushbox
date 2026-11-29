import '@fontsource-variable/figtree'
import { useEffect, useState, useSyncExternalStore } from 'react'
import styles from './App.module.css'
import { startEngineSound, stopEngineSound } from './audio/engineSound'
import { Gearbox } from './gearbox/Gearbox'
import { eightSpeed, fourSpeed, sixSpeed, threeSpeed } from './gearbox/views'
import { useUnits } from './hooks/useUnits'
import { Sandbox } from './sandbox/Sandbox'

type Scene = 'sandbox' | 'gearbox' | '3speed' | '6speed' | '8speed'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** The scene comes from the address bar (#sandbox, #8speed, otherwise the 4-speed gearbox), so links and Back work. */
function useScene(): Scene {
  return useSyncExternalStore(subscribe, () => {
    const hash = window.location.hash
    return hash === '#sandbox' ? 'sandbox' : hash === '#8speed' ? '8speed' : hash === '#6speed' ? '6speed' : hash === '#3speed' ? '3speed' : 'gearbox'
  })
}

export default function App() {
  const scene = useScene()
  // One units choice for all the gearboxes, so it survives switching between them.
  const [units, setUnits] = useUnits()
  // A new scene starts at the top of the page, not wherever the last one was scrolled to.
  useEffect(() => {
    window.scrollTo(0, 0) // braces: newer browsers return a promise here, which React mustn't get
  }, [scene])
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
            <li>{link('gearbox', '4-speed')}</li>
            <li>{link('6speed', '6-speed')}</li>
            <li>{link('8speed', '8-speed')}</li>
            <li>{link('sandbox', 'Sandbox')}</li>
            {scene !== 'sandbox' && (
              <li>
                <button type="button" className={styles.sound} aria-pressed={soundOn} onClick={toggleSound}>
                  Sound
                </button>
              </li>
            )}
          </ul>
        </nav>
      </header>
      <main>
        {scene === 'sandbox' ? (
          <Sandbox />
        ) : (
          // The key remounts the screen on a switch, so each truck starts fresh at idle.
          <Gearbox
            key={scene}
            view={scene === '8speed' ? eightSpeed : scene === '6speed' ? sixSpeed : scene === '3speed' ? threeSpeed : fourSpeed}
            units={units}
            onUnits={setUnits}
          />
        )}
      </main>
    </>
  )
}
