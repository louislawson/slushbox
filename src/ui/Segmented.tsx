import styles from './Segmented.module.css'

/**
 * A rounded segmented control. Underneath it's a group of radio buttons, so
 * it works with the keyboard (arrow keys) and screen readers for free.
 */
export function Segmented<T extends string>(props: {
  name: string
  label: string
  options: ReadonlyArray<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
  size?: 'normal' | 'large'
  /** Hide the group label visually (it is still read out). */
  hideLabel?: boolean
}) {
  const { name, options, value, onChange, size = 'normal' } = props
  return (
    <fieldset className={styles.group}>
      <legend className={props.hideLabel ? styles.srOnly : styles.legend}>{props.label}</legend>
      <div className={`${styles.track} ${size === 'large' ? styles.large : ''}`} style={{ ['--count' as string]: options.length }}>
        {options.map((o) => (
          <label key={o.value} className={styles.segment}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
