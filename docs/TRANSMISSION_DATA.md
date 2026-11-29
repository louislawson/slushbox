# Transmission Reference Data

Reference data for the four transmissions Slushbox models, the **GM 4L60-E** (v1, default), the **ZF 8HP70** (v1.1), the **ZF 6HP26** (v1.5, section 5) and the **GM TH350** (v1.7, section 6), and for the vehicles they sit in (section 3). This file is the source of truth for the simulation's transmission configs, truck settings and the expected values in their tests.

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

### Engine braking by lever position **[D]**
Read from the application chart above: engine braking needs a drive path with no one-way clutch in it.

| Lever | Engine-braking gears | Freewheels |
|---|---|---|
| D | 4th | 1st (lo/roller), 2nd and 3rd (forward sprag) |
| 3 | 2nd, 3rd (overrun clutch bypasses the sprag) | 1st (lo/roller) |
| 2 | 2nd (starts in 2nd) | — |
| 1 | 1st (lo/rev holds the carrier both ways) | — |

The ZF 8HP has no one-way clutches, so it engine-brakes in every gear.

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

## 3. Trucks

Each truck is one settings object in `src/sim/trucks/`. Gear ratios and engaged elements come from sections 1, 2, 5 and 6. Converter, friction, inertia and drag numbers are representative **[A]**, and every vehicle uses the same converter.

### 1993 Chevrolet C1500 (5.7 L L05, 4L60-E)

