---
name: Slushbox
description: See inside an automatic gearbox.
colors:
  putty-backdrop: "#eceae6"
  ink: "#22252a"
  ink-soft: "#565b63"
  line: "#dedbd5"
  surface: "#ffffff"
  tomato: "#e8553d"
  warning-text: "#b3361f"
  sunflower: "#f5b83d"
  cobalt: "#2d6be0"
  planet-blue: "#5b8ff0"
  teal: "#1fa58c"
  impeller-tomato: "#c9472f"
  turbine-tomato: "#8f3322"
  metal: "#8d9096"
  fluid: "#34466e"
  released-pale: "#cfcac2"
  putty-rim: "#b9b4ab"
typography:
  display:
    fontFamily: "'Figtree Variable', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  headline:
    fontFamily: "'Figtree Variable', system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Figtree Variable', system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 700
  body:
    fontFamily: "'Figtree Variable', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Figtree Variable', system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 650
rounded:
  segment: "10px"
  track: "14px"
  card: "22px"
  pill: "999px"
spacing:
  unit: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px 20px"
  pill-button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 18px"
  pill-button-quiet:
    backgroundColor: "{colors.putty-backdrop}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 18px"
  toggle-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
  toggle-off:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
  segmented-track:
    backgroundColor: "{colors.putty-backdrop}"
    rounded: "{rounded.track}"
    padding: "4px"
  segmented-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.segment}"
    padding: "7px 10px"
  part-tag:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  part-tag-applied:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
---

# Design System: Slushbox

## Overview

**Creative North Star: "The Modern Model Kit"**

The gearbox is a beautifully made modern toy you drive yourself. Parts are soft matte plastic on a putty-grey studio floor under gentle light, spread out along one shaft like a kit laid out before assembly. White rounded cards and pills float over the scene with soft neutral shadows; everything is Figtree. It is deliberately not a dark 3D product viewer with glassy gauges.

Colour belongs to the parts, not the interface. The UI is ink on white, so the sunflower, cobalt, teal and tomato of the gearbox carry the picture. The one interface colour is tomato on the throttle, because the throttle is the thing to press.

**Key Characteristics:**
- Putty backdrop, white cards and pills, ink text and ink "on" states.
- Each part type keeps one colour in every view.
- Ink in the 3D scene means "applied" (clutches, brakes and the band); pale means released.
- Chunky, rounded, touchable controls with an 8px spacing rhythm.

## Colors

A light, warm-neutral stage with a toybox of saturated part colours on it.

### Primary
- **Throttle Tomato** (tomato): the torque converter shell in 3D and the throttle pedal fill and thumb. The only saturated colour in the interface chrome.

### Secondary (part colours, 3D)
- **Sunflower** (sunflower): sun gears and the reaction sun shell (drum).
- **Cobalt** (cobalt): carriers; also every focus ring. **Planet Blue** (planet-blue): planet gears, a lighter cobalt so they read inside the carrier.
- **Teal** (teal): ring gears.
- **Impeller / Turbine Tomato** (impeller-tomato, turbine-tomato): the converter's moving parts, darker than its shell.
- **Fluid** (fluid): transmission oil and the flow arrows; a deep ink-blue so colour stays with the gears.
- **Metal** (metal): fixed, unpowered hardware: shafts and the stator.

### Neutral
- **Putty Backdrop** (putty-backdrop): page, top bar, 3D background, quiet buttons, segmented track.
- **Ink** (ink): all text, selected and "on" states, applied clutches and brakes, and the applied band.
- **Ink Soft** (ink-soft): secondary lines, hints, small notes.
- **Line** (line): hairline dividers and borders.
- **Surface** (surface): cards, pills, panels, part tags.
- **Released Pale** (released-pale): released clutch and brake packs and the loose band, at 55-60% opacity. **Putty Rim** (putty-rim): the released lock-up clutch rim and the floor-bounce of the hemisphere light.
- **Warning Text** (warning-text): tomato darkened for small text on white (4.5:1), e.g. "waiting" states.

