# Slushbox

*See inside an automatic gearbox.*

Slushbox is an educational yet fun web toy. You drive a real torque-converter automatic gearbox in 3D: press the throttle, watch the oil flow and the gears shift, and click any part to learn what it does. ("Slushbox" is affectionate car slang for an automatic.)

The gearbox is modelled on real, verified data for the GM 4L60-E, and every ratio and shaft speed on screen is exact.

**Try it:** [slushbox.louislawson.co.uk](https://slushbox.louislawson.co.uk)

**Status:** v1 released.

## What you can do

- **Gearbox:** the whole 4L60-E laid out along one shaft. Take the brake off, press the throttle and watch it pull away, shift through the gears and lock up at a cruise.
  - Try a **stall test**: brake on, full throttle.
  - Switch the **lock-up clutch** off at cruise and watch the revs and the oil heating climb.
- **Click any part** for a plain-English explanation, with a "How does this really work?" expander for the maths. "Things to try" lists the best experiments.
- **Sandbox:** one planetary gearset. Drive, hold or free each part and see how the ratio changes, including reverse and overdrive.
- Optional **engine sound**, muted until you turn it on.

Gear ratios and clutch use are the real 4L60-E's. Engine, vehicle and converter numbers are representative, not manufacturer data.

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
- [docs/TRANSMISSION_DATA.md](docs/TRANSMISSION_DATA.md): verified gearbox reference data with sources
- [docs/GEARBOX_SCENE_BRIEF.md](docs/GEARBOX_SCENE_BRIEF.md): visual direction for the main scene

## Stack

Vite, TypeScript, React, three.js (React Three Fiber + drei), plain CSS, Vitest. Hosted on Azure Static Web Apps.

## About

A solo hobby project by Louis Lawson, built with AI assistance (Claude). A write-up will appear on [louislawson.co.uk](https://louislawson.co.uk).

## Licence

- Code: [MIT](LICENSE)
- Docs and written content: [CC BY 4.0](LICENSE-docs.md)
