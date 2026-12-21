# QATRA SENSE — Validation Report

**Date:** 2026-12-21  
**Target:** `QATRA_SENSE_FINAL/`  
**Original Backup:** `viewer_source/` (untouched)

## 1. Automated Verification Executed

| # | Check | Method | Result | Details |
|---:|---|---|---|---|
| 1 | JavaScript syntax | `node --check materials.js` & `node --check app.js` | **PASS** | Zero syntax errors in both modules. |
| 2 | Required local files | File existence & byte size check | **PASS** | `index.html`, `style.css`, `materials.js`, `app.js`, `model_data.js`, `models/qatra_sense.glb`, `libraries/*`, docs. |
| 3 | Offline / zero-CDN check | Regex scan for `http://` / `https://` | **PASS** | Zero external URLs; 100% locally bundled procedural textures & libraries. |
| 4 | GLB binary integrity | SHA-256 hash comparison vs `viewer_source/qatra_sense.glb` | **PASS** | Identical: `AA3B34265EF77160A006A361BAEFC2A7B9B3F408639A808671FE5C2B0C1B83A2`. |
| 5 | Component name preservation | GLB JSON parse vs `app.js` | **PASS** | All **22 / 22** GLB node names preserved. |
| 6 | CAD placement & collision audit | Python bounding-box & cavity check | **PASS** | All 9 internal modules inside enclosure cavity; 0 pairwise AABB collisions; 2 CAD anomalies documented in [collision_clearance_report.md](documentation/collision_clearance_report.md). |
| 7 | Local HTTP serving | Python `ThreadingHTTPServer` smoke test | **PASS** | All runtime endpoints served `HTTP 200`. |
| 8 | Live WebGL visual captures | Headless Chrome + SwiftShader (`1440×900`) | **PASS** | Screenshots saved in `documentation/screenshots/` and visually inspected: `external_assembly.png`, `internal_inspection.png`, `hydraulic_inspection.png`, `exploded_view.png`, `xray_inspection.png`. |

## 2. Visual Verification Results

- **`external_assembly.png`:** Deep matte graphite enclosure, brushed stainless mounting brackets & pipes, warm forged brass motorized valve body + deep navy actuator, matte black flow sensor, crisp studio floor grounding & contact shadow.
- **`internal_inspection.png`:** Lid hidden cleanly; all 9 internal modules clearly distinguishable inside the enclosure with realistic FR4 green PCBs, traces, silver RF shields, blue opto relay housing, metallic MicroSD cage, brushed aluminium mounting plate, and `3S Li-ion PACK` wrap label.
- **`hydraulic_inspection.png`:** Front view of external hydraulic loop with clear component labels, golden brass valve, brushed steel pipes/pressure sensor, and grounded pedestal supports.
- **`exploded_view.png`:** Lid hinged open and lifted; all 22 parts separated cleanly into logical electronic and hydraulic layers; studio floor dynamically tracks lowest separated layer.
- **`xray_inspection.png`:** Semi-transparent enclosure revealing internal assembly with crisp CAD envelope dimensions.

## 3. Remaining Interactive Manual Checks
Interactive drag/scroll/click feel on the target user's GPU browser cannot be fully simulated by static headless captures. Confirm:
1. Smooth orbit/zoom/pan frame rate on target GPU.
2. Live click-selection & hover highlighting across individual components.
3. Repeated `Open Lid` / `Close Lid` toggle smoothness.
4. Dragging the Exploded View slider smoothly from `0%` to `100%` and back.
5. `Reset Assembly` and keyboard shortcuts (`R`, `L`, `E`, `Space`, `Esc`).
6. Offline reload (`http://localhost:8080` with network disconnected).