### Named Rules
**The Colour Is The Part Rule.** A part type's colour never changes between views, and part colours never decorate UI chrome. The Sandbox legend dots use the same sun, carrier and ring colours.

**The Ink Means Applied Rule.** In 3D, ink is reserved for applied clutches, applied brakes and the applied band. Fixed hardware is metal, released elements are pale or a thin rim. Every applied state is also named in a tag, so colour is never the only signal.

## Typography

**Display, Body and Label Font:** Figtree Variable (with system-ui, -apple-system, Segoe UI, sans-serif)

**Character:** One friendly geometric sans throughout, carried by weight (400 to 800) rather than by a second face.

### Hierarchy
- **Display** (800, 3rem, 1.05, tabular figures): the live gear ("D · 1") and the Sandbox ratio (3.25rem, 750). Drops to 2.25rem under 860px.
- **Headline** (700, 1.5-1.6rem, -0.01em): panel titles. The brand wordmark is 800 at 1.35rem.
- **Title** (700, 1.05rem): panel subtitles, phase names, expander summaries, control labels (throttle at 750).
- **Body** (400, 1rem, 1.5): explanations. Secondary lines at 0.92rem in ink-soft. Live numbers use tabular figures.
- **Label** (650, 0.78rem): part tags and small notes; segmented legends at 0.9rem.

## Layout

The 3D scene fills the stage below a 60px top bar. On desktop, interface sits in the corners over the scene: live readout card top left, "Things to try" top right, control cluster bottom centre, reset view bottom left, and a 22rem panel sliding in from the right. The Sandbox instead pairs the stage with a fixed 380px control column.

Spacing is multiples of an 8px unit (8, 12, 16, 20, 24, 32). Overlays sit 24px from the stage edges.

Under 860px everything stacks into one column: scene (46-50vh, min 280px), then controls right under it with the throttle full width, then the panel, then the readout card. Because the card is below the controls there, a small white pill top-left of the scene keeps gear, rpm and speed in view ("D · 3 · 1,620 rpm · 54 km/h"). Under 520px the top bar tightens. Each scene opens at the top of the page.

## Elevation & Depth

Depth is soft and ambient. Floating cards and pills share one shadow; the 3D floor takes soft contact shadows at 10% opacity. Inside a panel, quiet buttons drop the shadow and sit on putty instead.

### Shadow Vocabulary
- **Soft float** (`box-shadow: 0 8px 24px rgb(34 37 42 / 0.12)`): every card, pill and the control cluster over the scene.
- **Panel edge** (`box-shadow: -8px 0 24px rgb(34 37 42 / 0.1)`): the right-hand panel.
- **Tag lift** (`box-shadow: 0 2px 8px rgb(34 37 42 / 0.12)`): white part tags.
- **Thumb lift** (`box-shadow: 0 2px 8px rgb(34 37 42 / 0.25)`): the throttle thumb.

## Shapes

Everything is rounded and chunky. Cards are 22px, the control cluster 28px, buttons and tags are full pills, segmented controls are a 14px track holding 10px segments. Borders are 2px and mostly transparent, turning ink on hover. 3D parts are simple lathe and torus forms with plain teeth. Clutch plates are washers round the shaft; brake plates (the 8-speed's A and B, the 6-speed's C and D) are rings out at the edge, where they grip the case. The 6-speed's Ravigneaux shows its large sun and long pinions towards the camera, with the carrier plate on the far side.

## Components

