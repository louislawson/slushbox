# Slushbox: Plan

*Slushbox: see inside an automatic gearbox.* ("Slushbox" is affectionate car slang for a torque-converter automatic.)

A web toy that's educational yet fun. You play with a real automatic gearbox in 3D, press the throttle, watch it spin, flow and shift, and click any part to learn what it does.

Reference data for the gearboxes is in [TRANSMISSION_DATA.md](TRANSMISSION_DATA.md). Product facts are in [PRODUCT.md](../PRODUCT.md), and the visual direction is in [GEARBOX_SCENE_BRIEF.md](GEARBOX_SCENE_BRIEF.md).

---

## 1. Guiding principles

1. **Educational yet fun.** Every feature serves a learning goal (section 2) or is cheap and makes the toy more fun. Anything else goes on the Later list (section 8).
2. **Solo hobby: keep it simple.** No over-engineering. Choose the simplest thing that teaches the idea. The 3D work is where the effort goes (it's new to the builder), so everything else stays minimal.
3. **Exact numbers, friendly pictures.** Ratios and speeds are exact. The visuals may simplify or exaggerate (spread-out layout, slowed motion, simple teeth), and the Advanced text says so where it matters.
4. **Small playable steps.** Each phase after setup ends in something you can play with and deploy.

---

## 2. Learning goals

After about 10 minutes, a visitor should be able to explain:

1. **The converter:** why an automatic can sit still in gear, and how it multiplies torque when pulling away (stall, coupling point).
2. **Planetary gears:** how holding or driving different parts gives different ratios, including reverse.
3. **Changing gear:** a gearbox changes gear by swapping which clutches and brakes are engaged.
4. **Lock-up:** why the lock-up clutch saves fuel at cruise.
5. **More gears (v1.1):** why an 8-speed uses less fuel than a 4-speed: the engine can stay nearer its most efficient speed. Seen in the fuel readout.

---

## 3. Decisions

| Area | Decision |
|---|---|
| Scope | Full transmission. v1 = GM 4L60-E. v1.1 adds the ZF 8HP70 (Phase 3) |
| Audience | Layered: friendly Simple text, with an optional "How does this really work?" expander for the details |
| Visual | 3D (React Three Fiber), friendly & colourful, colour by part type: sun gears sunflower, carriers and planets cobalt, ring gears teal, torque converter tomato |
| Typeface | Figtree, via `@fontsource-variable/figtree` |
| Play style | Pure sandbox, plus a static "Things to try" list per scene. No missions in v1 |
| Opening | The gearbox fills the screen, idling, with one big throttle |
| Devices | Desktop/tablet first. Phones usable |
| Units | Metric, with mph alongside speeds, e.g. "80 km/h (50 mph)". No toggle in v1; a Metric · UK · US setting for the live readouts comes in Phase 8 |
| Sound | A simple engine hum that follows rpm, muted by default |
| Hosting | Azure Static Web Apps (Free plan), created in the Azure portal from the public GitHub repo, deploying through the workflow Azure generates. Public URL: `slushbox.louislawson.co.uk` (a CNAME added at the DNS provider) |
| Publishing | Public repo from day one. Documented as a project on louislawson.co.uk. Code under MIT, docs and written content under CC BY 4.0 |
| Language | English only. Text lives in content files, not code |
| Analytics | None in v1 |
| Builder | Solo hobby, new to three.js, no deadline |

---

## 4. The gearboxes

- **GM 4L60-E (v1, default).** 2 planetary gearsets, a band and one-way clutches. It's easy to read in 3D and covers all four learning goals. All ratios have been verified from ATSG data.
- **ZF 8HP70 (v1.1).** The "modern 8-speed": 4 gearsets, 5 shift elements. All nine ratios have been verified from published tooth counts. It tells the "30 years of progress" story and serves learning goal 5. Chrysler paired it with the 5.7 L Hemi V8 in the 2013 Ram 1500, so both gearboxes sit in a 5.7 L V8 pickup.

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
- A ~2,000 kg pickup in the style of a 1993 Chevrolet C1500, with the chart's 3.42 axle and 0.36 m tyres, plus simple rolling and air drag. One speed equation, no handling.
- Shift points from the ATSG 1993 shift speed chart (p. 8), row 5.7 L / C10 body / 3.42 axle, in output shaft rpm by throttle. Light-throttle downshifts come from the chart; harder-throttle downshifts use ¾ of the upshift speed (representative), so it doesn't hunt.
- Selector: **P R N D**.
- From Phase 3, each truck is one settings object (engine, vehicle, gearbox, shift chart, lock-up rule) and a simple fuel model is added. See Phase 3.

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
| State | Plain React state. The simulation runs in one hook that steps the truck every frame and hands the screen a snapshot about 15 times a second, passed down as props. (Zustand was planned and installed at the start but never needed, so it was removed after v1.9) |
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
| **3. ZF 8HP → v1.1** ✅ | A 2013 truck (5.7 L Hemi, Ram 1500, ZF 8HP70) beside the 1993 one, a fuel readout on both, and a 4-speed / 8-speed switch in the top bar | Learning goal 5 can be met by playing. Release v1.1.0 |
| **4. Break it → v1.2** ✅ | Two converter faults (stator freewheels, lock-up won't apply) chosen from Things to try, on both trucks | Both faults can be found by playing. Release v1.2.0 |
| **5. Manual ranges → v1.3** ✅ | Engine braking through a coasting converter, one-way clutches that freewheel, and P R N D 3 2 1 on the 4-speed (the 8-speed always engine-brakes) | Engine braking and freewheeling can both be found by playing. Release v1.3.0 |
| **6. Focus and phone polish → v1.4** ✅ | Click a part and the camera glides to it; a readout pill and four phone fixes found by playing at 375 px | Every part can be focused on both gearboxes, and the phone problems are gone. Release v1.4.0 |
| **7. ZF 6-speed → v1.5** ✅ | A third gearbox: the ZF 6HP26 in a 2005 BMW 545i, with its Lepelletier gear train and a real Ravigneaux in 3D | The Lepelletier idea can be found by playing. Release v1.5.0 |
| **8. Units → v1.6** ✅ | A Metric · UK · US setting for the live readouts (speed, fuel, power), defaulting from the browser's language | Every live number follows the setting on all three gearboxes. Release v1.6.0 |
| **9. TH350 → v1.7** ✅ | A fourth gearbox: the 3-speed TH350 in a 1973 Chevrolet C10, with its Simpson gearset and no lock-up clutch; a gearbox dropdown in the top bar | The Simpson idea can be found by playing; every gearbox reachable on a phone. Release v1.7.0 |
| **10. "Try it" buttons → v1.8** ✅ | Buttons on the fiddly tips, with a Hold (cruise) and a Lift off helper, on all four gearboxes | The fuel, lock-up and engine-braking tips can each be set up in one click, on a phone too. Release v1.8.0 |
| **11. Slow-motion shifts → v1.9** ✅ | Every shift fades from one element to the next; a slow-motion switch and a caption show timed against self-timed handovers on all four gearboxes | The difference between a timed and a self-timed shift can be found by playing. Release v1.9.0 |

v1 was released on 28 November 2026, v1.1 to v1.7 on 29 November 2026, and v1.8 and v1.9 on 2 December 2026, at [slushbox.louislawson.co.uk](https://slushbox.louislawson.co.uk).

### Phase 3: ZF 8HP → v1.1

**The idea.** Two real trucks, 20 years apart, both with a 5.7 L V8: the **1993 Chevrolet C1500** with its 4-speed 4L60-E, and the **2013 Ram 1500** with its Hemi and ZF's 8-speed. Drive either, watch the fuel readout, and see why more gears use less fuel. Engine and gearbox both change, so the story is "30 years of progress" rather than a pure test of gears; the explanations say so. In short: two truck settings objects, a ten-line fuel formula, one new 3D scene and its text. The scene is where the effort and the fun go.

**Decisions**

| Area | Decision |
|---|---|
| Trucks | Two fixed, real pairings, no mixing. Named "1993 Chevrolet C1500" and "2013 Ram 1500" in each scene, next to the "representative numbers" note. (v1's plan said "C10", now fixed; GM dropped that name with the 1988 trucks. "C10" in the ATSG chart row and the code comments is the body code, so it stays.) |
| Data | One settings object per truck, extending the existing one in `drivetrain.ts`: engine and vehicle numbers, its transmission, shift chart, lock-up rule and fuel numbers. The simulation handles any number of gears. No separate engine/vehicle/gearbox pieces |
| 2013 engine | 5.7 L Hemi: 395 hp at 5,600 rpm and 407 lb-ft at 3,950 rpm [P]. The full-throttle curve is shaped round those two points [A] |
| 2013 vehicle | Ram 1500 crew cab 2WD, about 2,400 kg (5,235–5,302 lb) [P]. Axle ratio, tyre size and drag are representative [A]: the axle ratio wasn't confirmed |
| 8HP shift chart | Same format as the 4L60-E's (output rpm by throttle). ZF publishes no chart, so the numbers are written by hand [A], with a one-line note on how they were picked. A kickdown can skip gears (8 → 4 from cruise); the 4L60-E's chart only ever asks for one |
| Lock-up | Part of each truck's settings. The 4L60-E is unchanged (3rd and 4th, on at 55 km/h, off at 45). The 8HP locks up from 2nd gear at about 20 km/h [A]: ZF says its lock-up clutch "can be applied very early on" |
| Fuel | Willans line: fuel power = (power at the flywheel + friction power) ÷ indicated efficiency. Friction power grows with rpm, which is why lower revs save fuel. Two or three numbers per engine [A], tuned so steady 100 km/h is within about 10% of each truck's EPA highway figure: about 17 US mpg for the 1993 truck (the 1992 listing; 1993's wasn't found) and 21 for the 2013 (22 for 2014). A live figure only: L/100 km with US mpg alongside while moving, L/h when stopped. No fuel cut-off when you lift off. Labelled representative |
| Readout card | Keeps "Oil heating" and adds a "Fuel" line under it. Why more gears save fuel is explained in its "How does this really work?" note, the 8HP explanation and "Things to try", with no new gauge |
| 8HP scene | Same detail and style as the 4L60-E, reusing the gearset, clutch and converter parts. Readable order: gearsets 1 to 4 left to right, each brake and clutch beside what it holds or joins. Same converter, no torsional damper |
| Explanations | Five new entries: the 8-speed (with the 1993-vs-2013 story), the four gearsets (gearset 4 alone makes 1st), brakes A and B, clutches C, D and E, and "three elements in every gear". The converter and lock-up entries are reused |
| Switching | The top bar reads **4-speed · 8-speed · Sandbox**; model names and years are in each scene. Addresses: `#gearbox` stays the 4-speed (so v1 links work), `#8speed` is the same screen with the 2013 truck, `#sandbox` unchanged. Switching starts the truck fresh at idle; the sound setting carries over |
| Sandbox | An "8HP gearset 4 (1st gear)" preset (sun 23, planets 31, ring 85), only if the tooth sliders already reach those counts. *(Dropped in build: the planet slider stops at 30.)* |
| Not in Phase 3 | A side-by-side race view, a "what would the other truck do" line, fuel averages or trip meters, an efficiency gauge, fuel cut-off, engine braking, cylinder deactivation |

**Steps** (each ends playable and goes live, with commit approval in between; the 8HP stays out of reach until 3e)

| Step | What | Done when |
|---|---|---|
| **3a. Truck settings** | The 4L60-E truck's settings as one object (shift chart and lock-up rule included); the simulation takes a truck and any number of gears | Every existing test passes and the 4-speed plays exactly as in v1 |
| **3b. Fuel** | Fuel numbers and the formula, the fuel line and its note on the readout card, lock-up text that mentions fuel, a fuel tip in "Things to try" | One test: 100 km/h is within about 10% of 17 US mpg. Switching lock-up off at cruise visibly costs fuel |
| **3c. The 2013 truck** | Hemi, Ram and 8HP70 settings. A short "Trucks" section in TRANSMISSION_DATA.md: one table per truck with sources and confidence labels | Three tests: 1 to 8 at light throttle, kickdown from cruise, rpm and fuel at 100 km/h in range (about 21 US mpg) |
| **3d. 8HP scene** | The 3D layout, labels, and power-flow dimming for any number of gearsets. One finish-review round against the existing direction contract | All eight gears and reverse show the right parts applied and turning; readable on a phone |
| **3e. Switch and content** | Top bar and addresses, truck names in each scene, the five explanations, "Things to try" for the 8HP, the Sandbox preset if it fits | Learning goal 5 can be met by playing |
| **3f. Release** | README, PLAN, DESIGN.md if the look changed, release notes | v1.1.0 tagged, released and live |

**Changed in build.** The lock-up rule gained a per-truck speed-ratio threshold (0.8 for the 4L60-E as before, 0.5 for the 8HP), because the Hemi kept the converter slipping past the old fixed one and the 8HP wouldn't lock up early. Kickdowns can skip gears in both trucks. On phones the 8HP's four gearsets share one tag. One finish-review round spaced brakes A and B and clutches E and C further apart so each reads as its own part.

**Risks.** 3D clarity is the big one: four gearsets and five elements is more than the 4L60-E, so the spread-out layout and power-flow dimming matter even more. The 8HP shift chart and both fuel models are representative, and the UI says so.

### Phase 4: "Break it" → v1.2

**The idea.** Break one part of the torque converter from "Things to try", then drive and see what changes. Mechanics diagnose these faults with a stall test and a road test, and both are already in Slushbox. Two faults, one control, almost no new physics: each is a small tweak to the existing converter model, on both trucks. Released on its own as v1.2.0.

**The faults**

| Fault | What really happens | How it's modelled | What you'd see |
|---|---|---|---|
| **Stator freewheels** (its one-way clutch slips both ways) | No torque multiplication, so it pulls away as if in 2nd. Stall speed reads about 350–500 rpm low; normal at cruise [P] | Torque ratio held at 1.0, and a lower K-factor drops the stall speed by about 400 rpm [A] | The 3D stator spins all the time; stall about 1,600 rpm instead of 1,980; slower 0–100 km/h |
| **Lock-up won't apply** (failed solenoid or clutch) | The converter slips for ever at cruise | Lock-up forced off. It beats the Lock-up switch: On does nothing, and the switch is left showing On | Cruise revs, oil heat and fuel never come down |

**Decisions**

| Area | Decision |
|---|---|
| Control | A native "Break something" dropdown at the top of the Things to try panel: Nothing / Stator freewheels / Lock-up won't apply. Light house styling (Figtree, 2px line border turning ink on hover, rounded, cobalt focus ring), recorded in DESIGN.md |
| Fault text | Two or three sentences under the dropdown for the selected fault: what broke, what to try, what a mechanic would notice. Hidden on Nothing |
| Readout card | While a fault is on, one "Broken: …" line in the warning text colour with a small Fix button. With the stator freewheeling, the converter line reads "The stator is spinning free, so nothing multiplies the torque" instead of the usual one |
| 3D | No new "broken" tag style. The freewheeling stator shows itself by spinning all the time |
| Tips | One new line per gearbox: break the stator, then do a stall test |
| Lifetime | A fault lasts until you pick Nothing, press Fix or switch gearbox (switching already starts each truck fresh) |
| Not in Phase 4 | A seized stator (subtle symptoms, hidden by lock-up at cruise, weakest model), slipping gearbox clutches or bands (needs partial slip in the gear solver), damage or heat that builds up over time, a repair game, engine faults, a broken-tag style |

**Steps** (commit approval in between)

| Step | What | Done when |
|---|---|---|
| **4a. Faults in the simulation** | A fault setting next to the lock-up mode, the two converter tweaks, stator spin driven by the fault | Two tests on the 1993 truck: freewheel lowers stall speed by 300–500 rpm and slows 0–100 km/h; lock-up-won't-apply never locks, even with Lock-up On. Every existing test still passes |
| **4b. Control, text, release** | Dropdown, fault text, card line with Fix, the honest converter line, tips, docs | Both faults can be found by playing, on both trucks. Release v1.2.0 |

**Changed in build.** A freewheeling stator barely slows the 8-speed's pull-away: at full throttle the tyres limit it, and its short 1st gear and early lock-up hardly lean on the converter. So its fault text and tip point to the stall test (about 500 rpm low) rather than promising a sluggish launch, which turned into a lesson of its own. The stall converter line gets the honest wording too, not just pulling away.

### Phase 5: Manual ranges and engine braking → v1.3

**The idea.** Lift off the throttle and the wheels try to turn the engine, which slows the truck: engine braking. The 4L60-E only allows it in some gears, because its one-way clutches let the wheels run free, and that's why the lever has 3, 2 and 1. The 8-speed has no one-way clutches, so it engine-brakes in every gear. The contrast between the two trucks is the lesson. Released on its own as v1.3.0.

**What the chart says (4L60-E, ATSG application chart, TRANSMISSION_DATA.md section 2) [P]**

| Lever | Gears | Engine braking | Why |
|---|---|---|---|
| D | 1–4 | 4th only | In 1st–3rd the forward sprag overruns and the lo/roller freewheels, so the truck coasts |
| 3 (the chart's D3) | 1–3 | 2nd and 3rd | The overrun clutch applies and bypasses the sprag; 1st still freewheels on the lo/roller |
| 2 | 2 only | 2nd | Starts in 2nd (1st is blocked electronically): the classic "slippery road" setting |
| 1 | 1 | 1st | The lo/rev clutch applies too, holding the reaction carrier both ways. The chart holds 2nd above about 50 km/h; here the existing over-rev guard does that job, holding 2nd until about 60 km/h [A] |

**How it's modelled**
1. **Coasting through the converter:** when the turbine runs faster than the engine, the converter passes torque backwards like a plain fluid coupling [A]. The engine's existing friction does the braking. With lock-up applied this already works.
2. **Freewheeling:** each gearbox's settings list which gears engine-brake in each lever position (data, from the chart). Lifting off in a gear that can't engine-brake cuts the wheels off from the engine, and the truck just coasts.
3. **Exact 3D speeds while freewheeling:** the solver gets a small option to take the output speed as well as the input speed, so with a one-way clutch overrunning the parts still turn at their true speeds (the engine drops to idle while the wheels roll on).

**Decisions**

| Area | Decision |
|---|---|
| 4-speed lever | P R N D 3 2 1: the segmented control with three more segments. "3" is the chart's D3. 3, 2 and 1 can be picked at any speed; the over-rev guard decides when the lower gear comes in (1 at 80 km/h holds 3rd, then 2nd, then 1st as you slow) |
| 8-speed lever | Stays P R N D. It always engine-brakes, and its overview says why |
| Overrun clutch | Drawn: one small plate pack beside the forward clutch, reusing the clutch-pack part, with its own click-to-explain entry |
| Readout card | One new converter state, Coasting, with one of two lines: "The wheels are turning the engine: engine braking." or "A one-way clutch lets the wheels run free: no engine braking." |
| 3D tags | No "freewheeling" tag: the forward sprag is merged into the forward clutch in the model, so a tag would sometimes point at the wrong part. The card line is exact |
| Tips | One per gearbox. 4-speed: lift off at 30 km/h in D, then try it in 1. 8-speed: lift off at 30 km/h and it slows, because it has no one-way clutches |
| Text | A new overrun-clutch entry; fix the lo/reverse entry (it says manual 1st "isn't in this version"); one freewheeling sentence each on the lo/roller and forward-clutch entries; one line in the 8-speed overview. Nothing else rewritten |
| Hills | None. On flat ground the revs and how fast the truck slows show the difference clearly enough |
| Not in Phase 5 | Manual gear buttons on the 8-speed, a separate 50 km/h rule for 1, a freewheeling tag, fuel cut-off when coasting, a downhill slope, letting the 8HP freewheel when coasting |

**Steps** (commit approval in between)

| Step | What | Done when |
|---|---|---|
| **5a. Coasting and freewheeling** | The converter working backwards, the engine-braking table per gearbox, lever positions 3 2 1 for the 4-speed, starting in 2nd in 2, the solver's known-output option | Tests: D 1st lift-off coasts with the engine near idle; manual 1 lift-off keeps the revs up and slows faster; D 4th and 3rd-in-3 engine-brake; 2 pulls away in 2nd; the 8-speed engine-brakes in 1st. Every existing test still passes |
| **5b. Lever, 3D, text, release** | The 3 2 1 segments, the overrun clutch in 3D, the Coasting state on the card, the text and tips above, docs | Engine braking and freewheeling can both be found by playing. Release v1.3.0 |

**Changed in build.** Lifting off from a locked-up cruise in a freewheeling gear first made the lock-up clutch fight the freewheel, and an upshift while coasting tripped the solver; both are fixed and tested. While freewheeling in 2nd or 3rd the forward clutch shows as released, because the model merges it with its sprag (the card's Coasting line says what's really happening). In 3, 2 and 1 the gear card shows the lever position first, e.g. "1 · 2" while 1 holds 2nd at speed.

### Phase 6: Click-to-focus and phone polish → v1.4

**The idea.** Two small finishing touches. Clicking a part glides the camera to it, which helps most where parts are tiny (the 8-speed's clutches, anything on a phone). And four phone problems found by playing at 375 px get fixed. Released on its own as v1.4.0.

**What the phone survey found (375 × 812)**
1. On a phone the readout card sits below the controls, so with your thumb on the throttle the gear, rpm and speed are off-screen.
2. Switching scene keeps the old scroll position: the next scene can open halfway down, with its 3D view off-screen.
3. For a moment at load a tag sits in the top-left corner, before its first position is worked out.
4. The gearbox fills only the lower middle of its stage, with empty space above.

**Decisions**

| Area | Decision |
|---|---|
| Click-to-focus | Both gearboxes, not the Sandbox. Clicking a part, or picking it from the parts list, glides the camera to it over about half a second: aimed at the part's existing tag point, moved in to about 60% of the distance, keeping the current angle. One zoom for every part; grouped entries aim at the middle of the group |
| Coming back | Closing the panel or pressing Reset view glides back to the normal view. You can still orbit while zoomed in |
| Reduced motion | The camera jumps instead of gliding |
| Overview entries | Entries with no single part (the 8-speed overview, "Three in every gear") leave the camera where it is |
| Phones and focus | Tapping a part still scrolls down to its text, as today; the glide happens and you see it when you scroll back up |
| Readout pill | Phones only (up to 860 px): a small pill top-left of the 3D view with gear, rpm and speed, e.g. "D · 3 · 1,620 rpm · 54 km/h". Coasting, faults, oil heat and fuel stay in the full card below |
| Small fixes | Each scene opens at the top of the page; tags stay hidden until placed; tighter phone camera framing on both gearboxes |
| Not in Phase 6 | A camera-presets menu, focus on the Sandbox, per-part zoom levels, focus that follows moving parts, more in the pill, a phone layout redesign, swipe gestures |

**Steps** (commit approval in between)

| Step | What | Done when |
|---|---|---|
| **6a. Click-to-focus** | Camera glide to the selected part, back on close or Reset view, a jump with reduced motion | Every part on both gearboxes centres and moves in, from a click or from the list; closing the panel returns |
| **6b. Phone polish, release** | Readout pill, scroll to top on switch, no stray tags, tighter framing, docs | All four problems are gone at 375 px on both gearboxes. Release v1.4.0 |

**Changed in build.** The focused part is centred in the whole 3D view, so with the panel open on desktop it sits a little left of the free space; it stays fully visible, so there's no offset. Focus is set from the click handlers rather than an effect. Phones got shared tags for clutches applied together in 3, 2 and 1 (done in Phase 5) and new phone camera framing for both gearboxes.

### Phase 7: The ZF 6-speed → v1.5

**The idea.** A third gearbox, between the other two in time: the ZF 6HP26 in a 2005 BMW 545i. Its Lepelletier layout gets six gears from just three gearsets and five shift elements, two in every gear, with no one-way clutches at all: one simple gearset feeding a Ravigneaux (two suns, long and short pinions sharing one carrier and one ring). It sits neatly between the 4L60-E (one-way clutches and a band) and the 8HP (four simple gearsets). Released on its own as v1.5.0.

**What the sources say**

| Fact | Value | Label |
|---|---|---|
| Hardware | Torque converter with lock-up; driving clutches A, B, E; brakes C, D; Lepelletier gear train; no freewheel devices, every shift clutch-to-clutch | [P] ATSG |
| Front set | Sun held; input drives the ring; carrier turns slower and drives the A and B clutch drums | [P] ATSG |
| Ravigneaux | A drives the small rear sun (short pinions); B drives the large sun (long pinions), C holds it; E drives the carrier at turbine speed, D holds it; the ring is the output | [P] ATSG |
| Gears | 1st A+D 4.171 · 2nd A+C 2.340 · 3rd A+B 1.521 · 4th A+E 1.143 · 5th B+E 0.867 · 6th C+E 0.691 · R B+D −3.403 | [P] ATSG |
| Tooth counts | Front set sun 37, ring 71; Ravigneaux small sun 31, large sun 38, ring 85. They reproduce all seven ratios exactly | [V] |
| Lock-up | Slip-controlled from 2nd to 6th; fully applied in any gear from 80 km/h; released below 20 km/h or at full load | [P] ATSG |
| Car | 2005 BMW 545i, 4.4 L N62 V8, about 1,700 kg, automatic final drive 3.38 (engine peaks and EPA figure to confirm in 7a) | [P] BMW |

**Decisions**

| Area | Decision |
|---|---|
| Car | A real 545i: its own weight and a car-like drag area, not the pickups' numbers. Its fuel is tuned to its own EPA highway figure, and the text says it can't be compared directly with the trucks' |
| Shift points | Written by hand the same way as the 8HP's (a target gearbox-input rpm at each throttle opening) [A] |
| Lock-up | On/off: from 2nd gear above about 30 km/h at light throttle; released below 20 km/h or at full throttle [A]. The text explains the real slip control |
| Engine braking | Every gear (no one-way clutches), so the lever is P R N D only. No Steptronic manual mode |
| Solver | Supports the double-pinion half of the Ravigneaux (one equation with a sign change), tested against all seven ratios |
| 3D | The front set with the existing gearset part (37/71 with 17-tooth planets fits exactly). A real Ravigneaux part: two suns, long and short pinions on one carrier, one ring. Pinion teeth are approximate (the real long pinion isn't a standard gear: it would need 23.5 teeth), speeds are exact, and an Advanced note says so. Readable layout order, as with the 8HP |
| Tags | "Front set" and "Ravigneaux set", plus two "· applied" tags in every gear; the usual phone sharing |
| Navigation | Top bar 4-speed · 6-speed · 8-speed · Sandbox (date order), `#6speed`. If it doesn't fit at 320 px: tighten first, then hide the wordmark below 370 px |
| Text | Five entries: the ZF 6-speed (545i story, the Lepelletier idea, two in every gear), the front gearset, the Ravigneaux, clutches A, B and E, brakes C and D. Converter, lock-up and shafts entries reused. About six tips: count the shifts and tags, 3rd turns the Ravigneaux as one block, 6th idles the front set, lift-off engine braking, a stall test, 100 km/h compared with the others |
| Docs | A 6HP26 section and a 545i entry in TRANSMISSION_DATA.md. The ATSG guide is cited by title only, facts only |
| Not in Phase 7 | Standby control (releasing A at a stop), Steptronic manual mode, a slipping lock-up, a Ravigneaux preset in the Sandbox, a "fair" BMW with the trucks' numbers |

**Steps** (commit approval in between)

| Step | What | Done when |
|---|---|---|
| **7a. Solver and car** | Double-pinion gearsets in the solver; the 6HP26 transmission data; the 545i settings (engine, weight, drag, shift chart, lock-up, fuel); data docs | Tests: all seven ratios; it shifts 1 to 6 at light throttle; 100 km/h rpm and fuel near the EPA figure; it engine-brakes in 1st |
| **7b. 6-speed scene** | Front set, the Ravigneaux part, clutches A, B, E and brakes C, D, labels, load dimming; one finish-review round | All six gears and reverse show the right parts applied and turning; readable on a phone |
| **7c. Switch, text, release** | Top bar and `#6speed`, the five entries, tips, notes, docs | The Lepelletier idea can be found by playing. Release v1.5.0 |

**Changed in build.** The solver gained double-pinion gearsets and permanently held brakes (for the front sun). The Ravigneaux's carrier plate went on the far, output side so the suns and pinions stay visible, and the finish review widened the gap between its two planes so both suns and the short pinions read clearly; it also spread clutches A, B, E and brake C apart. Brake D's tag sits under the brake on phones. With three gearboxes the top bar tightens under 400 px and hides the wordmark below 370 px (not 360: a 360 px phone was 1 px short).

**Risks.** The Ravigneaux is the most complicated 3D part so far; the readable layout and approximate teeth keep it manageable.

### Phase 8: Units → v1.6

**The idea.** A **Metric · UK · US** setting changes the live numbers to the units you think in. The explanations and tips keep their round metric figures. Three presets rather than "Imperial", because the UK and US gallons differ: 17 US mpg is about 20 UK mpg. Released on its own as v1.6.0.

**What each setting shows**

| | Metric | UK | US |
|---|---|---|---|
| Speed (card and phone pill) | km/h | mph | mph |
| Fuel while moving | L/100 km | UK mpg | US mpg |
| Fuel when stopped | L/h | L/h (UK fuel is sold in litres) | US gal/h |
| Power (oil heating, engine power) | kW | hp | hp |
| rpm, tooth counts, published specs, explanations and tips | unchanged | unchanged | unchanged |

**Decisions**

| Area | Decision |
|---|---|
| Setting | One choice shared by all three gearboxes; it stays when you switch gearbox |
| Default | From the browser's language: US English → US, UK English → UK, anything else → Metric (Canada and Australia are metric on the road). Remembered in that browser; if storage is blocked, it falls back to the default |
| Control | The existing segmented control, labelled "Units", at the top of the Things to try panel above "Break something". Not the top bar (no room on phones), not the readout card (already long), not tap-to-cycle (hard to find, awkward from the keyboard) |
| Card speed line | The chosen unit only ("54 km/h" or "34 mph"), not today's "54 km/h (34 mph)" |
| Fuel note | Each vehicle's official figure in the chosen unit, e.g. "about 17 US mpg" becomes "about 20 UK mpg" or "about 13.8 L/100 km" |
| Advanced figures | The "How does this really work?" engine power and fuel burn follow the setting |
| Power | "hp" for UK and US (1 hp = 0.7457 kW), not "bhp" or "PS" |
| Conversions | 1 mph = 1.609344 km/h; US mpg = 235.215 ÷ L/100 km; UK mpg = 282.481 ÷ L/100 km; 1 hp = 0.7457 kW; 1 US gallon = 3.785 L. All tested |
| Not in Phase 8 | Converting the explanations and tips, units in the Sandbox, a units choice in the top bar, mix-and-match settings per quantity |

**Step** (commit approval before release)

| Step | What | Done when |
|---|---|---|
| **8a. Units, release** | The setting and its default, the number formatting, the panel control, docs | Switching units changes every live number on all three gearboxes; the default follows the browser's language; the conversions are tested. Release v1.6.0 |

**Changed in build.** The formatting lives in one small module (`src/units.ts`) with its own tests; the setting is held once at the top of the app, so it survives switching gearbox. Oil heating shows in hp too, rounded to whole numbers, so it reads "0 hp" when locked up.

### Phase 9: The TH350 → v1.7

**The idea.** The oldest gearbox, and the 1993 truck's grandfather: a 3-speed GM Turbo-Hydramatic 350 in a 1973 Chevrolet C10 with the 350 cubic-inch (5.7 L) V8. Its Simpson gearset is the classic automatic layout of the 1960s to 80s (TH350, TH400, TorqueFlite, Ford C4 and C6): two identical simple gearsets sharing one sun. No lock-up clutch and only three gears, so the trucks now run 1973 → 1993 → 2013 and you can watch what changed. Released on its own as v1.7.0.

**What the sources say**

| Fact | Value | Label |
|---|---|---|
| Ratios | 2.52 / 1.52 / 1.00 forward | [P] |
| Reverse | Quoted as 1.93, 1.94 or 2.07; the tooth counts give 1.94, which we use | [D] |
| Tooth counts | Suns 34, rings 66, in both sets; they reproduce every forward ratio | [V] |
| Hardware | Forward, direct and intermediate clutches; intermediate one-way sprag; intermediate overrun band; low and reverse clutch; low roller clutch (TransGo THM 350 reference chart) | [P] |
| Engine braking | In D only 3rd: 1st freewheels on the low roller, 2nd on the intermediate sprag. 2 applies the overrun band; 1 applies the low and reverse clutch | [P] |
| Truck | 1973 C10 with the 350 four-barrel V8: 155 hp at 4,000 rpm, 255 lb-ft at 2,400 rpm (SAE net); curb weights 3,234–3,836 lb. The 1973 axle options weren't found, so 3.07 [A] | [P] |

**Decisions**

| Area | Decision |
|---|---|
| Truck | 1973 Chevrolet C10, 350 V8, TH350. Drag the same as the other trucks; shift points hand-picked like the 8HP's [A] |
| Fuel | No official EPA figure exists for 1973, so tuned to a representative period figure of about 12–13 US mpg at a steady 100 km/h [A]. The fuel note says there's no official rating |
| Lock-up | None. For this truck the Lock-up control, the 3D lock-up plate and "Lock-up won't apply" in Break something simply don't appear; the text explains that the converter always slips |
| Lever | P R N D 2 1, using the 4-speed's existing lever-position and freewheel machinery (data tables only) |
| 3D | Existing parts only: two gearset copies (34/66 with 16-tooth planets fits exactly) with their suns on one drum; clutch packs for the forward, direct, intermediate and low/reverse clutches; the band part for the overrun band; single plates for the sprag and the low roller. One finish-review round |
| Navigation | The three gearbox links become one native dropdown in the top bar, in the house dropdown style, listing "3-speed (1973)" to "8-speed (2013)" in date order, with a visually hidden "Gearbox" label, next to Sandbox and Sound. Addresses stay as they are, plus `#3speed`; the 4-speed stays the default |
| Text | Five entries: the TH350 (the 1973 C10, the Simpson idea, three gears, no lock-up), the Simpson gearset, forward and direct clutches, the intermediate clutch with its sprag and the overrun band, the low and reverse clutch with the low roller. Converter entries reused, not the lock-up one. About six tips: count three shifts, 3rd locks the gearset at 1:1, lift off in D then try 2 and 1, 100 km/h against the 1993 truck, a stall test, click any part |
| Not in Phase 9 | A new 3D part, a gearbox picker inside the scene, a made-up official fuel rating, a greyed-out lock-up control |

**Steps** (commit approval in between)

| Step | What | Done when |
|---|---|---|
| **9a. Data and truck** | TH350 transmission data; the 1973 C10's settings with sourced engine figures; no lock-up; ranges 2 and 1; data docs | Tests: the forward ratios and reverse 1.94; it shifts 1 to 3; it freewheels when lifting off in D 1st and engine-brakes in 1; it never locks up; 100 km/h fuel in the representative range |
| **9b. 3-speed scene** | The Simpson gearset, clutches, band, sprag and roller, tags, focus; one finish-review round | All three gears and reverse show the right parts applied and turning; readable on a phone |
| **9c. Dropdown, text, release** | The top-bar gearbox dropdown and `#3speed`, the five entries, tips, notes, docs (the entries, tips and `#3speed` landed with 9b) | The Simpson idea can be found by playing and every gearbox is reachable from the dropdown on a phone. Release v1.7.0 |

### Phase 10: "Try it" buttons → v1.8

**The idea.** The tips that are fiddly to do by hand get a small button that sets the experiment up for you. Two helpers make the speed tips doable: **Hold** works the throttle like a simple cruise control, and **Lift off** drives up to a speed, then lets go. The tips stay the teaching; the buttons make the hardest ones one click away. Holding a steady 100 km/h with a slider is the hardest thing on the site today, and it's what the fuel and lock-up tips (learning goals 4 and 5) depend on. It revives the cheap half of the parked "guided tours" idea. Released on its own as v1.8.0.

**What the buttons do**

| Kind | What happens | Example |
|---|---|---|
| Set | Sets every control at once | "Lock-up off at cruise": holds 70 km/h with Lock-up Off |
| From rest | As Set, but first puts the truck back at rest instantly (idling, 0 km/h, 1st) | Reverse, "Broken stator stall test" |
| Hold | Holds a speed by working the throttle, capped at 60% so it climbs and shifts up gently | "Hold 100 km/h", "Cruise until lock-up" (70 km/h) |
| Lift off | Always from rest: half throttle up to a speed, then the throttle closes and the truck coasts with the lever where it is | "Lift off in D" and "Lift off in 1" |

**Buttons** (16)

| Gearbox | Buttons |
|---|---|
| 4-speed (7) | Cruise until lock-up · Lock-up off at cruise · Hold 100 km/h · Reverse · Lift off in D and in 1 (30 km/h) · Broken stator stall test |
| 3-speed (4) | Lift off in D and in 2 (40 km/h), and in 1 (20 km/h) · Hold 100 km/h |
| 6-speed (2) | Lift off at 40 km/h · Hold 100 km/h |
| 8-speed (3) | Hold 100 km/h · Lift off at 30 km/h · Broken stator stall test |

A plain stall test, "Gentle 25%" and "Floor it" each take one or two actions by hand, so those tips stay text only, as do "Watch…", "Look at…" and "Click any part".

**Decisions**

| Area | Decision |
|---|---|
| Every control | Each button sets the lever, brake, throttle, lock-up and fault, defaulting to D, brake off, throttle 0, Lock-up Auto and nothing broken, and changes only what its experiment needs. So each experiment does what its tip says, whatever was set before |
| Taking over | The throttle, the brake or the lever take over from a helper, leaving the throttle where the helper had it; putting the brake on also closes it. Lock-up, Break something, Units and the camera don't (you can hold 70 km/h and flip Lock-up to Off) |
| Showing it | The throttle slider moves with the helper, and its label adds "· holding 100 km/h" or "· lifting off at 30 km/h". Buttons are plain actions that never stay highlighted |
| Labels | Each button says what it does ("Hold 100 km/h", "Lift off in D"), never a generic "Try it". Metric for everyone, like the tips. Labels live in the content files |
| Tips | Still readable as by-hand instructions, with light rewording where needed (e.g. the cruise until lock-up gives a speed) |
| Where | At the end of its tip in the "Things to try" panel, as a small pill in the house style. On a phone the page scrolls back up to the gearbox after a press (instantly with reduced motion); on desktop the panel stays open |
| The helpers | One small pure module in `src/sim`, tested like the rest; the simulation tests' cruise helper reuses it |
| Review | No finish-review round: a small change to an existing panel. Checked on desktop and at 375 px |
| Not in Phase 10 | Scripted multi-step tours, captions, a cruise-control button in the main controls, a helper that resumes after you take over, buttons in the Sandbox, mph button labels |

**Steps** (commit approval in between)

| Step | What | Done when |
|---|---|---|
| **10a. Hold** | The Hold helper and its takeover rules; the slider and label following it; the Hold buttons (the three cruise buttons on the 4-speed, Hold 100 km/h on the others) with every control set; scroll-up on phones | Tests: Hold keeps 100 km/h within about 2 km/h on all four vehicles, and taking over cancels it. The Hold buttons work on desktop and at 375 px |
| **10b. Lift off and release** | The Lift off helper; the remaining buttons (lift-offs, Reverse, broken stator); tip wording; docs | Tests: Lift off lets go at its speed and then coasts. Every button does what its tip says. Release v1.8.0 |

### Phase 11: Slow-motion shifts → v1.9

**The idea.** Every shift becomes a visible handover: the old element fades out as the new one fades in. A "Slow-motion shifts" switch slows the truck down for the moment of each gear change, and a caption says what's handing over to what. The point is the contrast. In a **self-timed** shift a one-way clutch simply lets go (the 3-speed's shifts, the 4-speed's 1-2 and 3-4). In a **timed** shift one element must release just as another applies (the 4-speed's 2-3, every shift on the ZF gearboxes), which is why modern gearboxes need precise electronic control. It deepens learning goal 3 with no new 3D parts and no change to the physics. It's the visual half of the parked "clutch-to-clutch shift dynamics" idea. Released on its own as v1.9.0.

**What the sources say**

| Fact | Value | Label |
|---|---|---|
| Phases of a clutch-to-clutch shift | Fill, then a torque phase (the load passes from one clutch to the other), then an inertia phase (the engine speed changes) | [P] |
| Getting the timing wrong | Releasing too early lets the engine flare; releasing too late ties the gearbox up and the drive sags | [P] |
| Shift time | The ZF 8HP takes about 200 ms per shift | [P] |
| The 4L60-E's 2-3 shift | The oil that applies the 3-4 clutch also pushes the 2-4 band's servo off, so the two are matched hydraulically | [P] |
| Which shifts are self-timed | 3-speed: 1-2 and 2-3. 4-speed: 1-2 and 3-4 (and their downshifts). Every other shift on the four gearboxes is timed | [D] from the application charts |

**Decisions**

| Area | Decision |
|---|---|
| The fade | Always on, on all four gearboxes. Any change in the applied elements (a shift or a lever move) fades the releasing element from ink to pale and the applying one from pale to ink over 0.4 s of truck time. One length for every gearbox: it's a picture, not a measurement. The simulation still shifts instantly, and the "Changing gear" entry says so |
| Slow motion | An Off/On "Slow-motion shifts" switch in "Things to try", under Units; off by default and not remembered. While it's on, gear changes when driving forwards run at an eighth of normal speed (about 3 s each), with the 3D parts slowed to match; the truck runs at normal speed in between. Lever moves, Park and Reverse fade but aren't slowed. Hold and Lift off keep working. The engine hum simply follows the slowed rpm |
| The caption | While slow motion is on, one line at the bottom of the gearbox view during each gear change, from its start until 2 s after it finishes: "2 → 3, timed: the 2-4 band releases as the 3-4 clutch applies", or "1 → 2, self-timed: the 2-4 band applies and the lo/roller lets go by itself" ("takes hold by itself" on the way down). Built once for all four gearboxes from the existing element names, so the scenes' tag layouts don't change; the "applied" tags simply move to the new element at the shift. Seen on phones too, since it sits in the gearbox view |
| Data | A small flag on each element that acts through a one-way clutch: the 4L60-E's forward clutch (with its sprag) and lo/roller, and the TH350's intermediate clutch + sprag and low roller. That's what tells a self-timed shift from a timed one |
| Text | One new entry, "Changing gear", in every gearbox's parts list straight after the gearbox's own entry, leaving the camera where it is: self-timed against timed, flare and tie-up, the 8HP's 0.2 s, and the fade being a picture. One new tip per gearbox with a "Watch the shifts" button: slow motion on, then a gentle 25% pull-away from rest. Other buttons leave the slow-motion setting as it is, like Units |
| Review | No finish-review round: the same parts with an in-between state. A slowed shift is checked on each gearbox on desktop and at 375 px |
| Not in Phase 11 | Real clutch slip, revs that flare or sag, "bad timing" faults, a different shift time for each gearbox, handover tags in the scenes, a gear arrow on the readout, remembering the setting, the caption at normal speed |

**Steps** (commit approval in between)

| Step | What | Done when |
|---|---|---|
| **11a. Fade and slow motion** | Clutches, brakes and bands that fade instead of switching; the handover found from the applied elements and marked timed or self-timed; the slow-motion switch slowing truck time and the 3D parts during gear changes | Tests: the handover lists the right elements for every shift on all four gearboxes and marks the self-timed ones; slow motion stretches a gear change to about 3 s and leaves lever moves alone. Watchable on desktop and at 375 px |
| **11b. Caption, text and release** | The shift caption, the "Changing gear" entry, a tip and "Watch the shifts" button per gearbox, docs | The difference between a timed and a self-timed shift can be found by playing, on a phone too. Release v1.9.0 |

### Later (no order yet)
Nothing queued. New ideas start here and are judged against "educational yet fun" before they get a phase.

Parked: camera presets, clutch-to-clutch shift physics (Phase 11 shows the handover as a picture), particle fluid, lever diagram (Advanced), scripted guided tours (Phase 10's buttons cover the cheap half), missions, cookieless analytics, slipping gearbox clutches, a seized-stator fault. Each costs a lot for what it would teach, or "Things to try" already covers it. Power-flow chevrons are parked too: the 8-speed scene doesn't draw the drums that carry power between its gearsets, so there's no honest path for them, and load dimming already does most of the teaching.

---

## 9. Risks

- **Learning three.js** is the biggest effort. Phase 1 is small on purpose so it doubles as learning.
- **3D clarity:** the spread-out layout and power-flow dimming are how the gearsets stay readable.
- **Accuracy claims:** engine, vehicle and converter values are representative and labelled so. Gear data is verified.
- **Scope creep:** anything not in the current phase's list goes on the Later list.

---

## Sources

- ZF 8HP: ratios, tooth counts, shift elements: https://en.wikipedia.org/wiki/ZF_8HP_transmission
- 2013 Ram 1500 with the 8HP70 and 5.7 L Hemi: Chrysler press material, https://media.stellantisnorthamerica.com/pdf.do?id=12166 · https://www.cars.com/articles/2013-ram-1500-powertrain-deep-dive-453981
- 5.7 L Hemi output and 8-speed ratios: Ram 1500 specifications (Canada), https://www.ramtruck.ca/en_dir/pdf/specifications/1500.pdf
- 2013 Ram 1500 weights: J.D. Power specifications, https://www.jdpower.com/cars/2013/ram/ram-1500-pickup-v8/crew-cab-slt-2wd/specs
- Willans-line fuel model: Ford, FISITA 2014 paper F2014-CET-140, https://go.fisita.com/store/papers/FISITA2014/F2014-CET-140
- GM 4L60-E: ratios, solenoid pattern: https://en.wikipedia.org/wiki/GM_4L60-E_transmission · https://www.dieselhub.com/trans/4l60e.html
- GM 4L60-E: application chart, planetary layout, shift speed chart: Automatic Transmission Service Group (ATSG), *THM 4L60-E* technical service manual (© ATSG 1999), pp. 3, 8, 50–51. Only facts are used; no drawings or text are reproduced.
- Converter definitions (TR, K-factor, coupling point, efficiency): US patent 9879769, https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9879769 · SAE J643 Hydrodynamic Drive Test Code, https://saemobilus.sae.org/content/j643_201812 · EPA 40 CFR 1037.570 converter mapping, https://www.law.cornell.edu/cfr/text/40/1037.570
- ZF 6HP26: gear train, clutch application, lock-up: Automatic Transmission Service Group (ATSG), *ZF6HP26 Technical Service Information* (© ATSG 2008). Only facts are used; no drawings or text are reproduced. Ratios and tooth counts: https://en.wikipedia.org/wiki/ZF_6HP_transmission · https://en.wikipedia.org/wiki/Lepelletier_gear_mechanism
- 2005 BMW 545i: BMW Group press technical data, https://www.press.bmwgroup.com/africa-dom-easteurope/article/attachment/T0050535EN/74395 · BMW E60 driveline training, https://archive.org/download/BMWTechnicalTrainingDocuments/ST046%20E60%20Complete%20Vehicle/04_E60%20Driveline.pdf
- GM TH350 and the Simpson gearset: https://en.wikipedia.org/wiki/Simpson_planetary_gearset · https://ateupwithmotor.com/terms-technology-definitions/simpson-gearset/view-all/ · https://www.dieselhub.com/transmission/th350.html · https://gearstar.com/blog/an-overview-of-the-gm-turbo-350-performance-transmission
- Converter faults and the stall test: Chrysler TorqueFlite A727/A904 diagnosis guide, https://www.scribd.com/document/457579700/TORGUEFLIGHT-A727-A904-2-pdf · Ford stall-test troubleshooting, https://www.manualslib.com/manual/1187502/Ford-Corsar.html?page=526 · Toyota Camry stall test, https://www.manualslib.com/manual/1584684/Toyota-Camry.html?page=131
- Converter components / lock-up: https://en.wikipedia.org/wiki/Torque_converter · Schaeffler symposium paper, https://www.schaeffler.com/remotemedien/media/_shared_media/08_media_library/01_publications/schaeffler_2/symposia_1/downloads_11/5_Torque_Converter_1.pdf · https://www.aa1car.com/library/torque_converters.htm
- Shift phases, flare and tie-up: GM patent US5119695A, https://patents.google.com/patent/US5119695A/en
- 4L60-E 2-3 shift (3-4 clutch oil releasing the 2-4 servo): US patent 5536221, https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5536221
- ZF 8HP shift time (about 200 ms): https://en.wikipedia.org/wiki/ZF_8HP_transmission
- Lever analogy (parked): Benford & Leising, SAE 810102, https://saemobilus.sae.org/content/810102 · ASEE teaching paper, https://peer.asee.org/using-lever-analogy-diagrams-in-teaching-compound-planetary-gear-trains.pdf
- Interactive-explainer inspiration: Bartosz Ciechanowski, *Gears* https://ciechanow.ski/gears/ and *Internal Combustion Engine* https://ciechanow.ski/internal-combustion-engine/
- To read: BeamNG's torque converter notes, https://wiki.beamng.com/TorqueConverter
