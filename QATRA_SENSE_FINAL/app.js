/* QATRA SENSE — Industrial 3D Viewer Runtime
   Three.js r128 · Local assets only · Original CAD geometry preserved untouched.
   All materials, lighting, camera presets and exploded vectors are presentation-only. */
'use strict';

const INFO = {
  Enclosure_Body:    ['Enclosure Body',           'IP65-target enclosure shell with cable-entry pads',          'Composite polymer (illustrative)'],
  Enclosure_Lid:     ['Enclosure Lid + Gasket',   'Removable cover with perimeter gasket channel',              'Composite polymer · EPDM gasket (illustrative)'],
  Mounting_Brackets: ['Mounting Brackets ×4',     'Wall-mount brackets at the enclosure corners',               'Brushed steel (illustrative)'],
  Charging_Port_Cap: ['Charging Port Cap',        'Protective cap for the 12.6 V charge port',                  'Elastomer (illustrative)'],
  Mounting_Plate:    ['Internal Mounting Plate',  'Removable carrier plate for internal electronics',           'Anodised aluminium (illustrative)'],
  ESP32:             ['ESP32 Controller',         'System controller with headers, USB and buttons',            'PCB assembly (illustrative)'],
  Main_PCB:          ['Main PCB',                 'Main board with terminal blocks and support components',     'PCB assembly (illustrative)'],
  MicroSD:           ['Micro SD Module',          'Data-logging storage module and card slot',                  'PCB assembly (illustrative)'],
  GSM:               ['GSM Module',               'Cellular communication module with SMA interface',           'PCB assembly (illustrative)'],
  Relay:             ['Opto Relay Module',        'Opto-isolated relay stage for shutoff valve control',        'PCB assembly (illustrative)'],
  DCDC:              ['DC-DC Converter 12V→5V',   'Step-down converter supplying logic power rail',             'Power module (illustrative)'],
  Battery:           ['3S Battery Pack',          'Three series Li-ion cells with retention geometry',          'Li-ion 3S pack (illustrative)'],
  BMS:               ['BMS Board',                'Battery-management board with MOSFETs and balance port',     'PCB assembly (illustrative)'],
  Connectors:        ['Internal Connectors',      'Power, sensor and relay terminal blocks',                    'Polymer / metal hardware (illustrative)'],
  Standoffs:         ['Standoffs / Bosses',       'Internal PCB and lid mounting standoffs',                    'Machined metal (illustrative)'],
  FlowSensor:        ['YF-S201 Flow Sensor',      'Inline turbine flow sensor on the hydraulic line',           'Water-contact polymer (illustrative)'],
  PressureSensor:    ['Pressure Sensor 0–1.2 MPa','Pressure transducer body on the hydraulic tee branch',       'Stainless / brass finish (illustrative)'],
  MotorizedValve:    ['12V Motorized Valve',      'Motorized shutoff valve with electric actuator housing',     'Painted actuator / brass (illustrative)'],
  Pipes:             ['Hydraulic Pipes + Fittings','Inlet-to-outlet piping, unions and flanges',                'Stainless steel finish (illustrative)'],
  Supports:          ['Pipe Supports ×3',         'Pedestal supports resting on the base reference plane',      'Painted steel (illustrative)'],
  FlowArrows:        ['Flow Indicators',          'Water flow direction annotation geometry',                   'Annotation marker (illustrative)'],
  Cables:            ['Electrical Cables',        'Sensor and valve harnesses routed to the enclosure',         'Elastomer jacket (visual routing only)']
};

const EXPL = {
  Enclosure_Lid:     [0, 0, 170],
  Enclosure_Body:    [0, 0, 58],
  Mounting_Brackets: [0, 0, -28],
  Charging_Port_Cap: [88, 0, 22],
  Mounting_Plate:    [0, 0, 26],
  ESP32:             [0, 0, 138],
  Main_PCB:          [-60, 0, 92],
  MicroSD:           [40, 68, 108],
  GSM:               [84, 14, 108],
  Relay:             [-94, 48, 118],
  DCDC:              [24, 78, 92],
  Battery:           [-88, -24, 74],
  BMS:               [-96, 86, 94],
  Connectors:        [96, 0, 62],
  Standoffs:         [0, 0, -8],
  FlowSensor:        [-44, -34, 0],
  PressureSensor:    [0, 0, 90],
  MotorizedValve:    [52, -20, 14],
  Pipes:             [0, 0, -34],
  Supports:          [0, 0, -72],
  FlowArrows:        [0, 0, 0],
  Cables:            [0, -44, 0]
};

const ENCLOSURE   = ['Enclosure_Body', 'Enclosure_Lid'];
const ELECTRONICS = ['Mounting_Plate', 'ESP32', 'Main_PCB', 'MicroSD', 'GSM', 'Relay', 'DCDC', 'Battery', 'BMS', 'Connectors', 'Standoffs'];
const HYDRAULICS  = ['FlowSensor', 'PressureSensor', 'MotorizedValve', 'Pipes', 'Supports', 'FlowArrows', 'Cables'];

const CATEGORY = {
  Enclosure:   ['Enclosure_Body', 'Enclosure_Lid', 'Charging_Port_Cap', 'Mounting_Brackets', 'Standoffs'],
  Electronics: ['Mounting_Plate', 'ESP32', 'Main_PCB', 'MicroSD', 'GSM', 'Relay', 'DCDC', 'Connectors'],
  Power:       ['Battery', 'BMS'],
  Hydraulics:  ['FlowSensor', 'PressureSensor', 'MotorizedValve', 'Pipes', 'Supports', 'FlowArrows', 'Cables']
};

const MODES = {
  overview: {
    caption: ['Complete Assembly', 'Internal electronics sealed above · external hydraulic loop below.'],
    target: { explode: 0, lid: false, hideLid: false, xray: false, dims: false, labels: false },
    visible: () => true,
    view: 'iso',
    fit: 'hero'
  },
  electronics: {
    caption: ['Internal Inspection', 'Enclosure lid hidden — inspecting mounting plate, PCBs, 3S battery, BMS and connectors.'],
    target: { explode: 0, lid: false, hideLid: true, xray: false, dims: false, labels: true },
    visible: n => n !== 'Enclosure_Lid',
    view: 'internal',
    fit: 'enclosure'
  },
  hydraulics: {
    caption: ['Hydraulic Inspection', 'External hydraulic loop: YF-S201 flow sensor, 0–1.2 MPa pressure sensor and 12 V brass valve.'],
    target: { explode: 0, lid: false, hideLid: false, xray: false, dims: false, labels: true },
    visible: n => HYDRAULICS.includes(n) || n === 'Enclosure_Body',
    view: 'front',
    fit: 'hydraulics'
  },
  exploded: {
    caption: ['Exploded Assembly', 'Lid open with all 22 components separated into logical electronic and hydraulic layers.'],
    target: { explode: 1, lid: true, hideLid: false, xray: false, dims: false, labels: true },
    visible: () => true,
    view: 'iso',
    fit: 'hero'
  },
  inspection: {
    caption: ['X-Ray Inspection', 'Semi-transparent enclosure showing internal clearances and CAD envelope dimensions.'],
    target: { explode: 0, lid: true, hideLid: false, xray: true, dims: true, labels: false },
    visible: () => true,
    view: 'iso',
    fit: 'hero'
  },
  spin: {
    caption: ['360° Presentation', 'Continuous turntable orbit — drag at any time to take manual control.'],
    target: { explode: 0, lid: false, hideLid: false, xray: false, dims: false, labels: false },
    visible: () => true,
    view: 'iso',
    fit: 'hero'
  }
};

