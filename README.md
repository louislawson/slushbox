# Slushbox

*See inside an automatic gearbox.*

Slushbox is an educational yet fun web toy. You drive a real torque-converter automatic gearbox in 3D: press the throttle, watch the oil flow and the gears shift, and click any part to learn what it does. ("Slushbox" is affectionate car slang for an automatic.)

The gearbox is modelled on real, verified data for the GM 4L60-E, and every ratio and shaft speed on screen is exact.

**Try it:** [slushbox.louislawson.co.uk](https://slushbox.louislawson.co.uk)

**Status:** Phase 1 done. The 3D planetary sandbox is live: drive, hold or free each part of a gearset and watch the ratio change. The full 4L60-E gearbox scene (Phase 2, v1) is next.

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
- [docs/PLAN.md](docs/PLAN.md): decisions, scope and roadmap
- [docs/TRANSMISSION_DATA.md](docs/TRANSMISSION_DATA.md): verified gearbox reference data with sources
- [docs/GEARBOX_SCENE_BRIEF.md](docs/GEARBOX_SCENE_BRIEF.md): visual direction for the main scene

## Planned stack

Vite, TypeScript, React, three.js (React Three Fiber + drei), hosted on Azure Static Web Apps.

## About

A solo hobby project by Louis Lawson, built with AI assistance (Claude). A write-up will appear on [louislawson.co.uk](https://louislawson.co.uk).

## Licence

- Code: [MIT](LICENSE)
- Docs and written content: [CC BY 4.0](LICENSE-docs.md)
