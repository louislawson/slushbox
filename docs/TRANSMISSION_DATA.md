# Transmission Reference Data

Reference data for the two transmissions Slushbox models: the **GM 4L60-E** (v1, default) and the **ZF 8HP70** (after v1). This file is the source of truth for the simulation's transmission configs and the expected values in their tests.

## Confidence levels

Each figure is labelled so it's clear what we can rely on:

| Label | Meaning |
|---|---|
| **[P]** Published | Taken directly from a cited source |
| **[V]** Verified | Not stated verbatim in a source, but the solver reproduces every published ratio with it, so it's confirmed in effect |
| **[D]** Derived | Calculated by us from [P]/[V] data (e.g. step ratios, shaft speeds) |
| **[A]** Assumed | A reasonable assumption that has not been checked (e.g. pinion tooth counts) |

## Modelling conventions

- **Simple planetary gearset** (sun S, ring R, carrier C, tooth counts s and r) obeys the Willis equation:
  `s·ωS + r·ωR = (s + r)·ωC`
- **Speeds** are given relative to transmission input (input shaft = 1.000). Positive is the engine's direction of rotation.
- **Ratio** = input speed / output speed. Reverse ratios are negative.
- **Closed brake:** member speed = 0. **Closed clutch:** the two members it joins turn at the same speed.
- **Step** = ratio of gear n / ratio of gear n+1.

---

## 1. ZF 8HP70 (first generation, 2008 pilot series)

### Key facts
- 8 forward gears, 1 reverse. Hydrodynamic torque converter with lock-up. **[P]**
- 4 simple planetary gearsets, 5 shift elements: 2 brakes (A, B), 3 multi-plate clutches (C, D, E). **[P]**
- In each gear 3 elements are closed and 2 are open. **[P]** Every single-step shift swaps exactly one element. **[V]**
- 1st gear is formed by gearset 4 alone. **[P]** (Check: 1 + 85/23 = 4.696.)

### Gearset tooth counts

| Gearset | Sun | Ring | Ring/sun | Pinion (if unshifted) |
|---|---|---|---|---|
| GS1 | 48 | 96 | 2.000 | 24 **[A]** |
| GS2 | 48 | 96 | 2.000 | 24 **[A]** |
| GS3 | 69 | 111 | 1.609 | 21 **[A]** |
| GS4 | 23 | 85 | 3.696 | 31 **[A]** |

Sun and ring counts are **[P]**. Pinion counts assume standard gears without profile shift, (ring − sun) / 2, which is good enough for drawing the 3D gears but not a real-world spec. The number of pinions per carrier is not known.

### Permanent connections (shafts) **[V]**

| Shaft | Members joined |
|---|---|
| Input | C2 (driven by the turbine shaft) |
| Output | C4 |
| Shaft "S12" | S1 + S2 |
| Shaft "C1R4" | C1 + R4 |
| Shaft "R2S3" | R2 + S3 |
| Shaft "R3S4" | R3 + S4 |
| R1 | R1 alone |
| C3 | C3 alone |

### Shift elements **[V]**

| Element | Type | Function |
|---|---|---|
| A | Brake | Holds S1/S2 |
| B | Brake | Holds R1 |
| C | Clutch | Joins input (C2) to R3/S4 |
| D | Clutch | Joins C3 to output (C4) |
| E | Clutch | Joins R2/S3 to R3/S4 |

### Engagement table and ratios

| Gear | Closed | Open | Ratio | Step |
|---|---|---|---|---|
| 1 | A B C | D E | 4.696 | — |
| 2 | A B E | C D | 3.130 | 1.500 |
| 3 | B C E | A D | 2.104 | 1.488 |
| 4 | B D E | A C | 1.667 | 1.262 |
| 5 | B C D | A E | 1.285 | 1.297 |
| 6 | C D E | A B | 1.000 | 1.285 |
| 7 | A C D | B E | 0.839 | 1.192 |
| 8 | A D E | B C | 0.667 | 1.259 |
| R | A B D | C E | −3.297 | — |

Ratios **[P]**, also reproduced exactly by the solver. Engagement **[V]**. Steps **[D]**.
Total span 7.043 **[P]**.

