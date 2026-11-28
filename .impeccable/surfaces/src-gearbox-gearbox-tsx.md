---
version: 1
slug: "src-gearbox-gearbox-tsx"
primary_target: "src/gearbox/Gearbox.tsx"
related_targets: ["src/gearbox/GearboxScene.tsx"]
---

# Gearbox scene

Scope: the opening scene of Slushbox (the full GM 4L60-E in 3D, driven by the drivetrain simulation). Visitor mode: Experience. Full brief: docs/GEARBOX_SCENE_BRIEF.md.

- Audience: curious car fans from a shared link, mostly desktop; learners via the expanders.
- Task: press the throttle and watch the gearbox work; click parts to learn. Learning goals in docs/PLAN.md section 2.
- Proof/content: verified 4L60-E data (docs/TRANSMISSION_DATA.md); engine, vehicle and converter values are representative and labelled so.
- Constraints: solo hobby, keep it simple; code-led build (no image generation); desktop/tablet first, phones usable; colour never the only signal.
- Memorable moment: the first press of the throttle from idle.
- Unresolved: none for v1.

## Direction contract

THESIS: The gearbox as a beautifully made modern toy that you drive yourself. Refuses the category default: a dark 3D product viewer with glassy floating gauges.

OWN-WORLD: Putty-grey studio backdrop (#ECEAE6), soft matte toy parts: sun gears sunflower, carriers and planets cobalt, rings teal, converter tomato, clutches and band ink when applied and pale when released, oil deep ink-blue. White rounded cards and pills with soft neutral shadows, Figtree throughout.

STORY: A car fan sees the whole gearbox idling, takes the brake off, presses the throttle, watches the oil loop, the clutches swap and lock-up drop the revs, then clicks parts to find out why.

FIRST VIEWPORT: Gearbox spread along one shaft filling the stage; gear card top left (D · 1, rpm, speed, converter state, oil heating, lock-up control); Things to try top right; control cluster bottom centre: Brake toggle, tomato throttle pedal, P R N D. Primary action: the throttle.

FORM: Modern Model Kit, first of three in the familiar (safer) hand after two re-rolls; seed key 593b53e6.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
