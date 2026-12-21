/* QATRA SENSE — Procedural PBR Material & Creased-Normal Engine
   Zero external textures or CDNs. Original CAD triangle positions are preserved untouched.
   No invented manufacturer branding or certification claims. */
'use strict';

(function (global) {
  const _texCache = Object.create(null);

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function toTexture(canvas, srgb = false, repeat = 1) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.anisotropy = 4;
    if (srgb) tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  /* ---------- Smooth Crease-Angle Normals (preserves sharp edges!) ---------- */
  function computeCreasedNormals(geometry, creaseDeg = 42) {
    const pos = geometry.getAttribute('position');
    if (!pos) return;
    const count = pos.count;
    if (count < 3) return;

    const triCount = Math.floor(count / 3);
    const faceNormals = new Float32Array(triCount * 3);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    const ab = new THREE.Vector3(), ac = new THREE.Vector3(), fn = new THREE.Vector3();

    // Spatial quantization key (0.01 mm precision)
    const buckets = new Map();
    for (let t = 0; t < triCount; t++) {
      const i0 = t * 3, i1 = i0 + 1, i2 = i0 + 2;
      a.fromBufferAttribute(pos, i0);
      b.fromBufferAttribute(pos, i1);
      c.fromBufferAttribute(pos, i2);
      ab.subVectors(b, a);
      ac.subVectors(c, a);
      fn.crossVectors(ab, ac);
      const len = fn.length();
      if (len > 1e-10) fn.divideScalar(len);
      else fn.set(0, 0, 1);

      faceNormals[t * 3]     = fn.x;
      faceNormals[t * 3 + 1] = fn.y;
      faceNormals[t * 3 + 2] = fn.z;

      for (let k = 0; k < 3; k++) {
        const vi = i0 + k;
        const key = Math.round(pos.getX(vi) * 100) + '|' +
                    Math.round(pos.getY(vi) * 100) + '|' +
                    Math.round(pos.getZ(vi) * 100);
        let list = buckets.get(key);
        if (!list) { list = []; buckets.set(key, list); }
        list.push(t);
      }
    }

    const cosThresh = Math.cos(THREE.MathUtils.degToRad(creaseDeg));
    const normals = new Float32Array(count * 3);

    for (let t = 0; t < triCount; t++) {
      const fx = faceNormals[t * 3], fy = faceNormals[t * 3 + 1], fz = faceNormals[t * 3 + 2];
      for (let k = 0; k < 3; k++) {
        const vi = t * 3 + k;
        const key = Math.round(pos.getX(vi) * 100) + '|' +
                    Math.round(pos.getY(vi) * 100) + '|' +
                    Math.round(pos.getZ(vi) * 100);
        const adj = buckets.get(key);
        let sx = fx, sy = fy, sz = fz;
        if (adj && adj.length > 1 && adj.length <= 24) {
          sx = 0; sy = 0; sz = 0;
          for (let j = 0; j < adj.length; j++) {
            const nt = adj[j];
            const nx = faceNormals[nt * 3], ny = faceNormals[nt * 3 + 1], nz = faceNormals[nt * 3 + 2];
            if (fx * nx + fy * ny + fz * nz >= cosThresh) {
              sx += nx; sy += ny; sz += nz;
            }
          }
          const sl = Math.hypot(sx, sy, sz);
          if (sl > 1e-8) { sx /= sl; sy /= sl; sz /= sl; }
          else { sx = fx; sy = fy; sz = fz; }
        }
        normals[vi * 3]     = sx;
        normals[vi * 3 + 1] = sy;
        normals[vi * 3 + 2] = sz;
      }
    }

    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  }

  /* ---------- Automatic Planar / Box UVs (non-destructive runtime attribute) ---------- */
  function applyUVs(geometry, mode = 'box', scaleMm = 80) {
    const pos = geometry.getAttribute('position');
    const norm = geometry.getAttribute('normal');
    if (!pos) return;
    geometry.computeBoundingBox();
    const bb = geometry.boundingBox;
    const dx = Math.max(0.001, bb.max.x - bb.min.x);
    const dy = Math.max(0.001, bb.max.y - bb.min.y);
    const dz = Math.max(0.001, bb.max.z - bb.min.z);
    const uvs = new Float32Array(pos.count * 2);

    if (mode === 'top') {
      for (let i = 0; i < pos.count; i++) {
        uvs[i * 2]     = (pos.getX(i) - bb.min.x) / dx;
        uvs[i * 2 + 1] = (pos.getY(i) - bb.min.y) / dy;
      }
    } else if (mode === 'cylinderZ') {
      const cx = (bb.min.x + bb.max.x) * 0.5;
      const cy = (bb.min.y + bb.max.y) * 0.5;
      for (let i = 0; i < pos.count; i++) {
        const ang = Math.atan2(pos.getY(i) - cy, pos.getX(i) - cx);
        uvs[i * 2]     = (ang + Math.PI) / (Math.PI * 2);
        uvs[i * 2 + 1] = (pos.getZ(i) - bb.min.z) / dz;
      }
    } else {
      // Tri-planar box projection in mm
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const nx = norm ? Math.abs(norm.getX(i)) : 0;
        const ny = norm ? Math.abs(norm.getY(i)) : 0;
        const nz = norm ? Math.abs(norm.getZ(i)) : 1;
        if (nz >= nx && nz >= ny) {
          uvs[i * 2] = x / scaleMm; uvs[i * 2 + 1] = y / scaleMm;
        } else if (nx >= ny) {
          uvs[i * 2] = y / scaleMm; uvs[i * 2 + 1] = z / scaleMm;
        } else {
          uvs[i * 2] = x / scaleMm; uvs[i * 2 + 1] = z / scaleMm;
        }
      }
    }
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }

  /* ---------- Reorder Triangles into Material Groups (preserves exact positions!) ---------- */
  function splitGeometryByPredicate(geometry, numMaterials, classifyTri) {
    const pos = geometry.getAttribute('position');
    const norm = geometry.getAttribute('normal');
    const uv = geometry.getAttribute('uv');
    const triCount = Math.floor(pos.count / 3);
    const buckets = Array.from({ length: numMaterials }, () => []);

    for (let t = 0; t < triCount; t++) {
      const i0 = t * 3;
      const cx = (pos.getX(i0) + pos.getX(i0 + 1) + pos.getX(i0 + 2)) / 3;
      const cy = (pos.getY(i0) + pos.getY(i0 + 1) + pos.getY(i0 + 2)) / 3;
      const cz = (pos.getZ(i0) + pos.getZ(i0 + 1) + pos.getZ(i0 + 2)) / 3;
      const minZ = Math.min(pos.getZ(i0), pos.getZ(i0 + 1), pos.getZ(i0 + 2));
      const maxZ = Math.max(pos.getZ(i0), pos.getZ(i0 + 1), pos.getZ(i0 + 2));
      const nz = norm ? (norm.getZ(i0) + norm.getZ(i0 + 1) + norm.getZ(i0 + 2)) / 3 : 0;
      const mi = Math.max(0, Math.min(numMaterials - 1, classifyTri(cx, cy, cz, minZ, maxZ, nz)));
      buckets[mi].push(t);
    }

    const newPos = new Float32Array(pos.count * 3);
    const newNorm = norm ? new Float32Array(norm.count * 3) : null;
    const newUv = uv ? new Float32Array(uv.count * 2) : null;

    geometry.clearGroups();
    let writeVert = 0;
    for (let mi = 0; mi < numMaterials; mi++) {
      const list = buckets[mi];
      if (!list.length) continue;
      const start = writeVert;
      for (let k = 0; k < list.length; k++) {
        const srcV = list[k] * 3;
        for (let v = 0; v < 3; v++) {
          const si = srcV + v, di = writeVert++;
          newPos[di * 3]     = pos.getX(si);
          newPos[di * 3 + 1] = pos.getY(si);
          newPos[di * 3 + 2] = pos.getZ(si);
          if (newNorm) {
            newNorm[di * 3]     = norm.getX(si);
            newNorm[di * 3 + 1] = norm.getY(si);
            newNorm[di * 3 + 2] = norm.getZ(si);
          }
          if (newUv) {
            newUv[di * 2]     = uv.getX(si);
            newUv[di * 2 + 1] = uv.getY(si);
          }
        }
      }
      geometry.addGroup(start, writeVert - start, mi);
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(newPos, 3));
    if (newNorm) geometry.setAttribute('normal', new THREE.BufferAttribute(newNorm, 3));
    if (newUv) geometry.setAttribute('uv', new THREE.BufferAttribute(newUv, 2));
  }

  /* ---------- Procedural Surface Textures ---------- */
  function getPolymerMaps(key, baseRGB, grainAmp = 9, roughBase = 165, roughAmp = 24) {
    if (_texCache[key]) return _texCache[key];
    const sz = 256, rng = seededRandom(key.length * 913 + baseRGB[0] * 7);
    const colC = makeCanvas(sz, sz), bC = makeCanvas(sz, sz), rC = makeCanvas(sz, sz);
    const cc = colC.getContext('2d'), bc = bC.getContext('2d'), rc = rC.getContext('2d');
    const cImg = cc.createImageData(sz, sz), bImg = bc.createImageData(sz, sz), rImg = rc.createImageData(sz, sz);

    for (let i = 0; i < sz * sz; i++) {
      const n = (rng() - 0.5) * 2;
      const p = i * 4;
      cImg.data[p]     = Math.max(0, Math.min(255, baseRGB[0] + n * grainAmp));
      cImg.data[p + 1] = Math.max(0, Math.min(255, baseRGB[1] + n * grainAmp));
      cImg.data[p + 2] = Math.max(0, Math.min(255, baseRGB[2] + n * grainAmp));
      cImg.data[p + 3] = 255;

      const bv = Math.max(0, Math.min(255, 128 + n * 48));
      bImg.data[p] = bImg.data[p + 1] = bImg.data[p + 2] = bv; bImg.data[p + 3] = 255;

      const rv = Math.max(0, Math.min(255, roughBase + n * roughAmp));
      rImg.data[p] = rImg.data[p + 1] = rImg.data[p + 2] = rv; rImg.data[p + 3] = 255;
    }
    cc.putImageData(cImg, 0, 0);
    bc.putImageData(bImg, 0, 0);
    rc.putImageData(rImg, 0, 0);
    return (_texCache[key] = {
      map: toTexture(colC, true, 1),
      bumpMap: toTexture(bC, false, 1),
      roughnessMap: toTexture(rC, false, 1)
    });
  }

  function getBrushedMetalMaps(key, baseRGB, roughBase = 72, roughAmp = 34) {
    if (_texCache[key]) return _texCache[key];
    const sz = 256, rng = seededRandom(key.length * 421 + baseRGB[2] * 13);
    const colC = makeCanvas(sz, sz), bC = makeCanvas(sz, sz), rC = makeCanvas(sz, sz);
    const cc = colC.getContext('2d'), bc = bC.getContext('2d'), rc = rC.getContext('2d');

    cc.fillStyle = `rgb(${baseRGB[0]},${baseRGB[1]},${baseRGB[2]})`;
    cc.fillRect(0, 0, sz, sz);
    bc.fillStyle = 'rgb(128,128,128)'; bc.fillRect(0, 0, sz, sz);
    rc.fillStyle = `rgb(${roughBase},${roughBase},${roughBase})`; rc.fillRect(0, 0, sz, sz);

    for (let y = 0; y < sz; y++) {
      const s = (rng() - 0.5) * 2;
      const a = 0.04 + Math.abs(s) * 0.08;
      cc.fillStyle = s > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      cc.fillRect(0, y, sz, 1);

      const bv = Math.round(128 + s * 42);
      bc.fillStyle = `rgb(${bv},${bv},${bv})`;
      bc.fillRect(0, y, sz, 1);

      const rv = Math.max(20, Math.min(220, Math.round(roughBase + s * roughAmp)));
      rc.fillStyle = `rgb(${rv},${rv},${rv})`;
      rc.fillRect(0, y, sz, 1);
    }
    return (_texCache[key] = {
      map: toTexture(colC, true, 1),
      bumpMap: toTexture(bC, false, 1),
      roughnessMap: toTexture(rC, false, 1)
    });
  }

  /* ---------- Bespoke Electronic PCB / Module Textures (No invented brands) ---------- */
  function drawPinRow(ctx, x0, y0, count, step, horizontal, padColor = '#d8b468', holeColor = '#18241d') {
    for (let i = 0; i < count; i++) {
      const x = horizontal ? x0 + i * step : x0;
      const y = horizontal ? y0 : y0 + i * step;
      ctx.fillStyle = padColor;
      ctx.beginPath(); ctx.arc(x, y, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = holeColor;
      ctx.beginPath(); ctx.arc(x, y, 2.3, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawTraces(ctx, w, h, seed, color = 'rgba(42,158,92,0.55)') {
    const rng = seededRandom(seed);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    for (let i = 0; i < 42; i++) {
      let x = rng() * w, y = rng() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 3; s++) {
        const horiz = rng() > 0.45;
        const len = 18 + rng() * 68;
        if (horiz) x += (rng() > 0.5 ? 1 : -1) * len;
        else y += (rng() > 0.5 ? 1 : -1) * len;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#c8a85c';
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  function getPCBTexture(variant) {
    const key = 'pcb_' + variant;
    if (_texCache[key]) return _texCache[key];
    const w = 512, h = 384;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    // FR4 Solder mask base
    const baseColors = {
      esp32:   '#0f5832',
      main:    '#0d5a33',
      microsd: '#0f5c35',
      gsm:     '#124f34',
      bms:     '#115a36',
      dcdc:    '#14563d'
    };
    ctx.fillStyle = baseColors[variant] || '#0f5a33';
    ctx.fillRect(0, 0, w, h);

    // Subtle woven fiberglass grid
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 12) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 12) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    drawTraces(ctx, w, h, variant.length * 1337, variant === 'dcdc' ? 'rgba(65,175,130,0.48)' : 'rgba(54,178,104,0.52)');

    // Silkscreen perimeter frame
    ctx.strokeStyle = 'rgba(235,244,238,0.68)';
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    if (variant === 'esp32') {
      // Pin header rows
      drawPinRow(ctx, 44, 28, 15, 29, true);
      drawPinRow(ctx, 44, h - 28, 15, 29, true);
      // Black module carrier
      ctx.fillStyle = '#181c22';
      ctx.fillRect(150, 62, 260, h - 124);
      // Silver RF shield can
      const g = ctx.createLinearGradient(170, 82, 340, h - 82);
      g.addColorStop(0, '#cfd6dc'); g.addColorStop(0.5, '#9ea8b2'); g.addColorStop(1, '#c7cfd6');
      ctx.fillStyle = g;
      ctx.fillRect(172, 82, 168, h - 164);
      ctx.strokeStyle = '#6c7580'; ctx.lineWidth = 2; ctx.strokeRect(172, 82, 168, h - 164);
      // Meander PCB antenna on right end
      ctx.strokeStyle = '#d4b362'; ctx.lineWidth = 6;
      for (let i = 0; i < 4; i++) {
        const ax = 362 + i * 16;
        ctx.beginPath(); ctx.moveTo(ax, 100); ctx.lineTo(ax, h - 100); ctx.stroke();
      }
      // Micro-USB silver port on left edge
      ctx.fillStyle = '#bcc6cf';
      ctx.fillRect(14, h / 2 - 42, 48, 84);
      ctx.fillStyle = '#14181e';
      ctx.fillRect(22, h / 2 - 28, 28, 56);
      // Dual buttons EN/BOOT
      ctx.fillStyle = '#252a32';
      ctx.fillRect(88, 92, 28, 28); ctx.fillRect(88, h - 120, 28, 28);
      ctx.fillStyle = '#cfd6dc';
      ctx.beginPath(); ctx.arc(102, 106, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(102, h - 106, 8, 0, Math.PI * 2); ctx.fill();
      // Label
      ctx.fillStyle = 'rgba(240,248,242,0.85)';
      ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
      ctx.fillText('MCU · WiFi/BLE', 256, h / 2 + 7);
    } else if (variant === 'main') {
      // Main controller carrier board
      // Mounting holes at corners
      for (const [mx, my] of [[28, 28], [w - 28, 28], [28, h - 28], [w - 28, h - 28]]) {
        ctx.fillStyle = '#d6b668'; ctx.beginPath(); ctx.arc(mx, my, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0c1218'; ctx.beginPath(); ctx.arc(mx, my, 6, 0, Math.PI * 2); ctx.fill();
      }
      // Large black IC chips
      ctx.fillStyle = '#161a20';
      ctx.fillRect(110, 100, 96, 96);
      ctx.fillRect(250, 118, 66, 66);
      // Metallic IC legs
      ctx.fillStyle = '#bfc8d1';
      for (let i = 0; i < 8; i++) {
        ctx.fillRect(102, 110 + i * 11, 8, 5); ctx.fillRect(206, 110 + i * 11, 8, 5);
        ctx.fillRect(120 + i * 11, 92, 5, 8); ctx.fillRect(120 + i * 11, 196, 5, 8);
      }
      // Green/blue terminal block silkscreen along bottom
      ctx.fillStyle = '#1e5e8c';
      ctx.fillRect(72, h - 68, 160, 42);
      ctx.fillRect(272, h - 68, 160, 42);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#cfd6dc';
        ctx.beginPath(); ctx.arc(96 + i * 36, h - 47, 9, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(296 + i * 36, h - 47, 9, 0, Math.PI * 2); ctx.fill();
      }
      // Pin headers & decoupling caps
      drawPinRow(ctx, 56, 70, 8, 22, false);
      drawPinRow(ctx, 380, 62, 10, 22, false);
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#a87d43' : '#232830';
        ctx.fillRect(110 + i * 22, 232, 14, 24);
      }
      ctx.fillStyle = 'rgba(235,245,238,0.82)';
      ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
      ctx.fillText('MAIN INTERFACE PCB', w / 2, 46);
    } else if (variant === 'microsd') {
      drawPinRow(ctx, 48, 36, 6, 32, true, '#d8b468');
      // Silver SD card socket
      const g = ctx.createLinearGradient(70, 80, 442, 330);
      g.addColorStop(0, '#d2d9e0'); g.addColorStop(0.5, '#9ea8b2'); g.addColorStop(1, '#c8d0d8');
      ctx.fillStyle = g;
      ctx.fillRect(68, 86, w - 136, h - 122);
      ctx.strokeStyle = '#65707a'; ctx.lineWidth = 3; ctx.strokeRect(68, 86, w - 136, h - 122);
      ctx.fillStyle = 'rgba(30,40,50,0.6)';
      ctx.font = 'bold 26px monospace'; ctx.textAlign = 'center';
      ctx.fillText('MICRO SD', w / 2, h / 2 + 24);
    } else if (variant === 'gsm') {
      // Metallic GSM RF shield
      const g = ctx.createLinearGradient(80, 60, 380, 300);
      g.addColorStop(0, '#c8d0d8'); g.addColorStop(0.5, '#98a3ae'); g.addColorStop(1, '#c2cbd3');
      ctx.fillStyle = g;
      ctx.fillRect(88, 66, 260, 230);
      ctx.strokeStyle = '#5f6b76'; ctx.lineWidth = 3; ctx.strokeRect(88, 66, 260, 230);
      // Gold SMA antenna pad
      ctx.fillStyle = '#d4a64a';
      ctx.beginPath(); ctx.arc(432, 118, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#182028';
      ctx.beginPath(); ctx.arc(432, 118, 12, 0, Math.PI * 2); ctx.fill();
      // Header pads
      drawPinRow(ctx, 44, 70, 9, 30, false);
      ctx.fillStyle = 'rgba(25,35,44,0.75)';
      ctx.font = 'bold 24px monospace'; ctx.textAlign = 'center';
      ctx.fillText('GSM MODULE', 218, 188);
    } else if (variant === 'bms') {
      // Balance pads & MOSFET row
      drawPinRow(ctx, 48, 36, 6, 40, false, '#d8b468');
      ctx.fillStyle = '#181c22';
      for (let i = 0; i < 6; i++) ctx.fillRect(108 + i * 54, 96, 40, 56);
      // Shunt resistors
      ctx.fillStyle = '#303842';
      for (let i = 0; i < 4; i++) ctx.fillRect(128 + i * 68, 224, 48, 28);
      // White JST balance connector
      ctx.fillStyle = '#dfe5ea';
      ctx.fillRect(w - 92, 92, 54, 186);
      ctx.fillStyle = 'rgba(235,245,238,0.88)';
      ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
      ctx.fillText('3S BMS · PROTECTION', w / 2, 54);
    } else {
      // DC-DC converter PCB
      ctx.fillStyle = '#20262e';
      ctx.fillRect(140, 96, 150, 150); // shielded inductor
      ctx.strokeStyle = '#606b76'; ctx.lineWidth = 4; ctx.strokeRect(140, 96, 150, 150);
      ctx.fillStyle = '#b4bec8';
      ctx.beginPath(); ctx.arc(82, 160, 42, 0, Math.PI * 2); ctx.fill(); // electrolytic cap
      ctx.beginPath(); ctx.arc(412, 160, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e5e96';
      ctx.fillRect(318, 250, 48, 52); // blue trimpot
      ctx.fillStyle = '#d4a64a';
      ctx.beginPath(); ctx.arc(342, 276, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(235,245,238,0.88)';
      ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
      ctx.fillText('DC-DC · 12V → 5V', w / 2, 52);
    }

    const tex = toTexture(c, true, 1);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return (_texCache[key] = tex);
  }

  function getRelayTopTexture() {
    if (_texCache.relay_top) return _texCache.relay_top;
    const c = makeCanvas(512, 384), ctx = c.getContext('2d');
    ctx.fillStyle = '#1a5699';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = 'rgba(230,242,255,0.6)'; ctx.lineWidth = 5;
    ctx.strokeRect(18, 18, 476, 348);
    ctx.fillStyle = '#eaf4ff';
    ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('OPTO RELAY', 256, 150);
    ctx.font = '24px monospace';
    ctx.fillStyle = '#c8e2fc';
    ctx.fillText('12V DC COIL · SPDT', 256, 200);
    ctx.fillText('NO  ·  COM  ·  NC', 256, 290);
    const tex = toTexture(c, true, 1);
    tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    return (_texCache.relay_top = tex);
  }

  function getBatteryTexture() {
    if (_texCache.battery_wrap) return _texCache.battery_wrap;
    const c = makeCanvas(512, 384), ctx = c.getContext('2d');
    // Satin industrial slate-blue PVC heat-shrink wrap with 3-cell shading
    ctx.fillStyle = '#1d5687';
    ctx.fillRect(0, 0, 512, 384);
    for (let i = 0; i < 3; i++) {
      const y0 = i * (384 / 3);
      const g = ctx.createLinearGradient(0, y0, 0, y0 + 128);
      g.addColorStop(0, 'rgba(0,0,0,0.34)');
      g.addColorStop(0.28, 'rgba(255,255,255,0.12)');
      g.addColorStop(0.72, 'rgba(0,0,0,0.06)');
      g.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = g;
      ctx.fillRect(0, y0, 512, 128);
    }
    // Generic technical label band (no invented brand, softer luminance so it never clips)
    ctx.fillStyle = 'rgba(186,200,214,0.92)';
    ctx.fillRect(62, 118, 388, 148);
    ctx.fillStyle = '#0e1e2e';
    ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('3S Li-ion PACK', 256, 174);
    ctx.font = 'bold 22px monospace';
    ctx.fillStyle = '#174268';
    ctx.fillText('11.1 V NOM · 12.6 V MAX', 256, 214);
    ctx.font = '16px monospace';
    ctx.fillStyle = '#33485b';
    ctx.fillText('WITH BMS · DO NOT SHORT CIRCUIT', 256, 246);
    const tex = toTexture(c, true, 1);
    tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    return (_texCache.battery_wrap = tex);
  }

  /* ---------- Build Complete Per-Component Materials ---------- */
  function buildComponentMaterial(name, mesh) {
    const geo = mesh.geometry;
    geo.computeBoundingBox();
    const bb = geo.boundingBox;

    // Smooth curved CAD surfaces while keeping crisp 90° edges
    computeCreasedNormals(geo, 42);

    const polymerDark = () => {
      const t = getPolymerMaps('enc_graphite_v2', [29, 34, 41], 6, 178, 22);
      return new THREE.MeshStandardMaterial({
        color: 0xffffff, map: t.map, bumpMap: t.bumpMap, bumpScale: 0.16,
        roughnessMap: t.roughnessMap, roughness: 0.94, metalness: 0.10,
        envMapIntensity: 0.42, side: THREE.DoubleSide
      });
    };

    const polymerLid = () => {
      const t = getPolymerMaps('enc_lid_v2', [36, 42, 50], 6, 172, 20);
      return new THREE.MeshStandardMaterial({
        color: 0xffffff, map: t.map, bumpMap: t.bumpMap, bumpScale: 0.14,
        roughnessMap: t.roughnessMap, roughness: 0.92, metalness: 0.12,
        envMapIntensity: 0.46, side: THREE.DoubleSide
      });
    };

    const epdmRubber = (hex = 0x13161b) => new THREE.MeshStandardMaterial({
      color: hex, roughness: 0.86, metalness: 0.02, envMapIntensity: 0.22, side: THREE.DoubleSide
    });

    const stainless = (key = 'ss_pipe', rough = 0.20) => {
      const t = getBrushedMetalMaps(key + '_v2', [184, 192, 200], Math.round(rough * 255), 28);
      return new THREE.MeshStandardMaterial({
        color: 0xffffff, map: t.map, bumpMap: t.bumpMap, bumpScale: 0.06,
        roughnessMap: t.roughnessMap, roughness: 0.82, metalness: 0.96,
        envMapIntensity: 1.15, side: THREE.DoubleSide
      });
    };

    const aluminium = () => {
      const t = getBrushedMetalMaps('alum_plate', [176, 186, 196], 82, 28);
      return new THREE.MeshStandardMaterial({
        color: 0xffffff, map: t.map, bumpMap: t.bumpMap, bumpScale: 0.09,
        roughnessMap: t.roughnessMap, roughness: 0.88, metalness: 0.86,
        envMapIntensity: 0.92, side: THREE.DoubleSide
      });
    };

    const brass = () => {
      const t = getBrushedMetalMaps('brass_metal', [204, 160, 82], 68, 28);
      return new THREE.MeshStandardMaterial({
        color: 0xffffff, map: t.map, bumpMap: t.bumpMap, bumpScale: 0.07,
        roughnessMap: t.roughnessMap, roughness: 0.82, metalness: 0.92,
        envMapIntensity: 1.1, side: THREE.DoubleSide
      });
    };

    const pcbSubstrate = variant => new THREE.MeshStandardMaterial({
      color: 0xffffff, map: getPCBTexture(variant),
      roughness: 0.56, metalness: 0.16, envMapIntensity: 0.52, side: THREE.DoubleSide
    });

    const icEpoxy = () => new THREE.MeshStandardMaterial({
      color: 0x1a1f26, roughness: 0.48, metalness: 0.08, envMapIntensity: 0.42, side: THREE.DoubleSide
    });

    switch (name) {
      case 'Enclosure_Body':
        applyUVs(geo, 'box', 65);
        return polymerDark();

      case 'Enclosure_Lid': {
        applyUVs(geo, 'box', 65);
        const mLid = polymerLid();
        const mGasket = epdmRubber(0x111519);
        splitGeometryByPredicate(geo, 2, (cx, cy, cz, minZ, maxZ) => (cz < 228.8 ? 1 : 0));
        return [mLid, mGasket];
      }

      case 'Mounting_Brackets':
        applyUVs(geo, 'box', 45);
        return stainless('ss_bracket', 0.30);

      case 'Charging_Port_Cap':
        applyUVs(geo, 'box', 25);
        return epdmRubber(0x171c22);

      case 'Mounting_Plate':
        applyUVs(geo, 'box', 75);
        return aluminium();

      case 'Standoffs':
        applyUVs(geo, 'box', 25);
        return brass();

      case 'Pipes':
        applyUVs(geo, 'box', 55);
        return stainless('ss_pipe', 0.22);

      case 'Supports': {
        applyUVs(geo, 'box', 40);
        const t = getPolymerMaps('powder_steel', [56, 65, 76], 6, 128, 22);
        return new THREE.MeshStandardMaterial({
          color: 0xffffff, map: t.map, bumpMap: t.bumpMap, bumpScale: 0.1,
          roughnessMap: t.roughnessMap, roughness: 0.9, metalness: 0.58,
          envMapIntensity: 0.65, side: THREE.DoubleSide
        });
      }

      case 'PressureSensor': {
        applyUVs(geo, 'cylinderZ', 30);
        const mBody = stainless('ss_pressure', 0.18);
        const mCap = epdmRubber(0x1a2028);
        splitGeometryByPredicate(geo, 2, (cx, cy, cz) => (cz > 109.0 ? 1 : 0));
        return [mBody, mCap];
      }

      case 'MotorizedValve': {
        applyUVs(geo, 'box', 45);
        const mBrass = brass();
        const mActuator = new THREE.MeshStandardMaterial({
          color: 0x15314d, roughness: 0.36, metalness: 0.30,
          envMapIntensity: 0.72, side: THREE.DoubleSide
        });
        const mCap = stainless('ss_valve_cap', 0.24);
        splitGeometryByPredicate(geo, 3, (cx, cy, cz) => {
          if (cz < 63.0) return 0;      // Brass valve body
          if (cz > 113.5) return 2;     // Metallic indicator / shaft collar
          return 1;                     // Deep industrial navy actuator housing
        });
        return [mBrass, mActuator, mCap];
      }

      case 'FlowSensor': {
        applyUVs(geo, 'box', 35);
        const t = getPolymerMaps('nylon_black', [32, 37, 44], 6, 148, 24);
        const mHousing = new THREE.MeshStandardMaterial({
          color: 0xffffff, map: t.map, bumpMap: t.bumpMap, bumpScale: 0.14,
          roughnessMap: t.roughnessMap, roughness: 0.92, metalness: 0.08,
          envMapIntensity: 0.5, side: THREE.DoubleSide
        });
        const mRing = stainless('ss_flow_ring', 0.28);
        // Subtle metallic accent on far-end connector collars
        splitGeometryByPredicate(geo, 2, (cx, cy, cz) => (cx < 6 || cx > 74 ? 1 : 0));
        return [mHousing, mRing];
      }

      case 'Cables':
        applyUVs(geo, 'box', 35);
        return epdmRubber(0x1b2129);

      case 'FlowArrows':
        return new THREE.MeshStandardMaterial({
          color: 0x22d3ee, emissive: 0x0a849e, emissiveIntensity: 0.62,
          roughness: 0.34, metalness: 0.1, envMapIntensity: 0.4, side: THREE.DoubleSide
        });

      case 'ESP32': {
        applyUVs(geo, 'top');
        const mPcb = pcbSubstrate('esp32');
        const mMetal = stainless('ss_rf', 0.22);
        splitGeometryByPredicate(geo, 2, (cx, cy, cz) => (cz > 158.3 ? 1 : 0));
        return [mPcb, mMetal];
      }

      case 'Main_PCB': {
        applyUVs(geo, 'top');
        const mPcb = pcbSubstrate('main');
        const mParts = icEpoxy();
        const mMetal = stainless('ss_pins', 0.26);
        splitGeometryByPredicate(geo, 3, (cx, cy, cz) => {
          if (cz < 157.4) return 0;     // Green FR4 PCB substrate
          if (cz > 165.0) return 2;     // Metallic pin/terminal tops
          return 1;                     // Black IC / terminal bodies
        });
        return [mPcb, mParts, mMetal];
      }

      case 'MicroSD': {
        applyUVs(geo, 'top');
        const mPcb = pcbSubstrate('microsd');
        const mCage = stainless('ss_sd', 0.22);
        splitGeometryByPredicate(geo, 2, (cx, cy, cz) => (cz > 156.9 ? 1 : 0));
        return [mPcb, mCage];
      }

      case 'GSM': {
        applyUVs(geo, 'top');
        const mPcb = pcbSubstrate('gsm');
        const mRf = stainless('ss_gsm', 0.22);
        const mGold = brass();
        splitGeometryByPredicate(geo, 3, (cx, cy, cz) => {
          if (cx > 198 && cz > 159) return 2;  // Gold SMA antenna port
          if (cz > 157.8) return 1;            // Silver RF shield
          return 0;
        });
        return [mPcb, mRf, mGold];
      }

      case 'Relay': {
        applyUVs(geo, 'top');
        const mPcb = pcbSubstrate('main');
        const mBlue = new THREE.MeshStandardMaterial({
          color: 0xffffff, map: getRelayTopTexture(),
          roughness: 0.36, metalness: 0.08, envMapIntensity: 0.58, side: THREE.DoubleSide
        });
        const mTerm = stainless('ss_term', 0.24);
        splitGeometryByPredicate(geo, 3, (cx, cy, cz) => {
          if (cz < 159.5) return 0;     // Lower carrier PCB
          if (cz > 191.5) return 2;     // Metallic screw/terminal clamps
          return 1;                     // Industrial blue relay housing
        });
        return [mPcb, mBlue, mTerm];
      }

      case 'DCDC': {
        applyUVs(geo, 'top');
        const mPcb = pcbSubstrate('dcdc');
        const mBody = icEpoxy();
        const mCap = aluminium();
        splitGeometryByPredicate(geo, 3, (cx, cy, cz) => {
          if (cz < 157.8) return 0;     // Power PCB
          if (cz > 176.0) return 2;     // Metallic cap / heatsink top
          return 1;                     // Inductor / components
        });
        return [mPcb, mBody, mCap];
      }

      case 'Battery': {
        applyUVs(geo, 'top');
        const mWrap = new THREE.MeshStandardMaterial({
          color: 0xffffff, map: getBatteryTexture(),
          roughness: 0.38, metalness: 0.14, envMapIntensity: 0.62, side: THREE.DoubleSide
        });
        const mTab = stainless('ss_nickel', 0.24);
        splitGeometryByPredicate(geo, 2, (cx, cy, cz) => (cx < 18.0 || cx > 83.0 ? 1 : 0));
        return [mWrap, mTab];
      }

      case 'BMS': {
        applyUVs(geo, 'top');
        const mPcb = pcbSubstrate('bms');
        const mChips = icEpoxy();
        splitGeometryByPredicate(geo, 2, (cx, cy, cz) => (cz > 158.6 ? 1 : 0));
        return [mPcb, mChips];
      }

      case 'Connectors': {
        applyUVs(geo, 'box', 20);
        const mPlastic = new THREE.MeshStandardMaterial({
          color: 0x1e5c42, roughness: 0.52, metalness: 0.05,
          envMapIntensity: 0.42, side: THREE.DoubleSide
        });
        const mScrew = stainless('ss_screw', 0.22);
        splitGeometryByPredicate(geo, 2, (cx, cy, cz) => (cz > 161.2 ? 1 : 0));
        return [mPlastic, mScrew];
      }

      default:
        applyUVs(geo, 'box', 50);
        return polymerDark();
    }
  }

  function forEachMaterial(mesh, fn) {
    if (!mesh || !mesh.material) return;
    if (Array.isArray(mesh.material)) mesh.material.forEach(fn);
    else fn(mesh.material);
  }

  global.QatraMaterials = {
    buildComponentMaterial,
    computeCreasedNormals,
    forEachMaterial
  };
})(window);