Single-step shifts (one element out, one in): 1→2 C→E · 2→3 A→C · 3→4 C→D · 4→5 E→C · 5→6 B→E · 6→7 E→A · 7→8 C→E. **[D]**

### Shaft speeds per gear **[D]**
(input = 1.000)

| Gear | S12 | R1 | C1R4 | R2S3 | R3S4 | C3 | Output |
|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.000 | 0.000 | 1.500 | 1.000 | 1.192 | 0.213 |
| 2 | 0.000 | 0.000 | 0.000 | 1.500 | 1.500 | 1.500 | 0.319 |
| 3 | 1.000 | 0.000 | 0.333 | 1.000 | 1.000 | 1.000 | 0.475 |
| 4 | 1.800 | 0.000 | 0.600 | 0.600 | 0.600 | 0.600 | 0.600 |
| 5 | 2.156 | 0.000 | 0.719 | 0.422 | 1.000 | 0.778 | 0.778 |
| 6 | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 |
| 7 | 0.000 | 1.865 | 1.244 | 1.500 | 1.000 | 1.192 | 1.192 |
| 8 | 0.000 | 2.250 | 1.500 | 1.500 | 1.500 | 1.500 | 1.500 |
| R | 0.000 | 0.000 | 0.000 | 1.500 | −1.424 | −0.303 | −0.303 |

### Slip across open elements **[D]**
(speed difference relative to input. Useful for drag-loss and shift-animation visuals.)

| Gear | Open element slip |
|---|---|
| 1 | D +0.979 · E +0.500 |
| 2 | C +0.500 · D +1.181 |
| 3 | A +1.000 · D +0.525 |
| 4 | A +1.800 · C −0.400 |
| 5 | A +2.156 · E −0.578 |
| 6 | A +1.000 · B +1.000 |
| 7 | B +1.865 · E +0.500 |
| 8 | B +2.250 · C +0.500 |
| R | C −2.424 · E +2.924 |

### Variant: 8HP45 (first generation, 2010)
Same structure, different tooth counts: GS1 48/96, GS2 48/96, GS3 60/96, GS4 28/104 **[P]**.
The solver reproduces all published ratios **[V]**: 4.714 · 3.143 · 2.106 · 1.667 · 1.285 · 1.000 · 0.839 · 0.667 · R −3.295.

### Other generations (ratios only, for possible future presets)
These rows came from a model summary of the Wikipedia table rather than verbatim text, and their tooth counts aren't confirmed. Treat as **unverified** until checked against the source.

| Generation / model | R | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| 2nd gen 8HP50 | −3.456 | 5.000 | 3.200 | 2.143 | 1.720 | 1.314 | 1.000 | 0.822 | 0.640 |
| 2nd gen 8HP95 | −3.478 | 5.000 | 3.200 | 2.143 | 1.720 | 1.313 | 1.000 | 0.823 | 0.640 |
| 3rd gen 8HP51 | −3.712 | 5.250 | 3.360 | 2.172 | 1.720 | 1.316 | 1.000 | 0.822 | 0.640 |
| 3rd gen 8HP76/II | −3.993 | 5.500 | 3.520 | 2.200 | 1.720 | 1.317 | 1.000 | 0.823 | 0.640 |

---

## 2. GM 4L60-E (Hydra-Matic 4-speed)

### Key facts
- 4 forward gears, 1 reverse. Rated 360 lb·ft (490 N·m). 133 lb without fluid. **[P]**
- 2 simple planetary gearsets, called **input** (front) and **reaction** (rear). 4 pinions per carrier. **[P]**
- 3rd gear is the failsafe (limp-home) gear. **[P]**
- Unlike the 8HP it uses a **band** and **one-way clutches** (forward sprag, lo/roller clutch). One-way clutches hold in one direction and freewheel in the other, so some shifts need only one element to apply.

### Gearset tooth counts

| Gearset | Sun | Ring | Ring/sun | Pinion (if unshifted) |
|---|---|---|---|---|
| Input (front) | 34 | 70 | 2.059 | 18 **[A]** |
| Reaction (rear) | 34 | 78 | 2.294 | 22 **[A]** |

