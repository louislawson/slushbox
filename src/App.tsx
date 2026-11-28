import styles from './App.module.css'
import { gearRatio } from './sim/solver'
import { gm4l60e } from './sim/transmissions/gm4l60e'

const gears = Object.keys(gm4l60e.gears)

export default function App() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Slushbox</h1>
      <p className={styles.tagline}>See inside an automatic gearbox. Coming soon.</p>

      <section className={styles.card} aria-labelledby="ratios-heading">
        <h2 id="ratios-heading">{gm4l60e.name} gear ratios, worked out from its gear teeth</h2>
        <table className={styles.ratios}>
          <thead>
            <tr>
              <th scope="col">Gear</th>
              <th scope="col">Ratio</th>
            </tr>
          </thead>
          <tbody>
            {gears.map((gear) => (
              <tr key={gear}>
                <td>{gear === 'R' ? 'Reverse' : gear}</td>
                <td>{gearRatio(gm4l60e, gear).toFixed(3)} : 1</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={styles.note}>The 3D gearbox comes next. For now, the maths that will drive it.</p>
      </section>
    </main>
  )
}
