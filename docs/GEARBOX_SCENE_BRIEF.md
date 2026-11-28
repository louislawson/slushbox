# Gearbox Scene: Design Brief

Confirmed 2026-11-28 via `/impeccable shape`. Product facts live in [PRODUCT.md](../PRODUCT.md), and the plan and scope in [PLAN.md](PLAN.md). `DESIGN.md` is written after the first build, from what was actually built.

## 1. Audience and mode
- A curious car fan arriving from a shared link, usually on desktop, curious for 5–15 minutes.
- **Experience mode:** the 3D gearbox leads and the interface steps back.

## 2. Outcome and proof
- Playing should meet the four learning goals (PLAN.md section 2).
- The proof is the real thing working: verified 4L60-E data, and every turning part driven by exact speeds.

## 3. Direction: Modern Model Kit
- **Thesis:** the gearbox as a beautifully made modern toy. Soft matte parts in warm, grown-up colours sit on a calm studio backdrop, and the gearbox is big enough to own the screen.
- **Palette (starting point):**

  | Role | Colour |
  |---|---|
  | Studio backdrop (putty grey) | `#ECEAE6` |
  | Ink / text | `#22252A` |
  | Tomato | `#E8553D` |
  | Sunflower | `#F5B83D` |
  | Cobalt | `#2D6BE0` |
  | Teal | `#1FA58C` |

- **Materials:** soft matte plastic, gentle studio light with soft contact shadows, rounded chunky controls, small name tags on the parts. *(Changed in build: tags carry names rather than numbers, which says the same thing without a key to look up.)*
- **Signature moment, the first throttle press:**
  - You hold the big throttle.
  - The converter's flow arrows loop hard, then swing to circling the shaft.
  - The car pulls away, and the gear readout steps 1 → 2 → 3 → 4.
  - The engine hum rises and falls through each shift.
  - Lock-up clicks in at cruise.
- **In practice:** 3D parts with matte materials (high roughness, no metalness), one soft key light plus ambient light, and soft shadows on the ground. No metal or gloss.
- **Chosen sketch:** a first-screen HTML sketch made during the decision round. It isn't kept in the repo, and section 6 records its arrangement. The build still owes the responsive layout and every state.
- **How we got here:** the first hand (Workshop Manual and others) and a bolder hand (Op-Art, Teletext and others) were both re-rolled. The steer was "friendlier / warmer, let the gearbox lead, more modern", and Modern Model Kit was chosen from the familiar hand.

## 4. Scope and what to avoid
- This covers the gearbox scene's first screen and its states. The planetary sandbox uses the same look.
- **Not childish:** grown-up colours (no pastels), an adult type voice, restrained rounding, no mascots, stickers or bouncy motion.
- **Not busy:** only four group tags by default (converter, band, input set, reaction set), with detail appearing on click. Only one highlighted power path at a time.
- Also avoid: slick or showy (no chrome, gloss or glowing effects), and anything dashboard-like.

## 5. States to design
- Parked in P
- D at rest, creeping
- Stall test (brake held, full throttle)
- Pulling away
- Shifting
- Cruise with lock-up
- Reverse
- A part selected
- Reduced motion (calmer and slower, no camera moves)
- Phone layout (the gearbox stays whole and the panels restack around it)

## 6. Layout and interaction
- **Top bar:** "Slushbox" on the left; Sandbox · Gearbox · Things to try · sound toggle on the right.
- **Gear card, top left:** large `D · 2`, with rpm, speed (km/h with mph), the converter's state (Idle, Stall, Pulling away, Coupling, Locked) with a one-line explanation, oil heating in kW, and the lock-up clutch control (Auto / On / Off). Its "How does this really work?" expander shows speed ratio, torque ratio, efficiency and shaft speeds.
- **Centre:** the gearbox spread out along one shaft, left to right from engine to output, filling most of the screen.
- **Bottom centre control cluster:** Brake on/off toggle · throttle pedal (a chunky slider that fills tomato) · P R N D segmented selector. These are native, keyboard-operable controls.
  - *Changed in build (step 2c):* the brief's "Hold to accelerate" button became a variable throttle, because holding it means full throttle, and the 4L60-E never shifts to 4th at full throttle, so lock-up (learning goal 4) would be unreachable. The brake is a toggle so the stall test (brake on, full throttle) works with one mouse.
  - Reverse and Park only engage below about 5 km/h; until then the card shows N and "Slow down to engage R".
- **On part click:** a right-hand panel slides in with the Simple explanation and its "How does this really work?" expander. Clicking the backdrop closes it.
- **Engaged clutches and band:** shown solid with a label. Released ones are shown faded and outlined, so colour isn't the only signal.
- **Camera:** limited orbit and zoom, plus a reset button.

## 7. Open decisions for the build
These are not to be invented silently:
- ~~Gearset colours~~: settled in Phase 1. Sun gears sunflower, carriers and planets cobalt (planets a lighter cobalt), ring gears teal, converter tomato. Still open: clutches, band/brakes and fluid, decided when the gearbox scene is built.
- ~~Typeface~~: settled in Phase 1, Figtree.
- After the first build: run Impeccable's finish review and documenter to write `DESIGN.md`.