The sun/ring counts are **[V]**: they are the commonly cited figures and reproduce all five published ratios exactly. The ATSG manual doesn't list tooth counts, so they still lack a primary source. Pinion counts are **[A]**, as for the 8HP.

### Permanent connections (shafts)

| Shaft | Members joined | Confidence |
|---|---|---|
| Input | Turbine shaft → input housing (holds the reverse input, overrun, forward and 3-4 clutches) | [P] |
| Output | Input carrier + reaction ring gear | Input carrier [P] (ATSG p. 51), reaction ring [V] |
| "Rc" | Input ring gear + reaction carrier | [P] (ATSG p. 51) |
| "Si" | Input sun gear | — |
| "Sr" | Reaction sun gear + sun gear shell | [P] (ATSG p. 50) |

### Shift elements **[V]**

| Element | Type | Function |
|---|---|---|
| Forward clutch + forward sprag | Multi-plate clutch in series with a one-way clutch | Drives input sun from input. The sprag freewheels if the sun runs faster than input |
| Overrun clutch | Multi-plate clutch | Bypasses the forward sprag so the sun is driven both ways (engine braking in manual ranges) |
| 3-4 clutch | Multi-plate clutch | Joins input to the input ring / reaction carrier (Rc) |
| Reverse input clutch | Multi-plate clutch | Joins input to the reaction sun shell (Sr) |
| 2-4 band | Band brake | Holds the reaction sun shell (Sr) |
| Lo/roller clutch | One-way clutch to the case | Stops Rc turning backwards. Freewheels forwards |
| Lo/rev clutch | Multi-plate brake | Holds Rc in both directions (reverse, park, manual 1) |

### Application chart **[P]** (ATSG p. 3, Figure 1)

| Range | Gear | Sol. A | Sol. B | 2-4 band | Rev. input | Overrun | Forward | Fwd sprag | 3-4 | Lo/roller | Lo/rev |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P | — | ON* | ON* | | | | | | | | Applied |
| R | — | ON* | ON* | | Applied | | | | | | Applied |
| N | — | ON* | ON* | | | | | | | | |
| D (OD) | 1 | ON | ON | | | | Applied | Holding | | Holding | |
| D (OD) | 2 | OFF | ON | Applied | | | Applied | Holding | | | |
| D (OD) | 3 | OFF | OFF | | | | Applied | Holding | Applied | | |
| D (OD) | 4 | ON | OFF | Applied | | | Applied | | Applied | | |
| D3 | 1 | ON | ON | | | Applied | Applied | Holding | | Holding | |
| D3 | 2 | OFF | ON | Applied | | Applied | Applied | Holding | | | |
| D3 | 3 | OFF | OFF | | | Applied | Applied | Holding | Applied | | |
| 2 | 1** | ON | ON | | | Applied | Applied | Holding | | Holding | |
| 2 | 2 | OFF | ON | Applied | | Applied | Applied | Holding | | | |
| 1 | 1 | ON | ON | | | Applied | Applied | Holding | | Holding | Applied |
| 1 | 2*** | OFF | ON | Applied | | Applied | Applied | Holding | | | |

\* Solenoid state in P/R/N depends on vehicle speed and doesn't affect operation.
\*\* Manual 2nd: 1st gear is electronically prevented under normal conditions.
\*\*\* Manual 1st: 2nd is only available above roughly 48–56 km/h (30–35 mph).

### Ratios

| Gear | Effective elements | Ratio | Step |
|---|---|---|---|
| 1 | Forward + sprag drive Si. Lo/roller holds Rc | 3.059 | — |
| 2 | Forward + sprag drive Si. 2-4 band holds Sr | 1.625 | 1.882 |
| 3 | Forward + sprag drive Si. 3-4 clutch drives Rc | 1.000 | 1.625 |
| 4 | 3-4 clutch drives Rc. 2-4 band holds Sr (sprag freewheels) | 0.696 | 1.437 |
| R | Reverse input drives Sr. Lo/rev holds Rc | −2.294 | — |

Ratios **[P]**, also reproduced exactly by the solver. Steps **[D]**. Total span 4.395 **[D]**.

### Shaft speeds per gear **[D]**
(input = 1.000)