const VIEW_PRESETS = {
  iso:      [0.92, -1.08, 0.68],
  internal: [0.35, -0.78, 1.18],
  front:    [0, -1, 0.12],
  rear:     [0, 1, 0.12],
  left:     [-1, 0, 0.12],
  right:    [1, 0, 0.12],
  top:      [0, -0.0001, 1],
  bottom:   [0, -0.0001, -1]
};

const $ = id => document.getElementById(id);
const vec = a => new THREE.Vector3(a[0], a[1], a[2]);
const Z_UP = new THREE.Vector3(0, 0, 1);
const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const rootDir = new URL('.', location.href);

// Runtime State
let scene, camPersp, camOrtho, cam, renderer, controls, raycaster;
let envRT = null;
let ground, grid, halo, ring, shadowPlane;
let groups = Object.create(null);
let basePos = Object.create(null);
let originalBounds = Object.create(null);
let meshStats = Object.create(null);
let metadata = Object.create(null);
let assemblyRoot = null, lidPivot = null, lidBase = null;
let modelCenter = new THREE.Vector3();
let modelSize = new THREE.Vector3();
let modelSource = '', modelReady = false;
let selected = null, hovered = null;
let targetExp = 0, curExp = 0;
let lidOpen = false, lidProgress = 0, lidAngle = 0;
let shellVisible = true, labelsVisible = false, dimsVisible = false;
let floorVisible = true, xray = false, orthoMode = false;
let currentMode = 'overview';
let dimGroup = null, dimensionLines = [], labelNodes = [];
let cameraTransition = null, pointerDown = null;
let lastTime = 0, frameCount = 0, rafId = 0;
let readyErrors = [], toastTimer = null, selectionPulse = 0;
let resizeObserver = null, totalTris = 0;

function fail(error) {
  modelReady = false;
  readyErrors.push(String(error));
  console.error('[QATRA SENSE] Initialization failed:', error);
  const el = $('loading');
  el.style.display = 'flex';
  el.style.opacity = '1';
  $('loadingMsg').textContent = 'Viewer failed to initialize. Serve this folder over local HTTP (see README.md).';
  const badge = $('modelBadge');
  if (badge) badge.textContent = 'Load Error';
}

function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Scene, Lighting & Studio Environment ---------- */
function init() {
  if (!window.THREE || !THREE.OrbitControls || !THREE.GLTFLoader) {
    throw new Error('Local Three.js libraries (three.min.js, GLTFLoader.js, OrbitControls.js) are missing.');
  }

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070a0f);
  scene.fog = new THREE.Fog(0x070a0f, 1600, 3800);

  camPersp = new THREE.PerspectiveCamera(34, 1, 1, 12000);
  camOrtho = new THREE.OrthographicCamera(-320, 320, 320, -320, -4000, 12000);
  for (const c of [camPersp, camOrtho]) {
    c.up.copy(Z_UP);
    c.position.set(520, -680, 420);
  }
  cam = camPersp;

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-label', 'Interactive QATRA SENSE 3D assembly');
  renderer.domElement.tabIndex = 0;
  $('viewport').appendChild(renderer.domElement);

  buildEnvironment();
  buildLights();
  buildStudioFloor();

  raycaster = new THREE.Raycaster();
  createControls(new THREE.Vector3(), false);
  wireUI();
  wireViewportEvents();
  wireKeyboard();
  resize();

  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe($('viewport'));
  window.addEventListener('beforeunload', disposeScene, { once: true });

  loadModel();
  rafId = requestAnimationFrame(animate);
}

function buildEnvironment() {
  // High-contrast dark Keyshot-style softbox studio via PMREM (zero network requests).
  // Dark walls keep matte graphite dark; narrow bright strips give crisp metal reflections.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x04060a);

  const addPanel = (w, h, pos, rot, intensity, color = 0xffffff) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    mat.color.multiplyScalar(intensity);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    studio.add(m);
  };

  addPanel(460, 120, [0, 380, 40], [Math.PI / 2, 0, 0], 2.2, 0xfafcff);         // crisp overhead strip
  addPanel(90, 420, [-420, 120, -20], [0, Math.PI / 2, 0], 1.1, 0xcde2f5);    // cool left key strip
  addPanel(70, 380, [420, 60, 110], [0, Math.PI / 2, 0], 1.5, 0x67d0ee);      // subtle cyan kicker
  addPanel(320, 75, [0, 60, -420], [0, 0, 0], 0.85, 0xd8e6f2);                // rear rim strip
  addPanel(420, 420, [0, -390, 0], [-Math.PI / 2, 0, 0], 0.08, 0x101620);     // dark floor

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileCubemapShader();
  envRT = pmrem.fromScene(studio, 0.025);
  scene.environment = envRT.texture;
  pmrem.dispose();

  studio.traverse(o => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
}

function buildLights() {
  const key = new THREE.DirectionalLight(0xfffaf0, 1.48);
  key.position.set(340, -380, 690);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -460, right: 460, top: 460, bottom: -460, near: 50, far: 1650
  });
  key.shadow.normalBias = 0.55;
  key.shadow.bias = -0.00018;
  key.shadow.radius = 2.4;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xaecde8, 0.42);
  fill.position.set(-540, -240, 290);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0x3ad4f2, 0.62);
  rim.position.set(160, 520, 320);
  scene.add(rim);

  const hemi = new THREE.HemisphereLight(0x304257, 0x080b10, 0.28);
  scene.add(hemi);
}

function createContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.08)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildStudioFloor() {
  // Z-up CAD convention: CircleGeometry lies in XY plane at z = 0.
  ground = new THREE.Mesh(
    new THREE.CircleGeometry(1800, 96),
    new THREE.MeshStandardMaterial({
      color: 0x05070b,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.04
    })
  );
  ground.receiveShadow = true;
  scene.add(ground);

  shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(520, 480),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.82
    })
  );
  shadowPlane.position.z = 0.15;
  scene.add(shadowPlane);

  halo = new THREE.Mesh(
    new THREE.RingGeometry(285, 430, 96),
    new THREE.MeshBasicMaterial({
      color: 0x0e4f68,
      transparent: true,
      opacity: 0.09,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  halo.position.z = 0.25;
  scene.add(halo);

  ring = new THREE.Mesh(
    new THREE.RingGeometry(282, 285, 128),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  ring.position.z = 0.35;
  scene.add(ring);

  grid = new THREE.GridHelper(1100, 22, 0x18344b, 0x0c1722);
  grid.material.transparent = true;
  grid.material.opacity = 0.28;
  grid.rotation.x = Math.PI / 2;
  grid.position.z = 0.2;
  scene.add(grid);
}

function createControls(target, auto = false) {
  if (controls) controls.dispose();
  cam.up.copy(Z_UP);
  controls = new THREE.OrbitControls(cam, renderer.domElement);
  controls.target.copy(target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.screenSpacePanning = true;
  controls.minDistance = 45;
  controls.maxDistance = 4800;
  controls.minZoom = 0.15;
  controls.maxZoom = 18;
  controls.autoRotate = auto;
  controls.autoRotateSpeed = 1.4;
  controls.addEventListener('start', () => {
    cameraTransition = null;
    controls.enabled = true;
  });
  controls.update();
}

/* ---------- Model Loading & PBR Materials ---------- */
function loadModel() {
  const loader = new THREE.GLTFLoader();
  const glbUrl = new URL('models/qatra_sense.glb', rootDir).href;

  loader.load(
    glbUrl,
    gltf => {
      try {
        gltf.scene.traverse(n => {
          if (!n.isMesh) return;
          let owner = n;
          while (owner && !INFO[owner.name]) owner = owner.parent;
          const name = owner ? owner.name : n.name;
          n.userData.groupName = name;
          metadata[name] = Object.assign({}, owner ? owner.userData : n.userData);
        });
        buildGroups(gltf.scene, 'GLB (models/qatra_sense.glb)');
      } catch (e) {
        fail(e);
      }
    },
    xhr => {
      if (xhr && xhr.total) {
        const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
        $('loadingMsg').textContent = 'Loading CAD geometry · ' + pct + '%';
      }
    },
    error => {
      console.warn('[QATRA SENSE] GLB fetch failed; falling back to embedded model_data.js.', error);
      if (typeof QATRA_MODEL === 'undefined') {
        fail(error);
        return;
      }
      try {
        loadEmbedded();
      } catch (e) {
        fail(e);
      }
    }
  );
}

function loadEmbedded() {
  const root = new THREE.Group();
  for (const d of QATRA_MODEL.groups) {
    const raw = atob(d.positionsB64);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bytes.buffer), 3));
    const mesh = new THREE.Mesh(geometry);
    mesh.name = d.name;
    mesh.userData.groupName = d.name;
    root.add(mesh);
    metadata[d.name] = { label: d.label, color: d.color };
  }
  buildGroups(root, 'Embedded CAD fallback');
}

function finishFor(name) {
  // Calibrated illustrative PBR finishes (original CAD geometry untouched).
  const STEEL  = { metalness: 0.86, roughness: 0.28, envMapIntensity: 1.15 };
  const ALUM   = { metalness: 0.82, roughness: 0.30, envMapIntensity: 1.10 };
  const BRASS  = { metalness: 0.88, roughness: 0.26, envMapIntensity: 1.20 };
  const POLY   = { metalness: 0.06, roughness: 0.44, envMapIntensity: 0.55 };
  const RUBBER = { metalness: 0.02, roughness: 0.72, envMapIntensity: 0.35 };
  const PCB    = { metalness: 0.22, roughness: 0.56, envMapIntensity: 0.62 };

  switch (name) {
    case 'Enclosure_Body':    return { color: 0x3b4d5d, metalness: 0.28, roughness: 0.44, envMapIntensity: 0.80 };
    case 'Enclosure_Lid':     return { color: 0x627382, metalness: 0.46, roughness: 0.38, envMapIntensity: 0.92 };
    case 'Charging_Port_Cap': return Object.assign({ color: 0x1b222a }, RUBBER);
    case 'Mounting_Plate':    return Object.assign({ color: 0xb7c3cd }, ALUM);
    case 'Mounting_Brackets': return Object.assign({ color: 0x9aa9b6 }, STEEL);
    case 'Supports':          return Object.assign({ color: 0x5c6b78, metalness: 0.65, roughness: 0.42, envMapIntensity: 0.85 });
    case 'Standoffs':         return Object.assign({ color: 0xc5cfd7 }, BRASS);
    case 'Pipes':             return Object.assign({ color: 0xc8d2da }, STEEL);
    case 'PressureSensor':    return Object.assign({ color: 0xb89162 }, BRASS);
    case 'MotorizedValve':    return { color: 0x3a6f51, metalness: 0.16, roughness: 0.40, envMapIntensity: 0.65 };
    case 'FlowSensor':        return Object.assign({ color: 0x266c85 }, POLY);
    case 'ESP32':             return Object.assign({ color: 0x1f6440 }, PCB);
    case 'Main_PCB':          return Object.assign({ color: 0x164b68 }, PCB);
    case 'GSM':               return Object.assign({ color: 0x7e3434 }, PCB);
    case 'Relay':             return Object.assign({ color: 0x2a5696 }, PCB);
    case 'DCDC':              return Object.assign({ color: 0x717420 }, PCB);
    case 'MicroSD':           return Object.assign({ color: 0x283948 }, PCB);
    case 'BMS':               return Object.assign({ color: 0x4b386e }, PCB);
    case 'Battery':           return { color: 0x283848, metalness: 0.34, roughness: 0.38, envMapIntensity: 0.82 };
    case 'Connectors':        return Object.assign({ color: 0x19212a }, POLY);
    case 'Cables':            return Object.assign({ color: 0x1d252e }, RUBBER);
    case 'FlowArrows':        return { color: 0x22d3ee, emissive: 0x0b7b94, emissiveIntensity: 0.72, metalness: 0.12, roughness: 0.35, envMapIntensity: 0.5 };
    default:                  return Object.assign({ color: 0x526679 }, POLY);
  }
}

function buildGroups(root, source) {
  if (!root || !root.isObject3D) throw new Error('Missing model scene root.');
  modelReady = false;
  root.updateMatrixWorld(true);

  const pending = [];
  root.traverse(n => {
    if (n.isMesh) {
      pending.push({
        mesh: n,
        name: n.userData.groupName || n.name,
        world: n.matrixWorld.clone()
      });
    }
  });
  if (!pending.length) throw new Error('Model contains no mesh geometry.');

  const nextRoot = new THREE.Group();
  nextRoot.name = 'QATRA_SENSE_PRESENTATION';
  const nextGroups = Object.create(null);
  totalTris = 0;

  for (const { mesh, name, world } of pending) {
    if (!name) throw new Error('Encountered unnamed mesh node in model.');
    if (!nextGroups[name]) {
      const g = new THREE.Group();
      g.name = name;
      g.userData.groupName = name;
      nextGroups[name] = g;
      nextRoot.add(g);
      meshStats[name] = { tris: 0, verts: 0 };
    }
    nextGroups[name].add(mesh);
    world.decompose(mesh.position, mesh.quaternion, mesh.scale);
    mesh.updateMatrix();
    mesh.userData.groupName = name;

    const posAttr = mesh.geometry.getAttribute('position');
    const idxAttr = mesh.geometry.getIndex();
    const verts = posAttr ? posAttr.count : 0;
    const tris = idxAttr ? Math.floor(idxAttr.count / 3) : Math.floor(verts / 3);
    meshStats[name].verts += verts;
    meshStats[name].tris += tris;
    totalTris += tris;

    if (window.QatraMaterials) {
      mesh.material = QatraMaterials.buildComponentMaterial(name, mesh);
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach(m => {
        m.userData.baseEmissive = m.emissive.getHex();
        m.userData.baseEmissiveIntensity = m.emissiveIntensity;
      });
    } else {
      if (!mesh.geometry.getAttribute('normal')) mesh.geometry.computeVertexNormals();
      const finish = finishFor(name);
      mesh.material = new THREE.MeshStandardMaterial(Object.assign({ side: THREE.DoubleSide }, finish));
      mesh.userData.baseEmissive = mesh.material.emissive.getHex();
      mesh.userData.baseEmissiveIntensity = mesh.material.emissiveIntensity;
    }
    mesh.castShadow = name !== 'FlowArrows';
    mesh.receiveShadow = true;
  }

  nextRoot.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(nextRoot);
  if (bb.isEmpty()) throw new Error('Model bounding box is empty.');
  modelCenter.copy(bb.getCenter(new THREE.Vector3()));
  modelSize.copy(bb.getSize(new THREE.Vector3()));

  for (const [name, g] of Object.entries(nextGroups)) {
    const b = new THREE.Box3().setFromObject(g);
    originalBounds[name] = {
      min: b.min.toArray(),
      max: b.max.toArray(),
      size: b.getSize(new THREE.Vector3()).toArray()
    };
  }

  // Enclosure lid pivot along the rear-top hinge edge (max Y, max Z)
  if (nextGroups.Enclosure_Lid) {
    const lid = nextGroups.Enclosure_Lid;
    const b = new THREE.Box3().setFromObject(lid);
    lidPivot = new THREE.Group();
    lidPivot.name = 'LidPresentationPivot';
    lidPivot.position.set((b.min.x + b.max.x) / 2, b.max.y, b.max.z);
    nextRoot.add(lidPivot);
    nextRoot.updateMatrixWorld(true);
    lidPivot.attach(lid);
    lidBase = lidPivot.position.clone();
  }

  // Center X/Y/Z around origin while grounding the studio floor at exact CAD z = bb.min.z (Supports bottom = 0 mm)
  nextRoot.position.copy(modelCenter).multiplyScalar(-1);
  scene.add(nextRoot);
  nextRoot.updateMatrixWorld(true);

  groups = nextGroups;
  assemblyRoot = nextRoot;
  basePos = Object.fromEntries(Object.entries(groups).map(([n, g]) => [n, g.position.clone()]));

  // Exact contact grounding: Supports sit directly on z = floorZ
  const floorZ = bb.min.z - modelCenter.z;
  ground.position.z = floorZ;
  shadowPlane.position.set(0, 0, floorZ + 0.18);
  halo.position.z = floorZ + 0.25;
  ring.position.z = floorZ + 0.35;
  grid.position.z = floorZ + 0.22;
  applyFloorVisibility();

  modelSource = source;
  modelReady = true;

  // Update UI badges with verified runtime data
  const count = Object.keys(groups).length;
  $('modelBadge').textContent = source.startsWith('GLB') ? 'GLB Ready · ' + count + ' parts' : 'Embedded · ' + count + ' parts';
  $('compCounter').textContent = String(count);
  $('specCompCount').textContent = count + ' nodes';
  $('specTriCount').textContent = totalTris.toLocaleString() + ' tris';

  makeList();
  makeLabels();
  buildDims();
  applyPresentation();

  const loadEl = $('loading');
  loadEl.style.opacity = '0';
  setTimeout(() => { loadEl.style.display = 'none'; }, 380);

  setControlsDisabled(false);

  // Honor optional URL parameters (?mode=electronics|hydraulics|exploded|inspection|spin&view=iso|top|...)
  const params = new URLSearchParams(location.search);
  const startMode = MODES[params.get('mode')] ? params.get('mode') : 'overview';
  setMode(startMode, true);
  if (params.get('view') && VIEW_PRESETS[params.get('view')]) {
    setView(params.get('view'), true, MODES[startMode].fit);
  }
  syncUI();

  if (!reducedMotion && !params.has('mode') && !params.has('view')) {
    const endPos = cam.position.clone();
    const startPos = endPos.clone().addScaledVector(endPos.clone().sub(controls.target), 0.16);
    cameraTransition = {
      start: performance.now(),
      duration: 900,
      from: startPos,
      to: endPos,
      fromTarget: controls.target.clone(),
      target: controls.target.clone(),
      fromZoom: camOrtho.zoom,
      toZoom: camOrtho.zoom
    };
    cam.position.copy(startPos);
  }

  console.info('[QATRA SENSE] Ready (' + source + '): ' + count + ' components, ' + totalTris + ' triangles.');
}

/* ---------- UI Wiring ---------- */
function setControlsDisabled(disabled) {
  document.querySelectorAll('#viewBtns button, #modeNav button, .top-actions button, #bottombar button, #explode, .panel-foot button, .float-ctl, #compSearch').forEach(el => {
    el.disabled = disabled;
  });
}

function wireUI() {
  setControlsDisabled(true);

  document.querySelectorAll('#viewBtns button').forEach(b => {
    b.addEventListener('click', () => setView(b.dataset.v));
  });

  document.querySelectorAll('#modeNav button').forEach(b => {
    b.addEventListener('click', () => setMode(b.dataset.mode));
  });

  $('btnAuto').addEventListener('click', () => {
    controls.autoRotate = !controls.autoRotate;
    syncUI();
  });

  $('btnCam').addEventListener('click', toggleCamera);
  $('btnResetCam').addEventListener('click', () => {
    fitCamera(vec(VIEW_PRESETS.iso).normalize(), false, 'hero');
    toast('Camera reset');
  });

  $('explode').addEventListener('input', e => {
    targetExp = Number(e.target.value) / 100;
    $('expVal').textContent = e.target.value + '%';
  });

  document.querySelectorAll('.step-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const val = Number(chip.dataset.exp);
      $('explode').value = String(val);
      $('expVal').textContent = val + '%';
      targetExp = val / 100;
    });
  });

  $('btnLid').addEventListener('click', () => {
    lidOpen = !lidOpen;
    if (groups.Enclosure_Lid) groups.Enclosure_Lid.visible = true;
    syncUI();
  });

  $('btnShell').addEventListener('click', () => {
    shellVisible = !shellVisible;
    for (const n of ENCLOSURE) if (groups[n]) groups[n].visible = shellVisible;
    syncUI();
  });

  $('btnResetAll').addEventListener('click', resetAssembly);
  $('btnClearSel').addEventListener('click', () => select(null));

  $('btnLabels').addEventListener('click', () => {
    labelsVisible = !labelsVisible;
    syncUI();
  });

  $('btnDims').addEventListener('click', () => {
    dimsVisible = !dimsVisible;
    if (dimGroup) dimGroup.visible = dimsVisible;
    syncUI();
  });

  $('btnGrid').addEventListener('click', () => {
    floorVisible = !floorVisible;
    applyFloorVisibility();
    syncUI();
  });

  $('btnShowAll').addEventListener('click', () => {
    Object.values(groups).forEach(g => { g.visible = true; });
    shellVisible = true;
    syncUI();
    toast('All components visible');
  });

  $('btnXray').addEventListener('click', () => {
    xray = !xray;
    applyXray();
    syncUI();
  });

  $('compSearch').addEventListener('input', e => filterList(e.target.value));
}