| Item | Value | Label |
|---|---|---|
| Engine | 5.7 L V8 (L05); torque curve peaking at 407 N·m (300 lb-ft) at 2,800 rpm | [A] |
| Idle / rev limit | 650 / 5,200 rpm | [A] |
| Mass | 2,000 kg | [A] |
| Axle ratio | 3.42 (the ATSG chart row) | [P] |
| Tyre radius | 0.36 m | [A] |
| Shift points | ATSG 1993 shift speed chart, 5.7 L / C10 body / 3.42 axle (p. 8); harder-throttle downshifts at ¾ of the upshift speed | [P] / [A] |
| Lock-up | 3rd and 4th, on at 55 km/h and up to 35% throttle once the turbine reaches 80% of engine speed; off below 45 km/h or above 55% throttle | [A] |
| Fuel model | Efficiency 0.33, loss torque 92 + 0.006 × rpm N·m | [A] |
| EPA highway figure | 17 US mpg (1992 C1500 2WD, 5.7 L, automatic 4-speed; the 1993 listing wasn't found) | [P] |
| Result | 17.0 US mpg (13.8 L/100 km) at a steady 100 km/h, 1,755 rpm in 4th, locked up | [D] |

The ATSG chart row says "C10": that's GM's body code. The 1988-on trucks were sold as the C1500.

### 2013 Ram 1500 (5.7 L Hemi, ZF 8HP70)

| Item | Value | Label |
|---|---|---|
| Transmission | ZF 8HP70 with the 5.7 L Hemi in the 2013 Ram 1500 | [P] |
| Engine | 395 hp at 5,600 rpm, 407 lb-ft (552 N·m) at 3,950 rpm | [P] |
| Torque curve | Shaped round those two points | [A] |
| Idle / rev limit | 600 / 5,800 rpm | [A] |
| Mass | 2,400 kg (crew cab 2WD: 5,235–5,302 lb) | [P] |
| Axle ratio | 3.21 (not confirmed) | [A] |
| Tyre radius | 0.40 m | [A] |
| Drag | The same as the 1993 truck, so the comparison is about engine and gearbox | [A] |
| Shift points | Hand-picked (ZF publishes no chart): up when the gearbox input reaches 1,250 / 1,700 / 3,000 / 5,300 rpm at 10 / 30 / 60 / 100% throttle; down at light throttle when it falls to 800 rpm. A kickdown can skip gears | [A] |
| Lock-up | From 2nd gear, on at 20 km/h and up to 35% throttle once the turbine reaches half engine speed; off below 15 km/h or above 55% throttle. ZF says its lock-up clutch "can be applied very early on" | [A] |
| Fuel model | Efficiency 0.36, loss torque 81 + 0.006 × rpm N·m | [A] |
| EPA highway figure | 21 US mpg (2013 2WD 5.7 L 8-speed, from a copy of the EPA data); 22 for the 2014 model on fueleconomy.gov | [P] |
| Results | 21.0 US mpg (11.2 L/100 km) at a steady 100 km/h, 1,419 rpm in 8th, locked up. 0–100 km/h in about 6.9 s. Stall speed about 2,300 rpm. Flooring it from cruise kicks down 8 → 4 | [D] |

### 2005 BMW 545i (4.4 L N62 V8, ZF 6HP26)

| Item | Value | Label |
|---|---|---|
| Transmission | ZF 6HP26 in the 545i (the 525i and 530i mostly used the 6HP19) | [P] |
| Engine | 245 kW (333 PS) at 6,100 rpm, 450 N·m at 3,600 rpm | [P] |
| Torque curve | Shaped round those two points | [A] |
| Idle / rev limit | 650 / 6,500 rpm | [A] |
| Mass | 1,700 kg (automatic) | [P] |
| Final drive | 3.38 (automatic) | [P] |
| Tyre radius | 0.33 m (245/45 R17) | [A] |
| Drag area | 0.63 m² (Cd about 0.28 × about 2.25 m²); a car, so its fuel can't be compared directly with the trucks' | [A] |
| Shift points | Hand-picked like the 8HP's: up at a gearbox input of 1,300 / 1,900 / 3,600 / 6,100 rpm at 10 / 30 / 60 / 100% throttle; down at light throttle at 700 rpm | [A] |
| Lock-up | On/off stand-in for the real slip control: from 2nd above 30 km/h at light throttle, off below 20 km/h or near full throttle | [A] |
| Fuel model | Efficiency 0.34, loss torque 82 + 0.006 × rpm N·m | [A] |
| EPA highway figure | 22 US mpg (2005 545i automatic, from copies of the EPA data; another record gives 24, probably the SMG) | [P] |
| Results | 22.1 US mpg (10.7 L/100 km) at a steady 100 km/h, 1,878 rpm in 6th, locked up. 0–100 km/h in about 5.7 s. Stall speed about 2,050 rpm. Kicks down 6 → 3 | [D] |

### 1973 Chevrolet C10 (350 V8, TH350)

| Item | Value | Label |
|---|---|---|
| Transmission | Turbo-Hydramatic 350, offered in the 1973 C10 | [P] |
| Engine | 350 cu in (5.7 L) four-barrel V8 (LS9): 155 hp at 4,000 rpm, 255 lb-ft (346 N·m) at 2,400 rpm, SAE net, as in the 1973 sales brochure (quoted by secondary sources; the rpm figures are from the 1973 Blazer with the same engine) | [P] |
| Torque curve | Shaped round those two points | [A] |
| Idle / rev limit | 600 / 4,600 rpm (no limiter; about where it runs out of breath) | [A] |
| Mass | 1,800 kg: curb weights ran from 3,234 lb (short chassis and cab) to 3,836 lb (long Step-Side), plus a driver | [P] / [A] |
| Axle ratio | 3.07, a common highway ratio for these trucks (a 1978 C10 table lists it; the 1973 options weren't found) | [A] |
| Tyre radius | 0.35 m (G78-15) | [A] |
| Drag | The same as the other trucks | [A] |
| Shift points | Hand-picked like the 8HP's: up at a gearbox input of 1,500 / 2,200 / 3,400 / 4,200 rpm at 10 / 30 / 60 / 100% throttle; down at light throttle at 750 rpm | [A] |
| Lock-up | None: GM added a lock-up converter to the TH350 only around 1980–81 (the TH350-C) | [P] |
| Fuel model | Efficiency 0.30, loss torque 95 + 0.007 × rpm N·m | [A] |
| Fuel figure | No official figure: EPA ratings for pickups began later. Tuned to a representative period figure of about 12–13 US mpg at 100 km/h | [A] |
| Results | 12.2 US mpg (19.3 L/100 km) at a steady 100 km/h, 2,480 rpm in 3rd, the converter still slipping. 0–100 km/h in about 11.4 s. Stall speed about 1,850 rpm | [D] |

---

## 4. Suggested config shape (for Phase 0)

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

Because the 8HP70 is the most demanding config, the Phase 0 tests should still cover it alongside the 4L60-E, even though its 3D scene comes in v1.1.

---

## 5. ZF 6HP26 (Lepelletier 6-speed)

### Key facts **[P]** (ATSG *ZF6HP26 Technical Service Information*, 2008)
- 6 forward gears, 1 reverse. Torque converter with lock-up.
- 3 driving clutches (A, B, E) and 2 brakes (C, D): two applied in every gear.
- A Lepelletier gear train: a simple front gearset feeding a Ravigneaux set.
- No freewheel devices: every shift is clutch-to-clutch, so every gear engine-brakes.
- Lock-up is slip-controlled from 2nd to 6th, fully applied in any gear from 80 km/h, released below 20 km/h or at full load.

### Gearsets
| Gearset | Sun | Ring | Notes | Label |
|---|---|---|---|---|
| Front (simple) | 37 | 71 | Sun held by the case; planets 17 if standard | [V] / [A] |
| Ravigneaux, long-pinion half (simple) | 38 (large sun, #2) | 85 | Long pinions not a standard gear (would need 23.5 teeth) | [V] |
| Ravigneaux, short-pinion half (double-pinion) | 31 (small sun, #3) | 85 | Short pinions mesh the long ones | [V] |

Tooth counts are from Wikipedia's 6HP table; they reproduce every published ratio exactly, hence **[V]**. The Ravigneaux is modelled as two gearsets sharing one ring and one carrier. A double-pinion set obeys s·ωS − r·ωR = (s − r)·ωC.

### Permanent connections (shafts) **[P]**
| Shaft | Members joined |
|---|---|
| Input | Front ring (through the E clutch drum) |
| S1 | Front sun, held by the case |
| C1 | Front carrier: the A and B clutch drums |
| S2 | Large Ravigneaux sun (#2) |
| S3 | Small Ravigneaux sun (#3) |
| C2 | Ravigneaux carrier (long and short pinions) |
| Output | Ravigneaux ring |

### Shift elements **[P]**
| Element | Type | Function |
|---|---|---|
| A | Clutch | Joins C1 (reduced speed) to the small sun S3 |
| B | Clutch | Joins C1 to the large sun S2 |
| E | Clutch | Joins the input to the Ravigneaux carrier C2 |
| C | Brake | Holds the large sun S2 |
| D | Brake | Holds the Ravigneaux carrier C2 |

### Engagement and ratios **[P]**
| Gear | Applied | Ratio |
|---|---|---|
| 1 | A D | 4.171 |
| 2 | A C | 2.340 |
| 3 | A B | 1.521 |
| 4 | A E | 1.143 |
| 5 | B E | 0.867 |
| 6 | C E | 0.691 |
| R | B D | −3.403 |

The front carrier always turns at 71/108 = 0.657 of input speed **[D]**, which is why 3rd (both suns at that speed, the Ravigneaux locked as one block) is 1.521 rather than 1:1. In 6th the front set carries no load **[D]**.

---

## 6. GM Turbo-Hydramatic 350 (Simpson 3-speed)

### Key facts
- 3 forward gears, 1 reverse; introduced for 1969, used in Chevrolet and GMC pickups until 1986 **[P]**.
- No lock-up clutch until the TH350-C of about 1980–81 **[P]**.
- A Simpson gearset: two simple gearsets sharing one sun. The forward clutch drives the front ring, the direct clutch drives the sun, the front carrier and rear ring are joined to the output, and the rear carrier is held for 1st and Reverse **[P]** (Ate Up With Motor, *Secrets of the Simpson Gearset*).

### Gearsets **[V]**
| Gearset | Sun | Ring | Notes |
|---|---|---|---|
| Front | 34 | 66 | Planets 16 if standard **[A]** |
| Rear | 34 | 66 | The same sun |

No source gave tooth counts; these reproduce the three published forward ratios, hence **[V]**.

### Permanent connections (shafts)
| Shaft | Members joined |
|---|---|
| Input | Forward and direct clutch drums |
| ringF | Front ring |
| sun | Front and rear sun (one part) |
| Output | Front carrier and rear ring |
| carrierR | Rear carrier |

### Shift elements **[P]**
| Element | Type | Function |
|---|---|---|
| Forward clutch | Clutch | Joins the input to the front ring, in every forward gear |
| Direct clutch | Clutch | Joins the input to the sun (3rd and Reverse) |
| Intermediate clutch + sprag | One-way brake | The clutch holds the sprag's outer race; the sprag stops the sun turning backwards (2nd) |
| Intermediate overrun band | Band (brake) | Holds the sun both ways, in manual 2 only (engine braking in 2nd) |
| Low and reverse clutch | Brake | Holds the rear carrier (Manual Low and Reverse) |
| Low roller clutch | One-way brake | Stops the rear carrier turning backwards (1st) |

### Application chart **[P]** (TransGo *THM 350/350C General Reference Data*)
| Range | Gear | Applied or holding | Overrunning |
|---|---|---|---|
| P, N | | Nothing (Park is the pawl) | |
| R | | Direct clutch, low and reverse clutch | |
| D | 1st | Forward clutch, low roller | |
| D | 2nd | Forward clutch, intermediate clutch + sprag | Low roller |
| D | 3rd | Forward clutch, direct clutch (intermediate clutch applied but ineffective) | Sprag, low roller |
| 2 | 1st | As D 1st | |
| 2 | 2nd | As D 2nd, plus the overrun band | Low roller |
| 1 | 1st | Forward clutch, low roller, low and reverse clutch | |

So in D only 3rd engine-brakes: 1st freewheels on the low roller and 2nd on the sprag **[D]**. 2nd in 1 (while it waits to step down) isn't listed; it keeps the band as in 2 **[A]**.

### Ratios
| Gear | Applied | Ratio (tooth counts) | Published | Label |
|---|---|---|---|---|
| 1 | Forward + low roller | (34 + 66 + 66) / 66 = 2.515 | 2.52 | [V] |
| 2 | Forward + intermediate | (34 + 66) / 66 = 1.515 | 1.52 | [V] |
| 3 | Forward + direct | 1.000 | 1.00 | [V] |
| R | Direct + low and reverse | −66 / 34 = −1.941 | 2.07, also quoted as 1.93 or 1.94 | [D] |

The reverse figure that's most often published (2.07) doesn't fit the tooth counts that give every forward ratio; 1.94 is used.

---

## Sources

- ZF 8HP: ratios, tooth counts, shift elements: https://en.wikipedia.org/wiki/ZF_8HP_transmission
- GM 4L60-E: ratios, solenoid pattern, rating, pinion count: https://en.wikipedia.org/wiki/GM_4L60-E_transmission · https://www.dieselhub.com/trans/4l60e.html
- GM 4L60-E: application chart (p. 3), planetary layout (pp. 50–51): Automatic Transmission Service Group (ATSG), *THM 4L60-E* technical service manual, © ATSG 1999. Only facts are used from it; no drawings or text are reproduced.
- 2013 Ram 1500 with the 8HP70 and 5.7 L Hemi: Chrysler press material, https://media.stellantisnorthamerica.com/pdf.do?id=12166
- 5.7 L Hemi output and the 8-speed's ratios: Ram 1500 specifications (Canada), https://www.ramtruck.ca/en_dir/pdf/specifications/1500.pdf
- 2013 Ram 1500 weights: J.D. Power specifications, https://www.jdpower.com/cars/2013/ram/ram-1500-pickup-v8/crew-cab-slt-2wd/specs
- EPA fuel economy: 1992 C1500 2WD 5.7 L automatic, https://www.fueleconomy.gov/FEG/noframes/9234.shtml · 2014 Ram 1500 2WD 5.7 L 8-speed, https://www.fueleconomy.gov/feg/bymake/Ram2014.shtml · 2013 Ram 1500 2WD (copy of EPA data), https://mpgbuddy.com/cars/ram/1500-2wd/2013
- ZF lock-up ("can be applied very early on"): https://www.zf.com/products/en/cars/products_65854.html
- ZF 8HP fuel saving at launch (about 6% against ZF's second-generation 6-speed): SEMA eNews, 2007, https://sema.org/news-media/enews/2007/20/8-speed-automatic-transmission-makes-its-debut
- Willans-line fuel model: Ford, FISITA 2014 paper F2014-CET-140, https://go.fisita.com/store/papers/FISITA2014/F2014-CET-140
- ZF 6HP26: gear train, clutch application, lock-up: Automatic Transmission Service Group (ATSG), *ZF6HP26 Technical Service Information* (© ATSG 2008). Only facts are used; no drawings or text are reproduced. Ratios and tooth counts: https://en.wikipedia.org/wiki/ZF_6HP_transmission
- 2005 BMW 545i: final drive and transmission, BMW Group press technical data, https://www.press.bmwgroup.com/africa-dom-easteurope/article/attachment/T0050535EN/74395 · engine output, https://www.auto-data.net/en/bmw-5-series-e60-545i-333hp-automatic-21200 · weight, BMW 2005 5 Series brochure · EPA figures (copies of EPA data), https://mpgbuddy.com/cars/bmw/545i/2005 · https://driveclean.ca.gov/taxonomy/term/35454
- GM TH350: ratios, lock-up history: https://en.wikipedia.org/wiki/Turbo-Hydramatic · https://www.dieselhub.com/transmission/th350.html · application chart: TransGo, *THM 350/350C General Reference Data*, https://files.transgo.com/GM350unit.pdf (facts only) · Simpson layout: https://ateupwithmotor.com/terms-technology-definitions/simpson-gearset/2/
- 1973 Chevrolet C10: engine output, https://barnfinds.com/upgraded-v8-1973-chevrolet-c10-cheyenne-pickup/ · https://aldanamerican.com/blog/1973-a-new-generation-of-chevy-trucks-and-their-first-dually/ · rpm figures, https://www.automobile-catalog.com/car/1973/121445/chevrolet_blazer_k_hardtop_350_v-8_4-speed.html · curb weights, https://itstillruns.com/1973-chevy-c10-truck-specs-7560690.html
- Verification: all **[V]** and **[D]** values were produced by a small linear solver applying the Willis equation to the data above (see PLAN.md, section 5).