| Gear | Si | Rc | Sr | Output |
|---|---|---|---|---|
| 1 | 1.000 | 0.000 | −0.750 | 0.327 |
| 2 | 1.000 | 0.429 | 0.000 | 0.615 |
| 3 | 1.000 | 1.000 | 1.000 | 1.000 |
| 4 | 2.333 | 1.000 | 0.000 | 1.436 |
| R | −1.333 | 0.000 | 1.000 | −0.436 |

One-way clutch behaviour **[D]**. In v1 the solver simply treats a one-way clutch as locked in the gears where the chart says "Holding" (shifts are instant and there's no coasting). These speeds are what the 3D view uses to show it **freewheeling** in the other gears:
- **2nd:** Rc turns forwards (+0.429), so the lo/roller clutch freewheels. That's why the 1→2 shift needs only the band to apply.
- **4th:** Si (+2.333) runs faster than input, so the forward sprag freewheels even though the forward clutch is still applied. That's why the 3→4 shift needs only the band to apply.

---

## 3. Suggested config shape (for Phase 0)

A sketch of how this data could be written as a config file for the solver. This is not final.

```jsonc
{
  "id": "zf-8hp70",
  "gearsets": [
    { "id": "GS1", "sun": 48, "ring": 96 },
    { "id": "GS2", "sun": 48, "ring": 96 },
    { "id": "GS3", "sun": 69, "ring": 111 },
    { "id": "GS4", "sun": 23, "ring": 85 }
  ],
  "shafts": {
    "input":  ["GS2.carrier"],
    "output": ["GS4.carrier"],
    "S12":    ["GS1.sun", "GS2.sun"],
    "C1R4":   ["GS1.carrier", "GS4.ring"],
    "R2S3":   ["GS2.ring", "GS3.sun"],
    "R3S4":   ["GS3.ring", "GS4.sun"],
    "R1":     ["GS1.ring"],
    "C3":     ["GS3.carrier"]
  },
  "elements": {
    "A": { "type": "brake",  "shaft": "S12" },
    "B": { "type": "brake",  "shaft": "R1" },
    "C": { "type": "clutch", "shafts": ["input", "R3S4"] },
    "D": { "type": "clutch", "shafts": ["C3", "output"] },
    "E": { "type": "clutch", "shafts": ["R2S3", "R3S4"] }
  },
  "gears": {
    "1": ["A","B","C"], "2": ["A","B","E"], "3": ["B","C","E"], "4": ["B","D","E"],
    "5": ["B","C","D"], "6": ["C","D","E"], "7": ["A","C","D"], "8": ["A","D","E"],
    "R": ["A","B","D"]
  },
  "expected": { "1": 4.696, "2": 3.130, "3": 2.104, "4": 1.667, "5": 1.285,
                "6": 1.000, "7": 0.839, "8": 0.667, "R": -3.297 }
}
```

For the 4L60-E (the v1 gearbox), keep the maths simple:
- A **band** is a brake in the maths. It only needs a different `display` value so it's drawn and explained as a band.
- A **one-way clutch** (forward sprag, lo/roller) is listed as a normal locking element in the gears where the ATSG chart says "Holding". No direction logic is needed in v1.
- The forward clutch and forward sprag act in series, so in the maths they're one element: "input drives Si", engaged in gears 1–3.

Because the 8HP70 is the most demanding config, the Phase 0 tests should still cover it alongside the 4L60-E, even though its 3D scene comes after v1.

---

## Sources

- ZF 8HP: ratios, tooth counts, shift elements: https://en.wikipedia.org/wiki/ZF_8HP_transmission
- GM 4L60-E: ratios, solenoid pattern, rating, pinion count: https://en.wikipedia.org/wiki/GM_4L60-E_transmission · https://www.dieselhub.com/trans/4l60e.html
- GM 4L60-E: application chart (p. 3), planetary layout (pp. 50–51): Automatic Transmission Service Group (ATSG), *THM 4L60-E* technical service manual, © ATSG 1999. Only facts are used from it; no drawings or text are reproduced.
- Verification: all **[V]** and **[D]** values were produced by a small linear solver applying the Willis equation to the data above (see PLAN.md, section 5).