function wireViewportEvents() {
  const dom = renderer.domElement;
  dom.addEventListener('pointerdown', e => {
    pointerDown = { x: e.clientX, y: e.clientY, button: e.button };
  });
  dom.addEventListener('pointerup', e => {
    if (pointerDown && pointerDown.button === 0 && Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) < 5) {
      pick(e);
    }
    pointerDown = null;
  });
  dom.addEventListener('pointermove', e => {
    if (!pointerDown) hover(e);
  });
  dom.addEventListener('pointercancel', () => {
    pointerDown = null;
    setHover(null);
  });
  dom.addEventListener('pointerleave', () => setHover(null));
  dom.addEventListener('contextmenu', e => e.preventDefault());
  dom.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    fail('WebGL context lost. Reload the page to restore rendering.');
  });
}

function wireKeyboard() {
  window.addEventListener('keydown', e => {
    if (!modelReady) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    switch (e.key) {
      case 'Escape':
        select(null);
        break;
      case 'r':
      case 'R':
        fitCamera(vec(VIEW_PRESETS.iso).normalize(), false, 'hero');
        toast('Camera reset');
        break;
      case 'l':
      case 'L':
        lidOpen = !lidOpen;
        if (groups.Enclosure_Lid) groups.Enclosure_Lid.visible = true;
        syncUI();
        break;
      case 'e':
      case 'E': {
        const next = targetExp > 0.5 ? 0 : 1;
        targetExp = next;
        $('explode').value = String(next * 100);
        $('expVal').textContent = (next * 100) + '%';
        break;
      }
      case ' ':
        e.preventDefault();
        controls.autoRotate = !controls.autoRotate;
        syncUI();
        break;
    }
  });
}

function resetAssembly() {
  if (!modelReady) return;
  targetExp = 0;
  lidOpen = false;
  shellVisible = true;
  xray = false;
  labelsVisible = false;
  dimsVisible = false;
  currentMode = 'overview';
  Object.values(groups).forEach(g => { g.visible = true; });
  $('explode').value = '0';
  $('expVal').textContent = '0%';
  if (dimGroup) dimGroup.visible = false;
  applyXray();
  select(null);
  syncUI();
  setView('iso', false);
  toast('Assembly reset');
}

function applyFloorVisibility() {
  if (grid) grid.visible = floorVisible;
  if (halo) halo.visible = floorVisible;
  if (ring) ring.visible = floorVisible;
}

