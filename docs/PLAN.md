# Slushbox: Plan

*Slushbox: see inside an automatic gearbox.* ("Slushbox" is affectionate car slang for a torque-converter automatic.)

A web toy that's educational yet fun. You play with a real automatic gearbox in 3D, press the throttle, watch it spin, flow and shift, and click any part to learn what it does.

Reference data for the gearboxes is in [TRANSMISSION_DATA.md](TRANSMISSION_DATA.md). Product facts are in [PRODUCT.md](../PRODUCT.md), and the visual direction is in [GEARBOX_SCENE_BRIEF.md](GEARBOX_SCENE_BRIEF.md).

---

## 1. Guiding principles

1. **Educational yet fun.** Every v1 feature serves a learning goal (section 2) or is cheap and makes the toy more fun. Anything else waits until after v1.
2. **Solo hobby: keep it simple.** No over-engineering. Choose the simplest thing that teaches the idea. The 3D work is where the effort goes (it's new to the builder), so everything else stays minimal.
3. **Exact numbers, friendly pictures.** Ratios and speeds are exact. The visuals may simplify or exaggerate (spread-out layout, slowed motion, simple teeth), and the Advanced text says so where it matters.
4. **Small playable steps.** Each phase after setup ends in something you can play with and deploy.

---

## 2. Learning goals (v1)

After about 10 minutes, a visitor should be able to explain:

1. **The converter:** why an automatic can sit still in gear, and how it multiplies torque when pulling away (stall, coupling point).
2. **Planetary gears:** how holding or driving different parts gives different ratios, including reverse.
3. **Changing gear:** a gearbox changes gear by swapping which clutches and brakes are engaged.
4. **Lock-up:** why the lock-up clutch saves fuel at cruise. ("Why more gears save fuel" comes with the 8HP after v1.)

---

## 3. Decisions

| Area | Decision |
|---|---|
| Scope | Full transmission. v1 = GM 4L60-E. ZF 8HP comes after v1 |
| Audience | Layered: friendly Simple text, with an optional "How does this really work?" expander for the details |
| Visual | 3D (React Three Fiber), friendly & colourful, colour by part type: sun gears sunflower, carriers and planets cobalt, ring gears teal, torque converter tomato |
| Typeface | Figtree, via `@fontsource-variable/figtree` |
| Play style | Pure sandbox, plus a static "Things to try" list per scene. No missions in v1 |
| Opening | The gearbox fills the screen, idling, with one big throttle |
| Devices | Desktop/tablet first. Phones usable |
| Units | Metric, with mph alongside speeds, e.g. "80 km/h (50 mph)". No toggle |
| Sound | A simple engine hum that follows rpm, muted by default |
| Hosting | Azure Static Web Apps (Free plan), created in the Azure portal from the public GitHub repo, deploying through the workflow Azure generates. Public URL: `slushbox.louislawson.co.uk` (a CNAME added at the DNS provider) |
| Publishing | Public repo from day one. Documented as a project on louislawson.co.uk. Code under MIT, docs and written content under CC BY 4.0 |
| Language | English only. Text lives in content files, not code |
| Analytics | None in v1 |
| Builder | Solo hobby, new to three.js, no deadline |

---

## 4. The gearboxes

- **GM 4L60-E (v1, default).** 2 planetary gearsets, a band and one-way clutches. It's easy to read in 3D and covers all four learning goals. All ratios have been verified from ATSG data.
- **ZF 8HP70 (after v1).** The "modern 8-speed": 4 gearsets, 5 shift elements. All nine ratios have been verified from published tooth counts. It tells the "30 years of progress" story and serves learning goal 4's "more gears" half.

Both are defined as data (gearsets, shafts, elements, which elements are engaged in each gear), so adding the 8HP later means adding data, not code. See TRANSMISSION_DATA.md.

---

## 5. Simulation (kept deliberately crude)

### Gear solver
- One Willis equation per simple gearset (`s·ωS + r·ωR = (s+r)·ωC`), plus the permanent shaft links, plus one constraint per engaged element. Solve the small linear system for every shaft speed.
- **Simplification:** shifts are instant and there's no coasting, so one-way clutches need no special logic. In each gear they're treated as locked exactly where the ATSG chart says "Holding". Bands are brakes. "Freewheeling" is still shown visually, from the computed speed difference across the one-way clutch.
- Torque per shaft can come from the same equations later. v1 only needs speeds plus which parts carry power.

### Torque converter
Standard characteristic curves, as functions of speed ratio SR = turbine rpm / impeller rpm:
- **Torque ratio** TR: highest at stall (typically 1.5–2.5), falling to 1.0 at the **coupling point** (SR ≈ 0.85–0.9).
- **K-factor (capacity)** K = Np / √Tp: roughly flat up to SR ≈ 0.6, then rising. Gives impeller torque Tp = (Np / K)².
- **Efficiency** = SR × TR.
- Stator held by its one-way clutch below the coupling point, freewheeling above it.
- **Lock-up:** on/off. Applied automatically in 3rd/4th above a set speed at light throttle, released on hard throttle or braking. A manual override lets you force it on or off.
- Curves are **representative** (real ones aren't published), tuned so stall speed is plausible for the engine. The UI labels them that way.

### Engine and vehicle (representative, labelled as such)
- A representative 1990s GM 5.7 L V8 (L05) torque curve against rpm, with a progressive throttle and an idle controller. Chosen to match the ATSG chart's 5.7 L rows.
- A ~2,000 kg C10-style pickup with the chart's 3.42 axle and 0.36 m tyres, plus simple rolling and air drag. One speed equation, no handling.
- Shift points from the ATSG 1993 shift speed chart (p. 8), row 5.7 L / C10 / 3.42 axle, in output shaft rpm by throttle. Light-throttle downshifts come from the chart; harder-throttle downshifts use ¾ of the upshift speed (representative), so it doesn't hunt.
- Selector: **P R N D**.

---

## 6. The experience

### Two scenes
1. **Planetary sandbox:** one simple gearset. Set each part (sun, carrier, ring) to Drive / Hold / Free / Output. Tooth-count sliders always keep the gears meshing (ring = sun + 2 × planet). The live ratio is shown. Presets: "4L60-E input set", "4L60-E reaction set".
2. **Gearbox:** the full 4L60-E (converter + two gearsets), driven by the throttle, brake and P R N D selector. It covers the stall test (brake held, in D, full throttle), pulling away, shifting, cruise with lock-up, and reverse.

### Screen layout
The original sketch's five zones have been simplified to:
- **Top bar:** scene switch, mute, help.
- **3D view** (most of the screen) with the big throttle, brake and selector on top of it.
- **One side panel**, shown when you click something: its explanation (Simple text plus the expander), and live readouts for the selected part.
- **Gear card** (top left): gear, engine rpm, speed, and the converter's state (Idle / Stall / Pulling away / Coupling / Locked). Speed ratio and torque ratio go in its Advanced expander.
- **"Things to try":** a short static list per scene (5–6 lines), e.g. "Hold the brake in D and floor it: that's a stall test."

### Visuals
- **Colour by part type** (converter parts, suns, carriers, rings, clutches, brakes, fluid), the same in every view.
- **Power flow:** parts carrying power are brightened, idle parts dimmed. Engaged clutches and brakes are labelled, so colour isn't the only signal.
- **Model built permanently spread out** along the shaft so inner parts are visible. There's no explode animation.
- **Converter cutaway** with **animated arrows**: they loop round the converter at stall (vortex flow) and swing to circling the axis as speeds match (rotary flow).
- **Simplified trapezoid gear teeth** with exact tooth counts, turning at exact relative speeds. Slowed down by default.
- **Visual direction: Modern Model Kit.** Soft matte toy-like parts in warm, grown-up colours on a putty-grey studio backdrop, with rounded chunky controls. Not childish, not busy. Full detail in [GEARBOX_SCENE_BRIEF.md](GEARBOX_SCENE_BRIEF.md).
- **Camera:** orbit and zoom within limits, plus a reset button (drei camera controls).

### Content
- About **15 click-to-explain entries** for the 4L60-E (small parts merged, e.g. carrier and pinions). Advanced text only where it adds something.
- Drafted from the cited sources with AI assistance (Claude) and reviewed by the author. Anything uncertain is flagged rather than guessed.
- Tone: warm, short, everyday comparisons, but technically correct so nothing has to be unlearned.

### Accessibility (essentials)
Labels as well as colour; readable text; animation slows when the OS "reduce motion" setting is on; native controls so keyboard use works.

---

## 7. Tech and hosting

| Concern | Choice |
|---|---|
| Build | Vite + TypeScript |
| UI | React. Bootstrapped from Vite's official `react-ts` template |
| Styling | Plain CSS, no UI framework: custom properties for design tokens (shared with the 3D materials), Vite's built-in CSS Modules, native HTML controls, `@fontsource` for the typeface |
| 3D | three.js via React Three Fiber + drei |
| State | Zustand |
| Simulation | Plain TypeScript module with no rendering dependencies |
| Tests | Vitest. Simulation is written test-first: every published ratio in TRANSMISSION_DATA.md becomes a test |
| Sound | Web Audio oscillator tied to engine rpm |
| Hosting | Azure Static Web Apps, deployed by the GitHub Actions workflow Azure generates. Add a `staticwebapp.config.json` only if routing needs it |

- Visuals are checked by running the toy against a short checklist per phase. No automated visual tests.
- Snyk scans of new code and dependencies run as part of each phase.
- The local folder stays `tc-sim`. The public GitHub repo, the Azure Static Web App and the package name are all `slushbox`.
- Kept out of the repo: Impeccable's working files (decision sketches, caches, logs, review captures, per-machine config), `.claude/`, secrets and build output. Committed from Impeccable: `.impeccable/design.json` and `.impeccable/surfaces/` once the build creates them, following the same convention as the louislawson.co.uk repo. See `.gitignore`.

---

## 8. Roadmap

| Phase | What | Done when |
|---|---|---|
| **0. Setup + solver** ✅ | Vite/React/R3F project, repo, gear solver and converter maths, test-first | Tests reproduce every published 4L60-E and 8HP70 ratio |
| **1. Planetary sandbox** ✅ | 3D sandbox scene (also the three.js learning project), first Azure deploy to `slushbox.louislawson.co.uk` (portal + generated workflow) | Any Drive/Hold/Output combination gives the right ratio, with visibly turning gears |
| **2. Gearbox → v1** ✅ | Full 4L60-E scene: converter with arrow flow, spread-out gearsets, P R N D, instant shifts, crude vehicle, lock-up, stall test, engine hum, readouts, "Things to try", ~15 explanations | All four learning goals can be met by playing. Public release |

v1 was released on 28 November 2026 at [slushbox.louislawson.co.uk](https://slushbox.louislawson.co.uk).

### After v1 (no order yet)
ZF 8HP preset · manual ranges (3, 2, 1) with coasting and engine braking · clutch-to-clutch shift dynamics · particle fluid · power-flow chevrons · camera presets and click-to-focus · lever diagram (Advanced) · failure modes ("what if the stator clutch fails?") · guided tours · missions · cookieless analytics · phone polish.

---

## 9. Risks

- **Learning three.js** is the biggest effort. Phase 1 is small on purpose so it doubles as learning.
- **3D clarity:** the spread-out layout and power-flow dimming are how the gearsets stay readable.
- **Accuracy claims:** engine, vehicle and converter values are representative and labelled so. Gear data is verified.
- **Scope creep:** anything not in Phase 2's list goes on the after-v1 list.

---

## Sources

- ZF 8HP: ratios, tooth counts, shift elements: https://en.wikipedia.org/wiki/ZF_8HP_transmission
- GM 4L60-E: ratios, solenoid pattern: https://en.wikipedia.org/wiki/GM_4L60-E_transmission · https://www.dieselhub.com/trans/4l60e.html
- GM 4L60-E: application chart, planetary layout, shift speed chart: Automatic Transmission Service Group (ATSG), *THM 4L60-E* technical service manual (© ATSG 1999), pp. 3, 8, 50–51. Only facts are used; no drawings or text are reproduced.
- Converter definitions (TR, K-factor, coupling point, efficiency): US patent 9879769, https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9879769 · SAE J643 Hydrodynamic Drive Test Code, https://saemobilus.sae.org/content/j643_201812 · EPA 40 CFR 1037.570 converter mapping, https://www.law.cornell.edu/cfr/text/40/1037.570
- Converter components / lock-up: https://en.wikipedia.org/wiki/Torque_converter · Schaeffler symposium paper, https://www.schaeffler.com/remotemedien/media/_shared_media/08_media_library/01_publications/schaeffler_2/symposia_1/downloads_11/5_Torque_Converter_1.pdf · https://www.aa1car.com/library/torque_converters.htm
- Lever analogy (after v1): Benford & Leising, SAE 810102, https://saemobilus.sae.org/content/810102 · ASEE teaching paper, https://peer.asee.org/using-lever-analogy-diagrams-in-teaching-compound-planetary-gear-trains.pdf
- Interactive-explainer inspiration: Bartosz Ciechanowski, *Gears* https://ciechanow.ski/gears/ and *Internal Combustion Engine* https://ciechanow.ski/internal-combustion-engine/
- To read: BeamNG's torque converter notes, https://wiki.beamng.com/TorqueConverter
