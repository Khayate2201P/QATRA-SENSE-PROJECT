# QATRA SENSE — Final Interactive 3D Product Viewer

Production-refined interactive Three.js industrial 3D presentation for the **QATRA SENSE** electronic and hydraulic monitoring assembly. All dependencies (`three.min.js`, `GLTFLoader.js`, `OrbitControls.js`) and 3D assets (`models/qatra_sense.glb`, `model_data.js`) are bundled locally — no internet connection or CDN is required at runtime.

## Project Structure

```
QATRA_SENSE_FINAL/
├── index.html                    # Main application layout & UI shell
├── app.js                        # Three.js engine, interactions & presentation runtime
├── materials.js                  # Procedural PBR textures, multi-material & creased normals
├── style.css                     # Industrial graphite/navy design system
├── model_data.js                 # Embedded CAD geometry fallback (22 groups)
├── assets/                       # Reserved for future local icons/textures
├── models/
│   └── qatra_sense.glb           # Preserved original GLB export (22 named meshes, 95,462 tris)
├── libraries/
│   ├── three.min.js              # Local Three.js (r128)
│   ├── GLTFLoader.js             # Local glTF 2.0 loader
│   └── OrbitControls.js          # Local orbit camera controller
├── documentation/
│   ├── audit_report.md           # Technical audit of original viewer_source & GLB
│   ├── collision_clearance_report.md # CAD placement, clearance & anomaly report
│   ├── component_inventory.md    # Verified 22-node CAD bounding box & mesh inventory
│   └── screenshots/              # Verified WebGL renders of all 5 modes
├── validation_report.md          # Test execution results & engineering checklist
└── README.md                     # This guide
```

The original source project remains untouched in `../viewer_source/` as a protected backup.

## How to Run Locally (Windows / macOS / Linux)

Because browsers restrict loading local binary `.glb` files over `file://`, serve `QATRA_SENSE_FINAL/` with a lightweight local HTTP server:

```powershell
cd QATRA_SENSE_FINAL
python -m http.server 8080
```
*(Or use `py -m http.server 8080` on Windows if `python` is not on PATH.)*

Open **`http://localhost:8080`** in Chrome, Edge, or Firefox.

> **Fallback behavior:** If `models/qatra_sense.glb` cannot be fetched (for example, if opened directly from disk), the viewer automatically falls back to the embedded geometry in `model_data.js`.

## Interactive Controls

| Control | Action |
|---|---|
| **Left drag / Scroll / Right drag** | Orbit / Zoom / Pan camera |
| **Click component** | Select & inspect verified CAD properties |
| **Double-click in Explorer** | Isolate component and focus camera |
| **Search box (left panel)** | Filter 22 components by name, ID, category, or description |
| **Presentation modes (top bar)** | `Assembly`, `Internal` (lid hidden), `Hydraulic`, `Exploded`, `X-Ray`, `360°` |
| **Camera presets (viewport top)** | `ISO`, `FRONT`, `REAR`, `LEFT`, `RIGHT`, `TOP`, `BOT` + `Persp/Ortho` |
| **Overlays (viewport right)** | `Labels`, `Dims` (CAD bounding boxes), `Floor` (reference grid & ring) |
| **Exploded View slider** | Smoothly separate components `0%` → `100%` (chips: `0%`, `50%`, `100%`) |
| **Open / Close Lid** | Two-stage lift + rear-edge hinge animation (`-108°` around `+X`) |
| **Hide / Show Shell** | Toggle `Enclosure_Body` and `Enclosure_Lid` |
| **Reset Assembly** | Restore default visibility, exploded view, lid, overlays, and camera |

### Keyboard Shortcuts
- `R` — Reset camera view
- `L` — Toggle enclosure lid
- `E` — Toggle exploded view (`0%` ↔ `100%`)
- `Space` — Toggle 360° auto-rotation
- `Esc` — Clear component selection

## Engineering Preservation Notice

- Original CAD geometry in `models/qatra_sense.glb` and `model_data.js` is preserved **unmodified**.
- All materials and studio finishes in `app.js` are **illustrative presentation treatments**, not verified material specifications.
- Dimensions displayed in the viewer are measured directly from the exported GLB bounding boxes and remain **provisional** until checked against native FreeCAD source files (`.FCStd` / `.step`), which were not present in this workspace.
- **IP65** is listed as a design target only, not a certified rating.
