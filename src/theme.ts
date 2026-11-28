/**
 * Design tokens used by the 3D scene. The same values are CSS custom
 * properties in index.css; keep the two in step.
 * Colour by part type (docs/GEARBOX_SCENE_BRIEF.md): sun gears sunflower,
 * carriers and planets cobalt, ring gears teal, torque converter tomato,
 * clutches ink, fluid deep ink-blue.
 */
export const colors = {
  backdrop: '#eceae6',
  ink: '#22252a',
  sun: '#f5b83d',
  carrier: '#2d6be0',
  planet: '#5b8ff0',
  ring: '#1fa58c',
  converter: '#e8553d',
  /** Darker tomatoes for the converter's moving parts, so they read against its shell. */
  impeller: '#c9472f',
  turbine: '#8f3322',
  /** Plain metal for fixed, unpowered hardware: shafts and the stator. Ink stays reserved for applied clutches. */
  metal: '#8d9096',
  /** Transmission fluid: a deep ink-blue, so colour stays with the gears and converter. */
  fluid: '#34466e',
} as const
