# Slushbox

*See inside an automatic gearbox.*

![The 4-speed gearbox in 3D, halfway through a slow-motion 2-3 shift: the 2-4 band fading out as the 3-4 clutch applies, with a caption explaining the handover](docs/images/4-speed-slow-motion-shift.jpg)

Slushbox is an educational yet fun web toy. You drive a real torque-converter automatic gearbox in 3D: press the throttle, watch the oil flow and the gears shift, and click any part to find out what it does. ("Slushbox" is affectionate car slang for an automatic.)

**Try it:** [slushbox.louislawson.co.uk](https://slushbox.louislawson.co.uk). It works in any modern browser, on a phone too.

**Read the write-up:** [louislawson.co.uk/projects/slushbox](https://louislawson.co.uk/projects/slushbox/)

## Four gearboxes, forty years apart

| Gearbox | Vehicle | What to look for |
|---|---|---|
| 3-speed GM TH350 | 1973 Chevrolet C10 | The Simpson gearset, the classic automatic of the 1960s to 80s: two identical gearsets on one sun, and no lock-up clutch, so the converter always slips |
| 4-speed GM 4L60-E | 1993 Chevrolet C1500 | Clutches, a band and one-way clutches swapping over at each shift, and a lock-up clutch that saves fuel at a cruise |
| 6-speed ZF 6HP26 | 2005 BMW 545i | A Lepelletier gear train: one simple gearset feeding a Ravigneaux, with two elements applied in every gear |
| 8-speed ZF 8HP70 | 2013 Ram 1500 | Four gearsets and five shift elements, three applied in every gear. It locks up from 20 km/h and kicks down from 8th to 4th in one go |

Every gear ratio and shaft speed on screen is exact, worked out from verified tooth counts. Engine, vehicle, converter and fuel numbers are representative, and the site says so.

![The 3-speed in 2nd gear: the intermediate clutch and sprag hold the shared sun, so the front gearset does the work while the rear set fades back](docs/images/3-speed-simpson.jpg)

## What you can do

- **Drive it.** Take the brake off, press the throttle, and watch it pull away, shift up and lock up at a cruise. Try a **stall test** (brake on, full throttle) and watch the oil churn and the heat climb.
- **Watch a shift in slow motion.** Every shift fades from one clutch, brake or band to the next, with a caption saying what hands over to what. Some shifts time themselves (a one-way clutch just lets go); others must be timed to the moment, which is why modern gearboxes need precise electronic control.
- **Compare the fuel.** Hold 100 km/h in each and see why more gears and an earlier lock-up use less fuel.
- **Feel the engine braking.** Lift off in D and the older gearboxes freewheel; move the lever to 2 or 1 and the revs stay up. The ZF gearboxes engine-brake in every gear.
- **Break it.** Wear out the converter's stator or kill the lock-up clutch, then diagnose it the way a mechanic would.
- **One click to set it up.** "Try it" buttons on the fiddly experiments: **Hold** works the throttle like a cruise control, and **Lift off** drives up to a speed and lets go.
- **Click any part** and the camera glides in, with a plain-English explanation and a "How does this really work?" expander for the maths.
- **Play in the Sandbox:** one planetary gearset. Drive, hold or free each part and see how the ratio changes, including reverse and overdrive.
- Metric, UK or US units, and an optional engine sound.

<img src="docs/images/8-speed-phone.jpg" alt="The 8-speed on a phone, holding 100 km/h in 8th at about 1,400 rpm with the lock-up clutch applied" width="300">

## How it works

- **A small gear solver.** Each planetary gearset obeys one equation linking its sun, ring and carrier speeds. The solver applies it to every gearset, adds a constraint for each applied clutch or brake, and solves the lot. Any gear on any gearbox comes out exact, and a gear that doesn't fully pin the gearbox down is reported, not guessed.
- **Gearboxes and vehicles as data.** A gearbox is a list of gearsets, shafts, clutches and brakes, plus which ones apply in each gear. A vehicle is its engine curve, weight, axle ratio, shift points and fuel figures. Adding the 3-speed meant adding data and a 3D scene, not new physics.
- **A deliberately simple drivetrain.** An engine torque curve, a torque converter, the gearbox, the axle and the vehicle, stepped every frame. The converter uses the standard K-factor model, and fuel uses a Willans line tuned to each vehicle's official highway figure (or a typical period figure for the 1973 truck, which has none).
- **Facts first.** Every ratio, tooth count and clutch application chart is sourced and checked in [TRANSMISSION_DATA.md](docs/TRANSMISSION_DATA.md). The test suite reproduces every published ratio and checks the shifts, the engine braking and the fuel.
- **Friendly pictures.** The 3D layout is spread out and slowed down so you can follow it. Colour means the part (sun, carrier, ring, converter) and ink means applied.

## How it was made

A solo hobby project, and the builder's first three.js project. It was built with [Claude Code](https://claude.com/claude-code), one small playable step at a time: each phase was planned, questioned until nothing was left assumed, then built, checked on desktop and phone, and released. Version 1 shipped on 28 November 2026, and v1.9 four days later. The plan, its decisions and everything left out are in [docs/PLAN.md](docs/PLAN.md).

The guiding rule throughout: **educational yet fun.** Every feature has to teach something or make the toy more fun to play with, and stay simple enough for one person to look after.

## Getting started

Needs Node 22.12+.

```sh
npm install
npm run dev      # local dev server
npm test         # simulation tests
npm run build    # typecheck and production build
```

## Docs

- [PRODUCT.md](PRODUCT.md): who it's for and why
- [DESIGN.md](DESIGN.md): the visual system as built
- [docs/PLAN.md](docs/PLAN.md): decisions, scope and roadmap
- [docs/TRANSMISSION_DATA.md](docs/TRANSMISSION_DATA.md): verified gearbox and vehicle data, with sources
- [docs/GEARBOX_SCENE_BRIEF.md](docs/GEARBOX_SCENE_BRIEF.md): visual direction for the main scene

## Stack

Vite, TypeScript, React, three.js (React Three Fiber and drei), plain CSS Modules and Vitest, hosted on Azure Static Web Apps.

## About

By Louis Lawson. The project's write-up is on [louislawson.co.uk](https://louislawson.co.uk/projects/slushbox/).

## Licence

- Code: [MIT](LICENSE)
- Docs and written content: [CC BY 4.0](LICENSE-docs.md)