function applyXray() {
  for (const n of ENCLOSURE) {
    if (!groups[n]) continue;
    groups[n].traverse(m => {
      if (!m.isMesh) return;
      QatraMaterials.forEachMaterial(m, mat => {
        mat.transparent = xray;
        mat.opacity = xray ? 0.16 : 1.0;
        mat.depthWrite = !xray;
        mat.needsUpdate = true;
      });
    });
  }
}

function syncUI() {
  $('btnAuto').classList.toggle('active', !!controls.autoRotate);
  $('btnAuto').setAttribute('aria-pressed', String(!!controls.autoRotate));
  $('camLabel').textContent = orthoMode ? 'Ortho' : 'Persp';
  $('btnCam').setAttribute('aria-pressed', String(orthoMode));
  $('lidLabel').textContent = lidOpen ? 'Close Lid' : 'Open Lid';
  $('btnLid').setAttribute('aria-pressed', String(lidOpen));
  $('shellLabel').textContent = shellVisible ? 'Hide Shell' : 'Show Shell';
  $('btnShell').setAttribute('aria-pressed', String(!shellVisible));
  $('btnLabels').classList.toggle('active', labelsVisible);
  $('btnLabels').setAttribute('aria-pressed', String(labelsVisible));
  $('btnDims').classList.toggle('active', dimsVisible);
  $('btnDims').setAttribute('aria-pressed', String(dimsVisible));
  $('btnGrid').classList.toggle('active', floorVisible);
  $('btnGrid').setAttribute('aria-pressed', String(floorVisible));
  $('btnXray').classList.toggle('active', xray);
  $('btnXray').setAttribute('aria-pressed', String(xray));
  $('btnClearSel').hidden = !selected;

  for (const li of document.querySelectorAll('#compGroups li')) {
    const g = groups[li.dataset.n];
    if (!g) continue;
    li.classList.toggle('is-selected', li.dataset.n === selected);
    li.classList.toggle('is-hidden', !g.visible);
    const eye = li.querySelector('.eye-btn');
    if (eye) eye.classList.toggle('eye-on', g.visible);
  }

  for (const b of document.querySelectorAll('#modeNav button')) {
    b.classList.toggle('active', b.dataset.mode === currentMode);
  }

  $('app').className = 'mode-' + currentMode;
}

/* ---------- Presentation Modes ---------- */
function setMode(mode, immediate = false) {
  const spec = MODES[mode];
  if (!spec || !modelReady) return;
  currentMode = mode;

  targetExp = spec.target.explode;
  const pct = Math.round(spec.target.explode * 100);
  $('explode').value = String(pct);
  $('expVal').textContent = pct + '%';

  lidOpen = spec.target.lid;
  xray = spec.target.xray;
  shellVisible = true;
  labelsVisible = spec.target.labels;
  dimsVisible = spec.target.dims;
  if (dimGroup) dimGroup.visible = dimsVisible;

  for (const [n, g] of Object.entries(groups)) {
    g.visible = spec.visible(n);
  }

  const cap = $('modeCaption');
  cap.querySelector('h3').textContent = spec.caption[0];
  cap.querySelector('p').textContent = spec.caption[1];

  applyXray();
  if (immediate) {
    curExp = targetExp;
    lidProgress = lidOpen ? 1 : 0;
  }
  applyPresentation();
  syncUI();

  controls.autoRotate = (mode === 'spin');
  syncUI();
  setView(spec.view, immediate, spec.fit);
  if (!immediate) toast(spec.caption[0]);
}

/* ---------- Component Explorer ---------- */
function firstMat(g) {
  let result = null;
  g.traverse(n => {
    if (n.isMesh && !result) {
      result = Array.isArray(n.material) ? n.material[0] : n.material;
    }
  });
  return result;
}

const SWATCH_COLORS = {
  Enclosure_Body: '#2b333c',
  Enclosure_Lid: '#37414d',
  Mounting_Brackets: '#aab4be',
  Charging_Port_Cap: '#171c22',
  Mounting_Plate: '#b4bec8',
  ESP32: '#136b3e',
  Main_PCB: '#0f5c35',
  MicroSD: '#1b7245',
  GSM: '#1b5a3c',
  Relay: '#1b5ca8',
  DCDC: '#1a5f46',
  Battery: '#1d5687',
  BMS: '#12643c',
  Connectors: '#1e5c42',
  Standoffs: '#c8a35a',
  FlowSensor: '#222830',
  PressureSensor: '#cfd6dd',
  MotorizedValve: '#c89a4b',
  Pipes: '#d2d8de',
  Supports: '#3c4652',
  FlowArrows: '#22d3ee',
  Cables: '#1c222a'
};

function catOf(name) {
  for (const [cat, names] of Object.entries(CATEGORY)) {
    if (names.includes(name)) return cat;
  }
  return 'Other';
}

function makeList() {
  const wrap = $('compGroups');
  wrap.replaceChildren();

  for (const [cat, names] of Object.entries(CATEGORY)) {
    const present = names.filter(n => !!groups[n]);
    if (!present.length) continue;

    const details = document.createElement('details');
    details.open = true;
    details.dataset.cat = cat;

    const scope = cat === 'Hydraulics'
      ? '<span class="cat-scope ext">EXT</span>'
      : '<span class="cat-scope int">INT</span>';
    const summary = document.createElement('summary');
    summary.innerHTML =
      '<span class="cat-left"><span class="cat-chevron">▸</span><span>' + cat + '</span>' + scope + '</span>' +
      '<span class="cat-count">' + present.length + '</span>';
    details.appendChild(summary);

    const ul = document.createElement('ul');
    for (const name of present) {
      const li = document.createElement('li');
      li.dataset.n = name;
      li.dataset.search = (name + ' ' + INFO[name][0] + ' ' + INFO[name][1] + ' ' + cat).toLowerCase();

      const sw = document.createElement('span');
      sw.className = 'swatch';
      sw.style.background = SWATCH_COLORS[name] || ('#' + firstMat(groups[name]).color.getHexString());

      const labelBtn = document.createElement('button');
      labelBtn.type = 'button';
      labelBtn.className = 'component-name';
      labelBtn.textContent = INFO[name][0];
      labelBtn.title = INFO[name][0] + ' (' + name + ') — Double-click to isolate';
      labelBtn.addEventListener('click', () => select(name));
      labelBtn.addEventListener('dblclick', () => isolateComponent(name));

      const focusBtn = document.createElement('button');
      focusBtn.type = 'button';
      focusBtn.className = 'row-btn focus-btn';
      focusBtn.title = 'Focus camera on ' + INFO[name][0];
      focusBtn.setAttribute('aria-label', 'Focus ' + INFO[name][0]);
      focusBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>';
      focusBtn.addEventListener('click', e => {
        e.stopPropagation();
        select(name);
        focusOnGroup(name);
      });

      const eyeBtn = document.createElement('button');
      eyeBtn.type = 'button';
      eyeBtn.className = 'row-btn eye-btn eye-on';
      eyeBtn.title = 'Toggle visibility';
      eyeBtn.setAttribute('aria-label', 'Toggle visibility for ' + INFO[name][0]);
      eyeBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>';
      eyeBtn.addEventListener('click', e => {
        e.stopPropagation();
        groups[name].visible = !groups[name].visible;
        if (name === 'Enclosure_Body' || name === 'Enclosure_Lid') {
          shellVisible = ENCLOSURE.some(k => groups[k] && groups[k].visible);
        }
        syncUI();
      });

      li.append(sw, labelBtn, focusBtn, eyeBtn);
      ul.appendChild(li);
    }

    details.appendChild(ul);
    wrap.appendChild(details);
  }
}

