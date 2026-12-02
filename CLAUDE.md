# Slushbox

A 3D web toy for driving real automatic gearboxes (see README.md). A solo hobby project: one person builds and looks after it.

## Directives

Judge every proposal against these, and say how it measures up:

- **Educational yet fun.** A feature teaches something (the learning goals in docs/PLAN.md section 2) or is cheap and makes the toy more fun. Anything else goes on the Later list in docs/PLAN.md.
- **Keep it simple.** Propose the minimal version first and list richer ideas as later. A fixed choice or static content beats a system, a setting or a toggle.
- **Ask before assuming.** Open a new piece of work with 2 to 3 questions, each with a recommended answer.
- **Facts are sourced.** Ratios, tooth counts, application charts and vehicle figures come from cited public sources and are labelled [P]/[V]/[D]/[A] in docs/TRANSMISSION_DATA.md. Anything representative is labelled as such, in the docs and on screen.

## How we work

1. **Plan** a phase, then **grill** it: rounds of numbered questions, each with a recommended answer worded so "yes" accepts it.
2. **Review** the plan against the directives and trim what doesn't earn its place.
3. **Write** it into docs/PLAN.md (roadmap row plus a phase section), then build it **step by step**. Each step ends playable.
4. **Check** each step: tests, typecheck, lint, the Snyk scan, and the change in the browser at desktop width and at 375 px.
5. **Show the commit message** and wait for approval. Commit and push only when asked; a push to main deploys the live site.

**Release** (on approval): three commits (the feature, `docs: vX.Y README, plan and design`, then `chore(release): vX.Y.0` via `npm version X.Y.0 --no-git-tag-version`), an annotated tag, `gh release create --notes-file` with notes drafted in the scratchpad, `gh run watch` until the deploy finishes, then a check of the live site. On release, update the README status, the PLAN roadmap row (✅ and the date), PRODUCT.md and DESIGN.md where they changed.

## Where things go

- **Words** live in `src/content` (`gearbox.ts`, `parts.ts`), never in components. UK English, plain words; tips and explanations keep round metric figures, and only live readouts follow the Units setting.
- **A gearbox** is data in `src/sim/transmissions`; **a vehicle** is data in `src/sim/trucks`; **a screen** is a view in `src/gearbox/views.ts` with its scene and layout file. A new gearbox should need data, a scene and text, not new physics.
- **Simulation code** in `src/sim` is pure functions with Vitest tests. UI is checked in the browser.

## Design rules

DESIGN.md is the source. The ones that bite most often:

- **Colour is the part:** suns sunflower, carriers and planets cobalt, rings teal, the converter tomato.
- **Ink means applied:** clutches, brakes and bands are solid ink when applied, pale when released. Clutches are plates round the shaft, brakes are rings out at the edge, one-way clutches are single plates.
- **Readable at 375 px:** tags must never overlap; check every gear on a phone after moving one.

## Sources and copyright

- ATSG service manuals are copyrighted: use facts only, cite them by title without links, and never reproduce their text or drawings.
- Read PDFs with PyMuPDF in an isolated virtual environment in the scratchpad, run with `python -I`.

## Gotchas

- A hidden browser pane throttles animation frames, so the simulation runs in slow motion. Measure the frame rate before judging timing, and ask for the pane to be shown when it matters.
- `useEffect(() => window.scrollTo(0, 0))` blanks the page in newer Chrome (it returns a promise); write the effect body in braces.
- Snyk reads a constant named `KEY` as a hard-coded secret; give storage names plain names like `STORAGE_NAME`.
