# QATRA SENSE — Phase 1 Technical Audit Report

## 1. Original Workspace Inventory (`viewer_source/`)
- `index.html` (5,065 bytes) — Viewer shell, 5 presentation modes, left/right sidebars, bottom bar.
- `app.js` (34,019 bytes) — Three.js r128 runtime, procedural PMREM environment, GLB + embedded fallback loader, raycast selection, exploded view, lid animation.
- `style.css` (15,198 bytes) — Dark graphite/cyan stylesheet with duplicated override block appended at the bottom.
- `qatra_sense.glb` (4,596,444 bytes) — glTF 2.0 binary with 22 named root nodes, 22 meshes, 95,462 triangles.
- `model_data.js` (4,584,628 bytes) — Base64 embedded geometry fallback matching the 22 GLB nodes.
- `libs/` — Local `three.min.js`, `GLTFLoader.js`, `OrbitControls.js` (offline-ready).
- `package.json` & `README.md`.
- **Missing:** No native FreeCAD `.FCStd`, `.step`, or placement config files exist in the workspace.

## 2. Issues Found in Original Implementation & Fixes Applied

| ID | Category | Issue Found in `viewer_source/` | Resolution in `QATRA_SENSE_FINAL/` |
|---|---|---|---|
| A1 | Rendering / Grounding | `ground.position.z = bb.min.z - modelCenter.z - 95` placed the floor **95 mm below** the pipe supports (`z=0`), making the unit float in mid-air. | Set `ground.position.z = bb.min.z - modelCenter.z` (exact CAD `z=0` plane) and added a soft radial contact shadow plane directly beneath the supports. |
| A2 | Rendering / Floor | `grid`, `halo`, and `ring` were constructed then permanently forced `visible = false` in both `buildGroups()` and `animate()`. | Wired them to a dedicated `Floor` overlay toggle button, enabled by default with subtle industrial styling. |
| A3 | Interactions / Labels | `updateLabels()` gated labels on `labelsVisible && curExp > 0.15`, so labels never appeared in `Electronics` or `Hydraulics` modes despite `labels: true`. | Updated `shouldShowLabel()` to display context-appropriate labels whenever `Labels` is enabled, with overlap avoidance. |
| A4 | Camera / Fit Modes | `MODES` defined `fit: 'enclosure'` and `fit: 'hydraulics'`, but `setMode()` ignored `spec.fit`. | Implemented `boundsForFit(fitTarget)` so `Electronics`, `Hydraulics`, and component focus frame the intended sub-assembly. |
| A5 | Performance / Controls | `fitCamera()` destroyed and recreated a brand-new `OrbitControls` instance on every view button click. | Reused the existing `OrbitControls` instance during camera transitions; recreate only on Perspective ↔ Orthographic switch. |
| A6 | Presentation Modes | Missing **Technical Inspection** mode required by specification. | Added `Inspection` mode (lid open + X-ray shell + dimensions + labels). |
| A7 | Explorer UX | No search/filter input, no focus-on-part action button, no empty-search feedback. | Added live search filter, hover focus button, SVG visibility toggle, and filtered count badge. |
| A8 | Inspection Panel | Missing exact GLB node ID, mesh triangle/vertex stats, bounding-box volume, CAD tag color, and quick Focus/Isolate/Hide actions. | Upgraded inspection card with verified GLB metadata and action bar while preserving honest material disclaimers. |
| A9 | HTML / Quality | Invalid empty `<link rel="preconnect" href="">` in `index.html`; duplicate CSS rules; no `disposeScene()` cleanup. | Removed invalid tag, consolidated clean industrial CSS, added `disposeScene()` on `beforeunload`, keyboard shortcuts, and `Reset Assembly` button. |
| A10 | Documentation / Specs | `Enclosure_Body` (`223.0 × 173.0 × 92.0 mm`) differed from the hardcoded `220 × 160 × 92 mm` spec row; 5 mm gap between `Standoffs` and `Mounting_Plate`. | Documented both accurately without modifying original CAD geometry. |
