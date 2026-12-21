# QATRA SENSE — Collision, Clearance & Placement Report

**Source Verified:** `models/qatra_sense.glb` (untouched original CAD export, SHA-256 `AA3B3426...C1B83A2`).  
**Units:** Millimeters (mm), Z-up engineering coordinate system.

## 1. Executive Summary

- **ALL 9 internal electronic modules are already physically inside the sealed enclosure cavity** (`X: [3, 217]`, `Y: [133, 287]`, `Z: [143, 226]`) and seated squarely on the top face of `Mounting_Plate` (`Z = 155.0 mm`).
- **ZERO pairwise AABB collisions** exist among the 9 internal electronic modules.
- **Lid closure clearance:** All internal modules clear the underside of `Enclosure_Lid` (`Z = 226.0 mm`) by **30.0 mm to 68.0 mm**.
- **Two-assembly separation:** All hydraulic components (`FlowSensor`, `PressureSensor`, `MotorizedValve`, `Pipes`, `Supports`, `FlowArrows`) sit strictly **outside** the sealed electronic enclosure (`Z: [0.0, 122.0]`, `Y: [16.0, 70.0]`).
- **No forced geometry relocation was performed** — preserving original CAD coordinates and dimensions untouched.

## 2. Internal Electronic Assembly Clearance Matrix

Reference: `Enclosure_Body` outer `X[0, 223] Y[117, 290] Z[140, 232]`, estimated inner cavity `X[3, 217] Y[133, 287] Z[143, 226]`, `Mounting_Plate` top `Z = 155.0 mm`, `Enclosure_Lid` bottom `Z = 226.0 mm`.

| Component | X Range (mm) | Y Range (mm) | Z Range (mm) | Gap to Plate (mm) | Clearance to Lid (mm) | Nearest Neighbor XY Gap | Status |
|---|---|---|---|---:|---:|---|---|
| `Mounting_Plate` | `8.0 – 212.0` | `138.0 – 282.0` | `153.0 – 155.0` | Base | `71.0` | — | OK (inside cavity) |
| `ESP32` | `90.0 – 153.0` | `214.0 – 242.0` | `155.0 – 160.3` | `0.0` | `65.7` | `4.0 mm` (`DCDC`) | OK |
| `Main_PCB` | `95.0 – 175.0` | `144.0 – 204.0` | `155.0 – 168.6` | `0.0` | `57.4` | `9.0 mm` (`Battery`) | OK |
| `MicroSD` | `165.0 – 195.0` | `256.0 – 280.0` | `155.0 – 158.0` | `0.0` | `68.0` | `2.0 mm` (`GSM`) | OK (tight) |
| `GSM` | `160.0 – 210.0` | `214.0 – 254.0` | `155.0 – 167.0` | `0.0` | `59.0` | `2.0 mm` (`MicroSD`/`DCDC`) | OK (tight) |
| `Relay` | `15.0 – 67.0` | `230.0 – 273.0` | `155.0 – 196.0` | `0.0` | `30.0` | `2.0 mm` (`BMS`) | OK (tightest Z) |
| `DCDC` | `106.0 – 158.0` | `246.0 – 281.0` | `155.0 – 182.0` | `0.0` | `44.0` | `2.0 mm` (`GSM`) | OK (tight) |
| `Battery` | `15.0 – 86.0` | `142.0 – 206.0` | `155.0 – 185.0` | `0.0` | `41.0` | `2.0 mm` (`BMS`) | OK (tight) |
| `BMS` | `15.0 – 57.0` | `208.0 – 228.0` | `155.0 – 163.0` | `0.0` | `63.0` | `2.0 mm` (`Battery`/`Relay`) | OK (tight) |
| `Connectors` | `195.0 – 203.0` | `150.0 – 182.0` | `155.0 – 163.0` | `0.0` | `63.0` | `20.0 mm` (`Main_PCB`) | OK |
| `Standoffs` | `11.0 – 209.0` | `141.0 – 279.0` | `143.0 – 148.0` | **`-5.0 mm gap`** | `78.0` | — | **Conflict flagged** |

## 3. External Hydraulic Assembly Verification

| Component | X Range (mm) | Y Range (mm) | Z Range (mm) | Enclosure Overlap | Status |
|---|---|---|---|---|---|
| `FlowSensor` | `-3.0 – 83.0` | `17.0 – 69.0` | `31.0 – 101.0` | None | External OK |
| `PressureSensor` | `121.0 – 139.0` | `41.0 – 59.0` | `64.0 – 122.0` | None | External OK |
| `MotorizedValve` | `160.0 – 240.0` | `16.0 – 70.0` | `32.0 – 116.0` | None | External OK |
| `Pipes` | `-26.0 – 268.0` | `36.0 – 64.0` | `36.0 – 72.0` | None | External OK |
| `Supports` | `10.0 – 232.5` | `40.0 – 60.0` | `0.0 – 30.0` | None | Grounded at `Z = 0.0` |
| `FlowArrows` | `98.0 – 256.0` | `44.0 – 56.0` | `44.0 – 56.0` | None | Annotation only |
| `Cables` | `37.5 – 185.0` | `25.1 – 130.0` | `59.4 – 203.0` | Enters front gland bosses (`Y = 117..130`) | **See Anomaly #2** |

## 4. Documented CAD Anomalies & Recommended Mechanical Actions

1. **Standoffs-to-Mounting-Plate Vertical Gap (5.0 mm):**
   - `Standoffs` top = `Z: 148.0 mm`; `Mounting_Plate` bottom = `Z: 153.0 mm`.
   - *Recommendation:* Extend standoff bosses by `5.0 mm` (to `10.0 mm` total height) in the native FreeCAD source so the mounting plate physically rests on its standoffs.
2. **Dangling Left Cable Stub (`Cables` mesh):**
   - A horizontal cable segment spans `X: [37.5, 42.5]`, `Y: [33.0, 81.4]`, `Z: [197.5, 202.5]` — floating **96.5 mm above** `FlowSensor` (`Z_max = 101.0 mm`) with no downward drop to the flow sensor connector.
   - *Recommendation:* Re-route that cable sweep in FreeCAD to terminate cleanly at the `FlowSensor` top harness connector.
3. **Tight 2.0 mm Inter-Module Clearances:**
   - `MicroSD` ↔ `GSM`, `DCDC` ↔ `GSM`, `Relay` ↔ `BMS`, and `Battery` ↔ `BMS` have **2.0 mm** XY clearance.
   - *Recommendation:* Verify wire bend radius, heat dissipation (especially `DCDC` / `GSM`), and tool access during final FreeCAD DFM review. Consider widening the enclosure or slightly shifting `DCDC`/`MicroSD` by `3–5 mm`.
4. **Enclosure Body vs Nominal Size:**
   - Hardcoded spec references `220 × 160 × 92 mm` (lid footprint). Actual `Enclosure_Body` GLB bounds are **`223.0 × 173.0 × 92.0 mm`** including external cable-entry pads (`Y = 117..130`) and side charge-port boss (`X = 220..223`).