function filterList(query) {
  const q = query.trim().toLowerCase();
  let visibleCount = 0;

  document.querySelectorAll('#compGroups details').forEach(details => {
    let catMatches = 0;
    details.querySelectorAll('li').forEach(li => {
      const match = !q || li.dataset.search.includes(q);
      li.style.display = match ? '' : 'none';
      if (match) {
        catMatches++;
        visibleCount++;
      }
    });
    details.style.display = catMatches > 0 ? '' : 'none';
    if (q && catMatches > 0) details.open = true;
    const badge = details.querySelector('.cat-count');
    if (badge) badge.textContent = String(catMatches);
  });

  $('compCounter').textContent = String(visibleCount);

  let empty = $('compEmptyMsg');
  if (visibleCount === 0) {
    if (!empty) {
      empty = document.createElement('div');
      empty.id = 'compEmptyMsg';
      empty.className = 'group-empty';
      empty.textContent = 'No components match "' + query.trim() + '".';
      $('compGroups').appendChild(empty);
    } else {
      empty.textContent = 'No components match "' + query.trim() + '".';
      empty.style.display = '';
    }
  } else if (empty) {
    empty.style.display = 'none';
  }
}

function isolateComponent(name) {
  if (!groups[name]) return;
  for (const [n, g] of Object.entries(groups)) {
    g.visible = (n === name);
  }
  shellVisible = ENCLOSURE.some(k => groups[k] && groups[k].visible);
  select(name);
  focusOnGroup(name);
  syncUI();
  toast('Isolated: ' + INFO[name][0]);
}

function focusOnGroup(name) {
  if (!groups[name]) return;
  groups[name].visible = true;
  fitCamera(null, false, [name]);
  syncUI();
}

/* ---------- Selection, Hover & Technical Info Panel ---------- */
function select(name) {
  if (name && !groups[name]) return;

  for (const [n, g] of Object.entries(groups)) {
    g.traverse(m => {
      if (!m.isMesh) return;
      QatraMaterials.forEachMaterial(m, mat => {
        if (n === name) {
          mat.emissive.setHex(0x0b7f9a);
          mat.emissiveIntensity = 0.55;
        } else {
          mat.emissive.setHex(mat.userData.baseEmissive || 0);
          mat.emissiveIntensity = mat.userData.baseEmissiveIntensity || 0;
        }
      });
    });
  }

  selected = name || null;
  if (selected) selectionPulse = 1;

  const panel = $('selInfo');
  panel.replaceChildren();

  if (!selected) {
    panel.className = 'empty';
    panel.innerHTML =
      '<div class="empty-icon" aria-hidden="true">' +
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><polyline points="3 7 12 12 21 7"/><line x1="12" y1="12" x2="12" y2="22"/></svg>' +
      '</div>' +
      '<h3>No Component Selected</h3>' +
      '<p>Click any part in the 3D scene or choose an item from the component explorer to inspect verified CAD properties.</p>';
    syncUI();
    return;
  }

  panel.className = 'selected';
  const info = INFO[selected] || [selected, 'CAD component mesh', 'Illustrative finish'];
  const b = originalBounds[selected];
  const stats = meshStats[selected] || { tris: 0, verts: 0 };
  const volCm3 = ((b.size[0] * b.size[1] * b.size[2]) / 1000).toFixed(1);
  const meta = metadata[selected] || {};

  const head = document.createElement('div');
  head.className = 'sel-header';
  head.innerHTML = '<span class="cat-badge">' + catOf(selected) + '</span><span class="cad-id">' + selected + '</span>';

  const title = document.createElement('h3');
  title.textContent = info[0];

  const desc = document.createElement('p');
  desc.textContent = info[1];

  const dim = document.createElement('div');
  dim.className = 'dim-card';
  dim.innerHTML =
    '<span class="dim-card-value">' + b.size.map(v => v.toFixed(1)).join(' × ') + ' mm</span>' +
    '<span class="dim-card-label">CAD bounding box (W × D × H) · est. envelope ' + volCm3 + ' cm³ · provisional</span>';

  const props = document.createElement('div');
  props.className = 'prop-list';
  const rows = [
    ['Assembly', catOf(selected)],
    ['Source Node', selected],
    ['Material (CAD)', 'Not specified in source'],
    ['Display Finish', info[2]],
    ['Geometry', stats.tris.toLocaleString() + ' tris · ' + stats.verts.toLocaleString() + ' verts'],
    ['GLB Tag Color', meta.color ? '#' + meta.color : 'Default'],
    ['CAD Source', modelSource.startsWith('GLB') ? 'qatra_sense.glb' : 'model_data.js']
  ];
  for (const [k, v] of rows) {
    const r = document.createElement('div');
    r.className = 'prop-row';
    r.innerHTML = '<span>' + k + '</span><b>' + v + '</b>';
    props.appendChild(r);
  }

  const actions = document.createElement('div');
  actions.className = 'sel-actions';

  const bFocus = document.createElement('button');
  bFocus.type = 'button';
  bFocus.textContent = 'Focus';
  bFocus.addEventListener('click', () => focusOnGroup(selected));

  const bIso = document.createElement('button');
  bIso.type = 'button';
  bIso.textContent = 'Isolate';
  bIso.addEventListener('click', () => isolateComponent(selected));

  const bVis = document.createElement('button');
  bVis.type = 'button';
  bVis.textContent = groups[selected].visible ? 'Hide' : 'Show';
  bVis.addEventListener('click', () => {
    groups[selected].visible = !groups[selected].visible;
    bVis.textContent = groups[selected].visible ? 'Hide' : 'Show';
    syncUI();
  });

  actions.append(bFocus, bIso, bVis);

  const note = document.createElement('div');
  note.className = 'sel-note';
  note.textContent = 'Dimensions are measured from the exported GLB bounding box (provisional). No manufacturer material or certification claim is implied.';

  panel.append(head, title, desc, dim, props, actions, note);
  syncUI();
}

function pick(e) {
  if (!modelReady) return;
  const r = renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((e.clientX - r.left) / r.width) * 2 - 1,
    -((e.clientY - r.top) / r.height) * 2 + 1
  );
  scene.updateMatrixWorld(true);
  cam.updateMatrixWorld(true);
  raycaster.setFromCamera(ndc, cam);
  const visibleGroups = Object.values(groups).filter(g => g.visible);
  const hits = raycaster.intersectObjects(visibleGroups, true);
  select(hits.length ? hits[0].object.userData.groupName : null);
}

function setHover(name) {
  if (hovered === name) return;
  if (hovered && groups[hovered] && hovered !== selected) {
    groups[hovered].traverse(m => {
      if (!m.isMesh) return;
      QatraMaterials.forEachMaterial(m, mat => {
        mat.emissive.setHex(mat.userData.baseEmissive || 0);
        mat.emissiveIntensity = mat.userData.baseEmissiveIntensity || 0;
      });
    });
  }
  hovered = name;
  if (hovered && hovered !== selected && groups[hovered]) {
    groups[hovered].traverse(m => {
      if (!m.isMesh) return;
      QatraMaterials.forEachMaterial(m, mat => {
        mat.emissive.setHex(0x0d5d70);
        mat.emissiveIntensity = 0.38;
      });
    });
  }
  renderer.domElement.style.cursor = hovered ? 'pointer' : 'grab';
}

function hover(e) {
  if (!modelReady) return;
  const r = renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((e.clientX - r.left) / r.width) * 2 - 1,
    -((e.clientY - r.top) / r.height) * 2 + 1
  );
  scene.updateMatrixWorld(true);
  cam.updateMatrixWorld(true);
  raycaster.setFromCamera(ndc, cam);
  const hits = raycaster.intersectObjects(Object.values(groups).filter(g => g.visible), true);
  setHover(hits.length ? hits[0].object.userData.groupName : null);
}

