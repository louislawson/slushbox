# Slushbox

*See inside an automatic gearbox.*

Slushbox is an educational yet fun web toy. You drive a real torque-converter automatic gearbox in 3D: press the throttle, watch the oil flow and the gears shift, and click any part to learn what it does. ("Slushbox" is affectionate car slang for an automatic.)

There are four to drive, picked from the top bar: the 3-speed GM TH350 in a 1973 Chevrolet C10, the 4-speed GM 4L60-E in a 1993 Chevrolet C1500, the ZF 6-speed in a 2005 BMW 545i, and the ZF 8-speed in a 2013 Ram 1500. All are modelled on real, verified gear data, and every ratio and shaft speed on screen is exact.

**Try it:** [slushbox.louislawson.co.uk](https://slushbox.louislawson.co.uk)

**Status:** v1.9 released.

## What you can do

- **4-speed:** the whole 4L60-E laid out along one shaft. Take the brake off, press the throttle and watch it pull away, shift through the gears and lock up at a cruise.
  - Try a **stall test**: brake on, full throttle.
  - Switch the **lock-up clutch** off at cruise and watch the revs, the oil heating and the fuel climb.
- **3-speed:** the TH350's Simpson gearset, the classic automatic of the 1960s to 80s: two identical gearsets on one sun, three gears, and no lock-up clutch, so the converter always slips.
- **6-speed:** the ZF 6HP26's Lepelletier gear train: one simple gearset feeding a Ravigneaux (two suns, long and short pinions, one ring), with two clutches or brakes applied in every gear and no one-way clutches.
- **8-speed:** the ZF 8HP: four gearsets, two brakes and three clutches, with exactly three applied in every gear. It locks up from 20 km/h and kicks down from 8th to 4th in one go.
- **Fuel:** a live fuel readout on every gearbox. Hold 100 km/h in each and see why more gears use less fuel.
- **Units:** Metric, UK or US for the live numbers (km/h or mph, L/100 km or UK or US mpg, kW or hp), picked from your browser's language and changeable in "Things to try".
- **Engine braking:** lift off and feel the difference. The 3-speed and 4-speed freewheel in D (their one-way clutches let the wheels run free), so their levers have 2 and 1 (and 3 on the 4-speed); the ZF gearboxes engine-brake in every gear.
- **Break it:** wear out the converter's stator or kill the lock-up clutch from "Things to try", then diagnose it the way a mechanic would, with a stall test and a cruise.
- **Try it buttons** on the fiddly tips set the experiment up in one click: **Hold** works the throttle like a cruise control (hold 100 km/h and read the fuel), and **Lift off** drives up to a speed and lets go, so you can compare coasting in D, 2 and 1. Touch the throttle, brake or lever to take over.
- **Slow-motion shifts:** every shift fades from one clutch, brake or band to the next. Turn on slow motion and each gear change plays out over about 3 seconds, with a caption saying what hands over to what. Some shifts time themselves (a one-way clutch just lets go); others must be timed, one element releasing just as the next applies.
- **Click any part** and the camera glides in on it, with a plain-English explanation and a "How does this really work?" expander for the maths. "Things to try" lists the best experiments.
- **Sandbox:** one planetary gearset. Drive, hold or free each part and see how the ratio changes, including reverse and overdrive.
- Optional **engine sound**, muted until you turn it on.

Gear ratios and clutch use are the real TH350's, 4L60-E's, ZF 6HP26's and ZF 8HP70's. Engine, vehicle, converter and fuel numbers are representative, not manufacturer data; fuel is tuned to each vehicle's official highway figure, or to a typical period figure for the 1973 truck, which has none.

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
- [docs/TRANSMISSION_DATA.md](docs/TRANSMISSION_DATA.md): verified gearbox and truck reference data with sources
- [docs/GEARBOX_SCENE_BRIEF.md](docs/GEARBOX_SCENE_BRIEF.md): visual direction for the main scene

## Stack

Vite, TypeScript, React, three.js (React Three Fiber + drei), plain CSS, Vitest. Hosted on Azure Static Web Apps.

## About

A solo hobby project by Louis Lawson, built with AI assistance (Claude). A write-up will appear on [louislawson.co.uk](https://louislawson.co.uk).

## Licence

- Code: [MIT](LICENSE)
- Docs and written content: [CC BY 4.0](LICENSE-docs.md)
