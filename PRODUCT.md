# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + TypeScript + React, with three.js via React Three Fiber + drei for the 3D scene. Zustand for state, Vitest for the simulation tests, Web Audio for sound. The simulation is a plain TypeScript module with no rendering dependencies. Deployed as a static build to Azure Static Web Apps from a public GitHub repo. The project is documented on louislawson.co.uk. Full detail: docs/PLAN.md section 7.

## Users

**Primary: curious car fans.** People who drive or love cars, arriving from a shared link or a forum post, mostly on desktop or tablet. They play for 5–15 minutes out of curiosity, with no prior knowledge of how an automatic gearbox works inside.

**Secondary: learners.** Automotive or engineering students who want the real numbers and the maths. Served by optional "How does this really work?" expanders, never at the cost of the primary user's first experience.

## Product Purpose

Slushbox is an educational yet fun web toy that lets you see inside a torque-converter automatic gearbox and play with it. Success: after about 10 minutes a visitor can explain:
1. why an automatic can sit still in gear, and how the converter multiplies torque when pulling away;
2. how holding or driving parts of a planetary gearset gives different ratios, including reverse;
3. that a gearbox changes gear by swapping which clutches and brakes are engaged;
4. why the lock-up clutch saves fuel at cruise.

## Positioning

**You drive a real gearbox yourself instead of watching a video.** Throttle, brake and selector work a gearbox modelled on real, verified data (the GM 4L60-E, from the ATSG technical manual and published ratios, and the ZF 8HP70 from its published tooth counts), and every ratio and shaft speed on screen is exact.

## Operating Context

- Free play in a sandbox. No accounts, missions, scores or saved progress. A short static "Things to try" list per scene points to the best moments, such as the stall test.
- Four scenes: a single-gearset planetary sandbox, and three full gearboxes driven by throttle, brake and a P R N D selector (plus 3, 2 and 1 on the 4-speed): the 4-speed 4L60-E in a 1993 Chevrolet C1500, the ZF 6-speed in a 2005 BMW 545i and the ZF 8-speed in a 2013 Ram 1500, each with a live fuel readout.
- Visitors click parts to read short explanations, and open an expander for the deeper version.
- Built and maintained by one person as a hobby project, with no deadline.

## Capabilities and Constraints

- **Exact numbers, friendly pictures:** gear ratios and relative speeds are exact. Visuals may simplify or exaggerate (spread-out layout, slowed motion, simple gear teeth), and the explanation text says so where it matters.
- Engine, vehicle and torque-converter curves are representative, not manufacturer data, and must be labelled that way in the UI.
- Desktop/tablet first. Phones must be usable.
- Metric units, with mph shown alongside speeds. English only, with all text kept in content files.
- No analytics, cookies or backend.
- **Keep it simple:** solo hobby project. No over-engineering. Prefer the simplest option that teaches the idea, and park richer ideas on the Later list (docs/PLAN.md section 8).
- Two converter faults to break and diagnose from "Things to try". Manual ranges and engine braking. Click-to-focus and a phone readout pill. A third gearbox, the ZF 6HP26. A Metric · UK · US units setting for the live readouts. A fourth gearbox, the 3-speed TH350 in a 1973 Chevrolet C10, and a gearbox dropdown in the top bar. "Try it" buttons that set up the fiddly tips, with a cruise-style Hold and a Lift off helper. Next (v1.9): slow-motion shifts, showing timed against self-timed handovers (docs/PLAN.md section 8).

## Brand Commitments

- **Name:** Slushbox. Tagline: "See inside an automatic gearbox." ("Slushbox" is affectionate car slang for a torque-converter automatic.)
- **Voice:** warm, plain English, a bit cheeky. A wink is welcome (the name is slang, after all), but never dumbed down and never technically wrong. Simple text uses everyday comparisons that won't need unlearning later.
- **Look:** friendly and colourful, with each part type keeping its own colour in every view. The specific palette and type are not yet decided.
- No logo or other brand assets exist yet.

## Evidence on Hand

- Verified gearbox data with sources: docs/TRANSMISSION_DATA.md (GM 4L60-E and ZF 8HP70 tooth counts, engaged elements per gear, ratios, shaft speeds).
- Plan and decisions: docs/PLAN.md.
- **Not available, do not invent:** testimonials, user numbers, endorsements, manufacturer partnerships, or manufacturer-supplied converter or engine curves. Don't use ATSG drawings or text (facts only, credited).

## Product Principles

1. **Hands-on beats watching.** Every idea should be something you can do or trigger, not just read.
2. **Educational yet fun.** A feature earns a place in v1 by serving a learning goal or by being cheap delight.
3. **Exact numbers, friendly pictures.** Never teach something false; exaggerating a picture for clarity is fine and is disclosed.
4. **Curious first, deep on request.** The first experience is for the curious car fan, and depth is always one click away, never forced.
5. **Small and simple.** Built by one person: the simplest thing that works, shipped in small playable steps.

## Accessibility & Inclusion

- Never rely on colour alone: engaged and idle states also get labels, outlines or patterns. Part-type colours must be colour-blind-safe.
- Respect the OS "reduce motion" setting (slower, calmer animation).
- Readable text sizes, and native controls so keyboard use works.