/* ---------- 3D Projected Labels & Dimensions ---------- */
function makeLabels() {
  const layer = $('labels');
  layer.replaceChildren();
  labelNodes = Object.keys(groups).map(name => {
    const el = document.createElement('span');
    el.className = 'part-label';
    el.textContent = INFO[name] ? INFO[name][0] : name;
    el.hidden = true;
    layer.appendChild(el);
    return { name, el };
  });
}

function shouldShowLabel(name) {
  if (selected === name) return true;
  if (!labelsVisible) return false;
  if (currentMode === 'hydraulics') return HYDRAULICS.includes(name);
  if (currentMode === 'electronics') return ELECTRONICS.includes(name) && name !== 'Mounting_Plate' && name !== 'Standoffs';
  return true;
}

function updateLabels() {
  const r = renderer.domElement.getBoundingClientRect();
  const placed = [];

  for (const { name, el } of labelNodes) {
    const g = groups[name];
    const show = g && g.visible && shouldShowLabel(name);
    if (!show) {
      el.hidden = true;
      continue;
    }

    const b = new THREE.Box3().setFromObject(g);
    const p = b.getCenter(new THREE.Vector3());
    p.z = b.max.z + 6;
    p.project(cam);

    if (Math.abs(p.x) > 0.98 || Math.abs(p.y) > 0.98 || p.z > 1 || p.z < -1) {
      el.hidden = true;
      continue;
    }

    const x = (p.x + 1) * r.width * 0.5;
    const y = (1 - p.y) * r.height * 0.5;
    const w = Math.max(76, el.textContent.length * 6.0);
    const rect = { x: x - w / 2, y: y - 14, w, h: 24 };

    if (name !== selected && placed.some(q => rect.x < q.x + q.w + 4 && rect.x + rect.w > q.x - 4 && Math.abs(rect.y - q.y) < 26)) {
      el.hidden = true;
      continue;
    }

    placed.push(rect);
    el.hidden = false;
    el.classList.toggle('is-selected', name === selected);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  }
}

function buildDims() {
  dimGroup = new THREE.Group();
  dimGroup.name = 'MeasuredEnvelopeDimensions';
  dimensionLines = [];

  const addLine = (p, q, text, color = 0x22d3ee) => {
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.78 });
    dimGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, q]), mat));
    const el = document.createElement('span');
    el.className = 'part-label dimension-label';
    el.textContent = text;
    el.hidden = true;
    $('labels').appendChild(el);
    dimensionLines.push({ el, point: p.clone().add(q).multiplyScalar(0.5) });
  };

  // Enclosure Body dimensions
  const enc = originalBounds.Enclosure_Body;
  if (enc) {
    const a = vec(enc.min).sub(modelCenter);
    const b = vec(enc.max).sub(modelCenter);
    addLine(new THREE.Vector3(a.x, a.y - 16, a.z), new THREE.Vector3(b.x, a.y - 16, a.z), 'Body W: ' + enc.size[0].toFixed(1) + ' mm');
    addLine(new THREE.Vector3(b.x + 16, a.y, a.z), new THREE.Vector3(b.x + 16, b.y, a.z), 'Body D: ' + enc.size[1].toFixed(1) + ' mm');
    addLine(new THREE.Vector3(b.x + 16, b.y, a.z), new THREE.Vector3(b.x + 16, b.y, b.z), 'Body H: ' + enc.size[2].toFixed(1) + ' mm');
  }

  // Overall installed envelope dimensions
  const half = modelSize.clone().multiplyScalar(0.5);
  addLine(new THREE.Vector3(-half.x, -half.y - 24, -half.z), new THREE.Vector3(half.x, -half.y - 24, -half.z), 'Overall W: ' + modelSize.x.toFixed(1) + ' mm', 0x38bdf8);
  addLine(new THREE.Vector3(-half.x - 24, -half.y, -half.z), new THREE.Vector3(-half.x - 24, half.y, -half.z), 'Overall D: ' + modelSize.y.toFixed(1) + ' mm', 0x38bdf8);
  addLine(new THREE.Vector3(-half.x - 24, half.y, -half.z), new THREE.Vector3(-half.x - 24, half.y, half.z), 'Overall H: ' + modelSize.z.toFixed(1) + ' mm', 0x38bdf8);

  dimGroup.visible = false;
  scene.add(dimGroup);
}

function updateDimensions() {
  const r = renderer.domElement.getBoundingClientRect();
  for (const d of dimensionLines) {
    const p = d.point.clone().project(cam);
    d.el.hidden = !dimsVisible || Math.abs(p.x) > 0.98 || Math.abs(p.y) > 0.98 || p.z > 1 || p.z < -1;
    if (!d.el.hidden) {
      d.el.style.left = ((p.x + 1) * r.width * 0.5) + 'px';
      d.el.style.top = ((1 - p.y) * r.height * 0.5) + 'px';
    }
  }
}

/* ---------- Camera Framing & Transitions ---------- */
function boundsForFit(fitTarget) {
  scene.updateMatrixWorld(true);
  const b = new THREE.Box3();
  let list = null;

  if (Array.isArray(fitTarget)) {
    list = fitTarget;
  } else if (fitTarget === 'enclosure') {
    list = ENCLOSURE.concat(ELECTRONICS);
  } else if (fitTarget === 'hydraulics') {
    list = HYDRAULICS;
  }

  for (const [name, g] of Object.entries(groups)) {
    if (!g.visible) continue;
    if (list && !list.includes(name)) continue;
    b.expandByObject(g);
  }
  if (b.isEmpty()) {
    b.min.set(-150, -150, -120);
    b.max.set(150, 150, 120);
  }
  return b;
}

function setView(view, immediate = false, fitTarget = 'hero') {
  if (!modelReady || !VIEW_PRESETS[view]) return;
  if (view !== 'iso' || currentMode !== 'spin') {
    controls.autoRotate = false;
  }
  document.querySelectorAll('#viewBtns button').forEach(b => {
    b.classList.toggle('active', b.dataset.v === view);
  });
  fitCamera(vec(VIEW_PRESETS[view]).normalize(), immediate, fitTarget);
  syncUI();
}

function fitCamera(direction = null, immediate = false, fitTarget = 'hero') {
  if (!modelReady) return;
  const bb = boundsForFit(fitTarget);
  const center = bb.getCenter(new THREE.Vector3());
  const dir = direction ? direction.clone().normalize() : cam.position.clone().sub(controls.target).normalize();
  if (dir.lengthSq() < 0.5) dir.set(1, -1, 0.72).normalize();

  let right = new THREE.Vector3().crossVectors(Z_UP, dir);
  if (right.lengthSq() < 0.001) right.set(1, 0, 0);
  right.normalize();
  const up = new THREE.Vector3().crossVectors(dir, right).normalize();

  let w = 0, h = 0, depth = 0;
  for (const x of [bb.min.x, bb.max.x]) {
    for (const y of [bb.min.y, bb.max.y]) {
      for (const z of [bb.min.z, bb.max.z]) {
        const p = new THREE.Vector3(x, y, z).sub(center);
        w = Math.max(w, Math.abs(p.dot(right)));
        h = Math.max(h, Math.abs(p.dot(up)));
        depth = Math.max(depth, Math.abs(p.dot(dir)));
      }
    }
  }

  const aspect = Math.max(0.2, camPersp.aspect);
  const tan = Math.tan(THREE.MathUtils.degToRad(camPersp.fov / 2));
  const distance = (Math.max(h / tan, w / (tan * aspect)) + depth) * 1.18;
  const zoom = 320 / (Math.max(h, w / aspect) * 1.32 || 1);
  const pos = center.clone().addScaledVector(dir, Math.max(130, distance));

  if (immediate || reducedMotion) {
    cam.position.copy(pos);
    controls.target.copy(center);
    camOrtho.zoom = zoom;
    camOrtho.updateProjectionMatrix();
    cameraTransition = null;
    controls.update();
    return;
  }

  cameraTransition = {
    start: performance.now(),
    duration: 720,
    from: cam.position.clone(),
    to: pos,
    fromTarget: controls.target.clone(),
    target: center,
    fromZoom: camOrtho.zoom,
    toZoom: zoom
  };
}

