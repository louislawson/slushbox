/**
 * Design tokens used by the 3D scene. Colours the interface also uses are
 * CSS custom properties in index.css; keep those in step. Colours only the
 * 3D scene uses (planet, impeller, turbine, metal, released, rim) live here only.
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
  /** A released clutch pack or the loose band: pale, so ink keeps meaning "applied". */
  released: '#cfcac2',
  /** Putty rim: the released lock-up clutch outline, and the floor bounce of the hemisphere light. */
  rim: '#b9b4ab',
} as const