### Buttons
- **Pill** (white, soft float, 2px transparent border, weight 650-700): Things to try, Reset view, Sandbox view buttons. Hover: border turns ink.
- **Quiet pill**: the same on putty without shadow, for buttons inside panels (Back, presets, part list chips at 0.92rem).
- **Toggle** (Brake, Sound): outlined white when off, solid ink when on.
- **Try it pill** (white, 2px ink outline, 0.88rem, weight 650): the "Try it" buttons under a tip, wrapping onto new lines on phones. Plain actions: they never stay highlighted. Hover: putty fill. While a helper is working, the throttle label adds "· holding 100 km/h" or "· lifting off at 30 km/h" in soft ink.
- **Focus:** every control gets a 3px cobalt outline, offset 2-3px.

### Segmented control
Putty track, selected segment solid ink with white text. Used for the gear lever (large: 1.15rem, 750; P R N D, plus 3 2 1 on the 4-speed) and lock-up Auto/On/Off.

### Units
A normal segmented control (Metric · UK · US) at the top of the Things to try panel. It changes only the live numbers; text keeps its metric figures.

### Slow-motion shifts
An Off · On segmented control under Units. Clutches, brakes and bands fade between ink and pale over a shift (mid-grey reads as "partly applied"), whether or not slow motion is on.

### Shift caption
While slow motion is on, a white pill with a soft float sits centred above the control cluster during each gear change (0.95rem, weight 650), e.g. "2 → 3, timed: the 2-4 band releases as the 3-4 clutch applies". On phones it keeps a fixed place under the gearbox, three lines tall, so the page doesn't jump at each shift; between shifts it reads "Slow motion is on: the next shift plays out here." in soft ink.

### Dropdown
The browser's own select, lightly styled: Figtree 600, white, 2px line border turning ink on hover, 12px corners, cobalt focus ring. Used once, for "Break something" in the Things to try panel, where long option labels wouldn't fit a segmented control.

### Cards / Containers
White, 22px, soft float, 16px by 20px padding. The readout card opens with a small ink-soft line naming the truck and gearbox; while a converter fault is on, a "Broken: …" line in warning text follows the gear, with a small quiet Fix pill; and stops above the control cluster, scrolling if its expander is open. Expanders inside use an ink CSS chevron and a hairline top border.

### Throttle pedal
A 28px-tall pill track that fills tomato to the pressed amount over a 14% tomato tint, with a 44px tomato thumb ringed in white.

### Part tags
Small pills pinned to 3D parts, the same in both gearboxes and the Sandbox. White with tag lift by default; solid ink when the part is applied; white with a 2px ink outline when selected. Kept on screen at the canvas edges, and hidden until first placed. On phones the 8-speed's four gearsets share one tag, and clutches applied together in 3, 2 and 1 share one.

### Camera
Clicking a part (or picking it from the parts list) glides the camera to it over half a second, at a fixed 60% of the normal distance and the current angle; closing the panel or Reset view glides back. With reduced motion it jumps.

### Navigation
Top bar on putty with a hairline bottom border. A native gearbox dropdown in the house dropdown style (white, 2px hairline border, 12px radius, ink border on hover) lists the gearboxes oldest first, "3-speed (1973)" to "8-speed (2013)", with a visually hidden "Gearbox" label; on the Sandbox it shows "Gearbox". The Sandbox link is ink, weight 600, never wrapping, with a 3px ink underline when current. It tightens under 520px and again under 400px, and below 370px the wordmark makes way so it stays on one line.

## Do's and Don'ts

### Do:
- **Do** keep each part type in its colour everywhere, and add new part types in theme.ts (and index.css too if the interface uses the colour).
- **Do** use ink for "on", "selected" and "applied", and name applied states in text as well.
- **Do** build new controls from the white pill, quiet pill, toggle and segmented patterns, with the cobalt focus ring.
- **Do** keep interface type in Figtree and live numbers in tabular figures.

### Don't:
- **Don't** colour fixed hardware ink; use metal so ink keeps meaning "applied".
- **Don't** put part colours on buttons, panels or text; tomato in the chrome is for the throttle.
- **Don't** go dark or glassy: no dark stage, no translucent floating gauges.
- **Don't** set small text in plain tomato on white; use warning-text.