function toggleCamera() {
  if (!modelReady) return;
  cameraTransition = null;
  const pos = cam.position.clone();
  const target = controls.target.clone();
  const distance = pos.distanceTo(target);
  const auto = controls.autoRotate;
  const halfHeight = cam.isPerspectiveCamera
    ? (distance * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / cam.zoom
    : 320 / cam.zoom;

  orthoMode = !orthoMode;
  cam = orthoMode ? camOrtho : camPersp;

  if (orthoMode) {
    cam.position.copy(pos);
    cam.zoom = 320 / Math.max(1, halfHeight);
  } else {
    cam.zoom = 1;
    const d = halfHeight / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    cam.position.copy(target).addScaledVector(pos.clone().sub(target).normalize(), d);
  }

  cam.up.copy(Z_UP);
  cam.updateProjectionMatrix();
  createControls(target, auto);
  syncUI();
  toast(orthoMode ? 'Orthographic projection' : 'Perspective projection');
}

function resize() {
  if (!renderer) return;
  const w = Math.max(1, $('viewport').clientWidth);
  const h = Math.max(1, $('viewport').clientHeight);
  const aspect = w / h;
  camPersp.aspect = aspect;
  camPersp.updateProjectionMatrix();
  camOrtho.left = -320 * aspect;
  camOrtho.right = 320 * aspect;
  camOrtho.top = 320;
  camOrtho.bottom = -320;
  camOrtho.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

/* ---------- Animation Loop ---------- */
function applyPresentation() {
  if (!modelReady) return;
  for (const [name, g] of Object.entries(groups)) {
    if (name === 'Enclosure_Lid' && lidPivot) {
      g.position.copy(basePos[name]);
      continue;
    }
    const offset = EXPL[name] || [0, 0, 0];
    g.position.copy(basePos[name]).addScaledVector(vec(offset), curExp);
  }
  if (lidPivot) {
    // Stage 1 (0..1/3): lift 34 mm vertically to clear gasket lip.
    // Stage 2 (1/3..1): hinge upward (-108 deg around +X at rear-top edge).
    const lift = Math.min(1, lidProgress * 3) * 34;
    lidAngle = -Math.max(0, (lidProgress - 1 / 3) / (2 / 3)) * Math.PI * 0.6;
    lidPivot.position.copy(lidBase).addScaledVector(vec(EXPL.Enclosure_Lid), curExp);
    lidPivot.position.z += lift;
    lidPivot.rotation.set(lidAngle, 0, 0);
  }
  assemblyRoot.updateMatrixWorld(true);
}

function animate(time) {
  rafId = requestAnimationFrame(animate);
  const dt = Math.min(0.1, (time - (lastTime || time)) / 1000);
  lastTime = time;
  const ease = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);

  if (modelReady) {
    curExp += (targetExp - curExp) * ease;
    if (Math.abs(targetExp - curExp) < 0.0001) curExp = targetExp;

    const lidTarget = lidOpen ? 1 : 0;
    lidProgress += (lidTarget - lidProgress) * ease;
    if (Math.abs(lidTarget - lidProgress) < 0.0001) lidProgress = lidTarget;

    applyPresentation();

    if (selectionPulse > 0 && selected && groups[selected]) {
      selectionPulse = Math.max(0, selectionPulse - dt * 1.5);
      const intensity = 0.45 + Math.sin(selectionPulse * Math.PI) * 0.38;
      groups[selected].traverse(m => {
        if (m.isMesh) QatraMaterials.forEachMaterial(m, mat => { mat.emissiveIntensity = intensity; });
      });
    }
  }

  if (cameraTransition) {
    const t = cameraTransition.duration
      ? Math.min(1, (time - cameraTransition.start) / cameraTransition.duration)
      : 1;
    const s = t * t * (3 - 2 * t);
    cam.position.lerpVectors(cameraTransition.from, cameraTransition.to, s);
    controls.target.lerpVectors(cameraTransition.fromTarget, cameraTransition.target, s);
    camOrtho.zoom = THREE.MathUtils.lerp(cameraTransition.fromZoom, cameraTransition.toZoom, s);
    camOrtho.updateProjectionMatrix();
    if (t >= 1) cameraTransition = null;
  }

  controls.update();
  scene.updateMatrixWorld(true);
  cam.updateMatrixWorld(true);

  const aboveFloor = cam.position.z > ground.position.z + 2;
  const explodeFloorOffset = Math.min(0, -72 * curExp);
  const baseFloorZ = (originalBounds.Supports ? originalBounds.Supports.min[2] : 0) - modelCenter.z;
  const curFloorZ = baseFloorZ + explodeFloorOffset;
  ground.position.z = curFloorZ;
  shadowPlane.position.z = curFloorZ + 0.18;
  halo.position.z = curFloorZ + 0.25;
  ring.position.z = curFloorZ + 0.35;
  grid.position.z = curFloorZ + 0.22;
  ground.visible = aboveFloor;
  shadowPlane.visible = aboveFloor && curExp < 0.35;
  if (grid) grid.visible = floorVisible && aboveFloor;
  if (halo) halo.visible = floorVisible && aboveFloor;
  if (ring) ring.visible = floorVisible && aboveFloor;
  if (scene.fog) {
    // Pull fog far back during exploded view so all separated layers remain crisp.
    scene.fog.near = curExp > 0.25 ? 2800 : 1200;
    scene.fog.far  = curExp > 0.25 ? 6800 : 2800;
  }

  if (modelReady && frameCount % 2 === 0) {
    updateLabels();
    updateDimensions();
  }

  renderer.render(scene, cam);
  frameCount++;
}

function disposeScene() {
  cancelAnimationFrame(rafId);
  if (resizeObserver) resizeObserver.disconnect();
  if (controls) controls.dispose();
  if (scene) {
    scene.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m.map) m.map.dispose();
          if (m.bumpMap) m.bumpMap.dispose();
          if (m.roughnessMap) m.roughnessMap.dispose();
          m.dispose();
        }
      }
    });
  }
  if (envRT) envRT.dispose();
  if (renderer) renderer.dispose();
}

/* ---------- Diagnostic / Automation Hook ---------- */
window.qatraDebug = {
  snapshot: () => ({
    ready: modelReady,
    source: modelSource,
    names: Object.keys(groups),
    selected,
    currentMode,
    cameraType: cam ? cam.type : null,
    orthoMode,
    cameraPosition: cam ? cam.position.toArray() : null,
    target: controls ? controls.target.toArray() : null,
    explosion: curExp,
    lidOpen,
    lidProgress,
    lidAngle,
    shellVisible,
    xray,
    labelsVisible,
    dimsVisible,
    floorVisible,
    groundZ: ground ? ground.position.z : null,
    modelMinZ: originalBounds.Supports ? originalBounds.Supports.min[2] - modelCenter.z : null,
    triangles: totalTris,
    bounds: originalBounds,
    errors: readyErrors.slice()
  }),
  setMode: m => setMode(m),
  setView: v => setView(v),
  select: n => select(n),
  reset: () => resetAssembly(),
  setExplode: v => {
    targetExp = Math.max(0, Math.min(1, v));
    $('explode').value = String(Math.round(targetExp * 100));
    $('expVal').textContent = Math.round(targetExp * 100) + '%';
  },
  setLid: open => {
    lidOpen = !!open;
    syncUI();
  }
};

try {
  init();
} catch (error) {
  fail(error);
}
