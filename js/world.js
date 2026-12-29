/* The outside world: Medina, Dhul Hulayfah, the hills, the rest stop, Jeddah, Makkah, Mina, Muzdalifah, Arafat */
(function () {
  const GB = NS.GB, S = NS.S, W = NS.W = { roads: {}, col: [], zones: [], stopDates: [] };
  let X0 = -1000, Z0 = -700, NX = 184, NZ = 376, H; const CS = 12.5;
  /* value noise */
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
  const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  W.noise = noise;
  const mkRoad = pts => {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[2] || 0, p[1])), false, 'centripetal'), len = c.getLength(), n = Math.round(len / 5), q = c.getSpacedPoints(n);
    const r = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z); return { x: p.x, y: p.y, z: p.z, tx: (b.x - a.x) / l, tz: (b.z - a.z) / l, g: (b.y - a.y) / l }; }); r.step = len / n; r.len = len; return r;
  };
  let buckets = new Map(); const BK = 40;
  const nearIdx = (r, x, z) => { let b = 1e9, k = 0; for (let i = 0; i < r.length; i += 1) { const d = (r[i].x - x) ** 2 + (r[i].z - z) ** 2; if (d < b) { b = d; k = i; } } return [k, Math.sqrt(b)]; };
  W.nearIdx = nearIdx;
  W.nearRoad = (x, z) => { // closest road sample within about 60 m
    let best = null, bd = 1e9; const i = Math.floor(x / BK), j = Math.floor(z / BK);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = buckets.get((i + a) + ',' + (j + b)); if (l) for (const e of l) { const p = e[0][e[1]], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = e; } } }
    return best && { road: best[0], i: best[1], p: best[0][best[1]], d: Math.sqrt(bd) };
  };
  let FLAT = [[57, 455, 54, 44, 38], [300, 545, 130, 105, 45], [0, 40, 350, 320, 60], [-235, 640, 80, 70, 40], [-20, 1640, 75, 75, 45], [-450, 2440, 215, 185, 50], [0, 3560, 285, 240, 60], [410, 3440, 175, 75, 40], [690, 3530, 100, 75, 50], [960, 3610, 130, 110, 40]];
  const flatness = (x, z) => { let f = 0; for (const q of FLAT) { const d = Math.max(Math.abs(x - q[0]) - q[2], Math.abs(z - q[1]) - q[3]); f = Math.max(f, 1 - ss(0, q[4], d)); } return f; };
  W.y = (x, z) => { const u = (x - X0) / CS, v = (z - Z0) / CS, i = Math.max(0, Math.min(NX - 1, Math.floor(u))), j = Math.max(0, Math.min(NZ - 1, Math.floor(v))), f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j)), k = j * (NX + 1) + i; return f + g < 1 ? H[k] + (H[k + 1] - H[k]) * f + (H[k + NX + 1] - H[k]) * g : H[k + NX + 2] + (H[k + NX + 1] - H[k + NX + 2]) * (1 - f) + (H[k + 1] - H[k + NX + 2]) * (1 - g); };
  W.ramps = []; const ramp = (x, z, y) => { for (const r of W.ramps) { const dx = x - r.x, dz = z - r.z, s = Math.sin(r.h), c = Math.cos(r.h), u = dx * s + dz * c, v = dx * c - dz * s; if (Math.abs(v) < r.w / 2 && Math.abs(u) < r.l) y = Math.max(y, r.y * Math.min(1, (r.l - Math.abs(u)) / (r.l - .8))); } return y; };
  W.ground = (x, z) => W.ramps.length ? ramp(x, z, W.base(x, z)) : W.base(x, z); W.base = (x, z) => { const n = W.nearRoad(x, z); if (n && n.d < 9) { const p = n.p, t = (x - p.x) * p.tx + (z - p.z) * p.tz; return p.y + p.g * t; } return Math.max(W.y(x, z), -1); };
  const rect = (x, z, w, d) => W.col.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]);
  const inR = (rs, x, z, m) => rs.some(r => x > r[0] - m && x < r[1] + m && z > r[2] - m && z < r[3] + m);
  W.hit = (x, z, r) => { for (const c of W.near || W.col) if (x > c[0] - r && x < c[1] + r && z > c[2] - r && z < c[3] + r) return c; return null; };
  W.refreshNear = (x, z) => { W.near = W.col.filter(c => x > c[0] - 90 && x < c[1] + 90 && z > c[2] - 90 && z < c[3] + 90); };

  function city(o) { // grid city with houses
    const st = new GB(), b = new GB(), pl = [], la = [], r = NS.rng(o.seed), x0 = o.cx - o.nx * o.sp / 2, z0 = o.cz - o.nz * o.sp / 2, sw = 12;
    st.flat(x0 - 30, z0 - 30, x0 + o.nx * o.sp + 30, z0 + o.nz * o.sp + 30, .02, o.ground);
    for (let i = 0; i <= o.nx; i++) for (let j = 0; j < o.nz; j++) { const x = x0 + i * o.sp, z = z0 + (j + .5) * o.sp; if (inR(o.res, x, z, 0)) continue; st.flat(x - sw / 2, z - o.sp / 2, x + sw / 2, z + o.sp / 2, .05, '#6A6C70'); st.flat(x - sw / 2 - 2, z - o.sp / 2, x - sw / 2, z + o.sp / 2, .07, '#D9CDB6'); st.flat(x + sw / 2, z - o.sp / 2, x + sw / 2 + 2, z + o.sp / 2, .07, '#D9CDB6'); for (let q = -2; q <= 2; q++) st.flat(x - .15, z + q * 11 - 2.5, x + .15, z + q * 11 + 2.5, .09, '#F2EEDF'); if (j % 2 === 0) pl.push([x + 7.6, 0, z - 14, r() * 6, .9 + r() * .3], [x - 7.6, 0, z + 14, r() * 6, .9 + r() * .3]); else la.push([x - 7.3, 0, z, 0]); }
    for (let j = 0; j <= o.nz; j++) for (let i = 0; i < o.nx; i++) { const x = x0 + (i + .5) * o.sp, z = z0 + j * o.sp; if (inR(o.res, x, z, 0)) continue; st.flat(x - o.sp / 2 - 6, z - sw / 2, x + o.sp / 2 + 6, z + sw / 2, .06, '#6A6C70'); for (let q = -2; q <= 2; q++) st.flat(x + q * 9 - 2.5, z - .15, x + q * 9 + 2.5, z + .15, .09, '#F2EEDF'); la.push([x, 0, z + 7.3, Math.PI / 2]); }
    const aw = ['#E4572E', '#0FA3A3', '#F2B632', '#3F7FBF', '#5E9E4B'];
    for (let i = 0; i < o.nx; i++) for (let j = 0; j < o.nz; j++) for (let a = 0; a < 4; a++) {
      const x = x0 + (i + .5) * o.sp + (a % 2 ? 11.5 : -11.5), z = z0 + (j + .5) * o.sp + (a > 1 ? 11.5 : -11.5); if (inR(o.res, x, z, 12)) continue; const n = W.nearRoad(x, z); if (n && n.d < 22) continue;
      if (r() < .06) { for (let q = 0; q < 3; q++) pl.push([x + r() * 14 - 7, 0, z + r() * 14 - 7, r() * 6, .9 + r() * .4]); continue; }
      const w = 16 + r() * 5, d = 16 + r() * 5, fl = Math.max(1, Math.round((o.h[0] + r() * r() * (o.h[1] - o.h[0])) / 4)), h = fl * 4, k = o.tone[r() * o.tone.length | 0];
      b.box(x, 0, z, w, h, d, k, 0, [4.6, 4], '#E8DCC4'); b.box(x, h, z, w + .5, .8, d + .5, o.trim || '#D8C29A'); b.box(x, h + .81, z, w - 1, .05, d - 1, '#CDBfa6'.toUpperCase()); if (r() < .6) b.cyl(x + 3, h + .8, z - 3, 1.2, 1.2, 2, 8, '#F6F4EE', 1); if (r() < .4) b.box(x - 3, h + .8, z + 2, 4.5, 2.8, 4.5, k);
      const sx = a % 2 ? 1 : -1; for (let q = -1; q <= 1; q += 2) { b.box(x + sx * (w / 2 + .8), 2.9, z + q * d / 4, 1.7, .25, d * .36, aw[r() * 5 | 0]); } rect(x, z, w, d);
    }
    const g = new THREE.Group(); g.add(st.mesh(NS.M.street, 0), b.mesh(NS.M.facade)); g.add(NS.inst(W.G.palm, NS.M.flat, pl, 1)); g.add(NS.inst(W.G.lamp, NS.M.flat, la)); const gl = NS.inst(W.G.lampGlow, NS.M.lamp, la); W.glows.push(gl); g.add(gl); return g;
  }
  const sign = (sc, x, z, ry, big, small, ar, wd) => {
    const t = NS.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#0B6B4F'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 86px Baloo,Hind,sans-serif'; g.fillText(big, w / 2, 100); g.font = '700 58px AmiriF,serif'; g.direction = 'rtl'; g.fillText(ar, w / 2, 166); g.direction = 'ltr'; g.fillStyle = '#FFD84D'; g.font = '700 48px Baloo,Hind,sans-serif'; g.fillText(small, w / 2, 226); });
    const y = W.y(x, z), G = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(wd || 9, (wd || 9) / 2), new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .25 })); m.position.y = 6.2; const p = new GB(); p.cyl(-3, 0, -.15, .16, .16, 8, 6, '#9AA5A8'); p.cyl(3, 0, -.15, .16, .16, 8, 6, '#9AA5A8'); p.box(0, 3.9, -.12, (wd || 9) + .3, (wd || 9) / 2 + .3, .12, '#7D8A8E'); G.add(m, p.mesh()); G.position.set(x, y, z); G.rotation.y = ry; sc.add(G); rect(x, z, 1, 1);
  };

  /* two worlds share this file: 'safar' (Medina to Makkah) and 'ilm' (the road of knowledge) */
  const KEYS = ['o', 'roads', 'col', 'zones', 'near', 'glows', 'dates', 'dateMesh', 'cars', 'camels', 'sea', 'fountain', 'ramps', 'isCity', 'seaX', 'anim', 'stopDates'], sets = {}; W.id = 'safar'; W.sets = sets;
  W.isCity = (x, z) => Math.abs(x) < 360 && z < 370 && z > -240 || Math.abs(x) < 290 && z > 3300 || x < -230 && z > 2220 && z < 2660 || Math.abs(x - 300) < 125 && Math.abs(z - 545) < 100;
  const keep = () => { const s = sets[W.id] = { v: {}, X0, Z0, NX, NZ, H, buckets, FLAT }; for (const k of KEYS) s.v[k] = W[k]; };
  W.use = id => { if (id === W.id) return; keep(); const s = sets[id]; W.id = id; ({ X0, Z0, NX, NZ, H, buckets, FLAT } = s); for (const k of KEYS) W[k] = s.v[k]; };
  W.blank = (id, o) => { keep(); W.id = id; X0 = o.X0; Z0 = o.Z0; NX = o.NX; NZ = o.NZ; FLAT = o.FLAT; H = null; buckets = new Map(); Object.assign(W, { roads: {}, col: [], zones: [], near: null, glows: [], dates: [], dateMesh: null, cars: [], camels: null, sea: null, fountain: null, ramps: [], isCity: o.isCity, seaX: null, anim: null, stopDates: [] }); };
  async function land(step, o) { // ground and road strips for the roads now in W.roads
    const R = W.roads, scene = W.o.scene, M = NS.M;
    H = new Float32Array((NX + 1) * (NZ + 1)); const all = []; for (const k in R) for (let i = 0; i < R[k].length; i += 2) all.push(R[k][i]); const D = new Float32Array(H.length);
    for (let j = 0; j <= NZ; j++) {
      const z = Z0 + j * CS, loc = all.filter(p => Math.abs(p.z - z) < 300);
      for (let i = 0; i <= NX; i++) {
        const x = X0 + i * CS; let bd = 9e4, ry = 0; for (const p of loc) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; ry = p.y; } } const d = Math.sqrt(bd), f = flatness(x, z);
        const rg = 1 - Math.abs(noise(x * .0055 + 9, z * .0055) * 2 - 1), mt = rg * rg * 95 * noise(x * .002, z * .002 + 5) * 1.5 * ss(38, 230, d), du = (noise(x * .025, z * .025) - .35) * 7 * ss(14, 60, d);
        let h = ry * (1 - ss(16, 130, d)) - (d < 18 ? .45 : 0) + (mt + du) * (1 - f); if (f > .98) h = -.12;
        h += o.peak ? o.peak(x, z) : 0; // Uhud 
        if (o.sea && z > o.sea[0] && x < o.sea[1]) h += (-7 - h) * ss(-668, -700, x); H[j * (NX + 1) + i] = h; D[j * (NX + 1) + i] = d;
      } if (j % 60 === 0) await step(.1 + .35 * j / NZ);
    }
    const CH = 23, pal = (o.pal || ['#EBCB90', '#E2B878', '#D39F63', '#B47C50', '#94603F']).map(NS.col), red = ['#B9714B', '#9C5538'].map(NS.col), wet = NS.col('#E9D6A8'), grs = NS.col('#B9B86A'), tmp = new THREE.Color(), C3 = { red, wet, grs };
    for (let cj = 0; cj < NZ; cj += 47) for (let ci = 0; ci < NX; ci += CH) {
      const nx = Math.min(CH, NX - ci), nz = Math.min(47, NZ - cj), p = [], c = [], id = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
        const k = (cj + j) * (NX + 1) + ci + i, x = X0 + (ci + i) * CS, z = Z0 + (cj + j) * CS, h = H[k], t = Math.max(0, Math.min(3.99, h / 13 + noise(x * .03, z * .03) * 1.7 - .3)), q = Math.floor(t); tmp.copy(pal[q]).lerp(pal[q + 1], t - q);
        o.tint && o.tint(tmp, x, z, h, C3); p.push(x, h, z); c.push(tmp.r, tmp.g, tmp.b);
      }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1; id.push(a, d, b, b, d, d + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(id); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, M.flat); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m);
    }
    await step(.55);
    /* roads */
    for (const k in R) { const r = R[k]; for (let s = 0; s < r.length - 1; s += 60) { const p = [], u = [], n = [], id = [], e = Math.min(r.length - 1, s + 60); for (let i = s; i <= e; i++) { const q = r[i]; for (const a of [-7, 7]) { p.push(q.x - q.tz * a, q.y + .07 + (k === 'main' ? .015 : 0), q.z + q.tx * a); u.push(a < 0 ? 0 : 1, i * r.step / 14); n.push(0, 1, 0); } if (i < e) { const o = (i - s) * 2; id.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(id); const m = new THREE.Mesh(g, M.road); m.receiveShadow = true; m.renderOrder = 1; scene.add(m); } }
  }
  W.build = async function (step) {
    const sc = W.o = NS.makeScene(140, 760), scene = sc.scene, M = NS.M; W.glows = [];
    W.G = {}; for (const k of ['palm', 'lamp', 'lampGlow', 'tent', 'rock', 'shrub', 'tree', 'umbrella', 'date']) W.G[k] = S[k]().geo();
    const R = W.roads;
    R.main = mkRoad([[0, 0], [0, 110], [0, 310], [-50, 440], [-165, 540], [-196, 620], [-196, 690], [-205, 790, 1], [-120, 960, 17], [30, 1110, 3], [80, 1280, 23], [-10, 1440, 5], [-60, 1560, 0], [-60, 1720, 0], [-90, 1840, 4], [-165, 1990, 25], [-70, 2150, 7], [15, 2290, 0], [20, 2420, 0], [50, 2570, 13], [95, 2740, 2], [70, 2920, 16], [15, 3090, 1], [0, 3230, 0], [0, 3412, 0]]);
    R.jeddah = mkRoad([[20, 2360], [-60, 2385], [-180, 2406], [-290, 2408], [-450, 2408], [-608, 2408], [-634, 2430], [-640, 2470], [-640, 2590]]);
    R.hajj = mkRoad([[0, 3400], [60, 3400], [256, 3400], [330, 3402], [430, 3412], [560, 3470], [690, 3492], [830, 3560], [960, 3580]]);
    R.uhud = mkRoad([[0, 126], [60, 126], [112, 124], [128, 108], [128, -60], [126, -230], [70, -330], [0, -392]]);
    R.maidan = mkRoad([[0, 300], [50, 322], [120, 380], [190, 450], [232, 500], [262, 520]]); R.maidan.at = nearIdx(R.main, 0, 300)[0];
    R.uhud.at = nearIdx(R.main, 0, 126)[0]; R.jeddah.at = nearIdx(R.main, 20, 2360)[0]; R.hajj.at = nearIdx(R.main, 0, 3400)[0];
    for (const k in R) { R[k].id = k; R[k].forEach((p, i) => { const b = Math.floor(p.x / BK) + ',' + Math.floor(p.z / BK); buckets.has(b) || buckets.set(b, []); buckets.get(b).push([R[k], i]); }); }
    await step(.1);
    await land(step, { peak: (x, z) => { const e = Math.hypot(x / 210, (z + 505) / 62); return 74 * Math.max(0, 1 - e * e) * (.75 + .5 * noise(x * .03, z * .03)); }, sea: [1950, -655], tint: (tmp, x, z, h, c) => { if (z < -400 && h > 3) tmp.copy(c.red[0]).lerp(c.red[1], noise(x * .05, z * .05)); if (h < .6 && x < -640 && z > 1950) tmp.copy(c.wet); if (z < 420 && z > -330 && h < 4) tmp.lerp(c.grs, .35 * noise(x * .02, z * .02)); } });
    /* Medina */
    scene.add(city({ cx: 0, cz: 30, nx: 10, nz: 9, sp: 64, seed: 3, h: [6, 22], tone: ['#F3E3C8', '#EAD3AE', '#F7EDDC', '#E6C9A0', '#F0DCC0'], ground: '#EBDCBE', res: [[-118, 118, -205, 26], [-122, -4, 196, 248]] }));
    const put = (g, x, z, w, d) => { const m = g.mesh(); m.position.set(x, 0, z); m.updateMatrix(); scene.add(m); if (w) rect(x, z, w, d); return m; };
    put(S.nabawi(), 0, -95); rect(0, -115, 134, 78); rect(48, -83, 6, 6); const um = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) if (Math.abs(i - 3.5) > .6 || 1) um.push([-73 + i * 21, .1, -66 + j * 20, 0]); scene.add(NS.inst(W.G.umbrella, M.flat, um, 1));
    const plz = new GB(); plz.flat(-112, -34, 112, 20, .09, '#D7CDB8'); plz.flat(-30, -14, 30, 14, .11, '#6A6C70'); for (let i = -4; i <= 4; i++) plz.flat(i * 6 - .12, -13, i * 6 + .12, -2, .13, '#FFFFFF'); plz.flat(-118, -205, 118, -34, .06, '#EDE5D4'); scene.add(plz.mesh(M.street, 0));
    put(S.quba(), -96, 222, 38, 36); const qp = new GB(); qp.flat(-122, 192, -6, 252, .08, '#EFE8DA'); qp.flat(-72, 206, -6, 238, .1, '#6A6C70'); scene.add(qp.mesh(M.street, 0)); const ql = []; for (let i = 0; i < 6; i++) ql.push([-66 + i * 11, 0, 199, i, 1], [-66 + i * 11, 0, 245, i, 1]); scene.add(NS.inst(W.G.palm, M.flat, ql, 1));
    const farm = [], fr = NS.rng(8); for (let i = 0; i < 90; i++) { const x = -345 - fr() * 90, z = -160 + fr() * 420; farm.push([x, W.y(x, z), z, fr() * 6, .9 + fr() * .5]); } for (let i = 0; i < 80; i++) { const x = 345 + fr() * 90, z = -160 + fr() * 420; farm.push([x, W.y(x, z), z, fr() * 6, .9 + fr() * .5]); } scene.add(NS.inst(W.G.palm, M.flat, farm));
    await step(.65);
    /* Miqat */
    const lot = (x0, z0, x1, z1) => { const g = new GB(); g.flat(x0, z0, x1, z1, .04, '#6A6C70'); for (let z = z0 + 5; z < z1 - 3; z += 5) g.flat(x0 + 2, z - .12, x0 + 9, z + .12, .1, '#fff'); scene.add(g.mesh(M.street, 0)); };
    lot(-236, 610, -190, 672); put(S.miqat(), -284, 640, 60, 54); rect(-250, 660, 9, 9); const mp = []; for (let i = 0; i < 9; i++) mp.push([-240, 0, 606 + i * 9, i, 1]); scene.add(NS.inst(W.G.palm, M.flat, mp, 1));
    /* rest stop */
    lot(-54, 1602, -14, 1688); put(S.smallMosque(), 8, 1664, 24, 20); put(S.gas(), -22, 1612); rect(-22, 1601, 15, 7); put(S.taps(), 14, 1640, 10, 2); const mt = new GB(); mt.flat(24, 1655, 37, 1667, .05, '#1E7F78'); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const x = 25.4 + i * 1.25, z = 1656 + j * 3.7; mt.flat(x - .55, z, x + .55, z + 2.6, .08, ['#C2352B', '#E0A62A', '#2C6EA6'][(i + j) % 3]); mt.flat(x - .4, z + .2, x + .4, z + 2.4, .1, '#F3E3BF'); mt.flat(x - .3, z + .3, x + .3, z + 2.2, .12, ['#C2352B', '#E0A62A', '#2C6EA6'][(i + j) % 3]); } scene.add(mt.mesh(M.street, 0)); const rp = []; for (let i = 0; i < 12; i++) rp.push([-8 + (i % 4) * 9, 0, 1690 + (i / 4 | 0) * 7, i, 1]); scene.add(NS.inst(W.G.palm, M.flat, rp, 1));
    /* Jeddah */
    scene.add(city({ cx: -448, cz: 2440, nx: 5, nz: 5, sp: 64, seed: 11, h: [10, 46], tone: ['#FFFFFF', '#EAF3F4', '#F6EBDD', '#D9E9EC'], trim: '#C9D8DA', ground: '#E6DDCB', res: [[-512, -384, 2350, 2402]] }));
    const old = new GB(), or = NS.rng(21); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = -502 + i * 21.5, z = 2362 + j * 22; if (i === 2 && j === 1) continue; const w = 13 + or() * 3, h = 13 + or() * 9 | 0; S.oldHouse(old, x, z, w, h, w - 1, or); rect(x, z, w + 1, w); } scene.add(old.mesh());
    const cr = new GB(); cr.flat(-668, 2270, -628, 2612, .05, '#E7DECB'); cr.flat(-647, 2270, -633, 2612, .08, '#6A6C70'); cr.box(-668, -3, 2441, 1.2, 3.8, 342, '#F2EEE4'); scene.add(cr.mesh(M.street)); W.col.push([-1000, -667, 1900, 3000]); const cp = []; for (let i = 0; i < 16; i++) cp.push([-655, 0, 2282 + i * 21, i, 1.1]); scene.add(NS.inst(W.G.palm, M.flat, cp, 1)); const sm = S.seaMosque().mesh(); sm.position.set(-706, 0, 2340); sm.updateMatrix(); scene.add(sm);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1500, 2600, 60, 100).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#1C9DB8', flatShading: true, transparent: true, opacity: .93 })); sea.position.set(-1400, -1.5, 2900); W.sea = sea; W.seaX = -670; const sp = sea.geometry.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, Math.random() * .7); scene.add(sea);
    const ft = new GB(); ft.cyl(0, 0, 0, 1.2, 2.6, 52, 8, '#E9FBFF'); ft.dome(0, 52, 0, 4.4, 1.5, 8, '#FFFFFF', true); const fm = new THREE.Mesh(ft.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .62 })); fm.position.set(-800, -2, 2520); W.fountain = fm; scene.add(fm);
    await step(.75);
    /* Makkah */
    scene.add(city({ cx: 0, cz: 3560, nx: 8, nz: 7, sp: 64, seed: 7, h: [12, 60], tone: ['#EAD8B8', '#F2E6D0', '#E2CBA4', '#F6EEDF', '#DCC39B'], ground: '#E6D7BC', res: [[-112, 112, 3420, 3764]] }));
    const hp = new GB(); hp.flat(-112, 3420, 112, 3764, .06, '#F1ECE1'); hp.flat(-32, 3405, 32, 3432, .1, '#6A6C70'); for (let i = -4; i <= 4; i++) hp.flat(i * 6 - .12, 3419, i * 6 + .12, 3430, .13, '#fff'); scene.add(hp.mesh(M.street, 0));
    put(S.haramOut(), 0, 3562, 178, 178); rect(0, 3472, 26, 9); const tw = S.towers().mesh(M.facade); tw.position.set(0, 0, 3690); tw.updateMatrix(); scene.add(tw); rect(0, 3700, 150, 40); const cl = S.clock().mesh(M.facade); cl.position.set(0, 0, 3712); cl.updateMatrix(); scene.add(cl); put(S.clockTop(), 0, 3712);
    /* Mina, Muzdalifah, Arafat */
    const tn = []; for (let x = 388; x < 575; x += 10.5) for (let z = 3378; z < 3515; z += 10.5) { const n = W.nearRoad(x, z); if (n && n.d < 15) continue; tn.push([x, W.y(x, z), z, 0]); rect(x, z, 8, 8); } scene.add(NS.inst(W.G.tent, M.flat, tn));
    put(S.jamarat(), 318, 3454, 114, 28); put(S.pillarWall(), 318, 3425, 11, 11); const fl = new GB(); fl.flat(620, 3455, 760, 3600, .03, '#DDBF8C'); fl.flat(650, 3503, 735, 3516, .1, '#6A6C70'); fl.flat(905, 3592, 1010, 3612, .1, '#6A6C70'); scene.add(fl.mesh(M.street, 0));
    const pl = [], tr = [], lr = NS.rng(9); for (let i = 0; i < 24; i++) pl.push([630 + (i % 8) * 18, 0, 3528 + (i / 8 | 0) * 28, 0]); for (let i = 0; i < 130; i++) { const x = 850 + lr() * 230, z = 3535 + lr() * 170; if (Math.hypot(x - 965, z - 3668) < 46 || W.nearRoad(x, z)?.d < 14 || (x > 895 && x < 1020 && z < 3618 && z > 3585)) continue; tr.push([x, W.y(x, z), z, lr() * 6, .8 + lr() * .6]); } scene.add(NS.inst(W.G.lamp, M.flat, pl), NS.inst(W.G.tree, M.flat, tr)); const g2 = NS.inst(W.G.lampGlow, M.lamp, pl); W.glows.push(g2); scene.add(g2);
    put(S.rahmah(), 965, 3668, 50, 50); put(S.namirah(), 880, 3528, 66, 40);
    /* desert details */
    const rk = [], sb = [], r3 = NS.rng(4), mn = R.main; for (let i = 0; i < 620; i++) { const p = mn[80 + r3() * (mn.length - 130) | 0], o = (12 + r3() * r3() * 95) * (r3() < .5 ? 1 : -1), x = p.x - p.tz * o, z = p.z + p.tx * o; if (flatness(x, z) > .3 || W.nearRoad(x, z)?.d < 11) continue; (i % 3 ? sb : rk).push([x, W.y(x, z), z, r3() * 6, i % 3 ? .6 + r3() : .5 + r3() * r3() * 3.4]); }
    scene.add(NS.inst(W.G.rock, M.flat, rk), NS.inst(W.G.shrub, M.flat, sb)); const cg = S.camel().geo(), cam = []; for (const [i, o] of [[250, 34], [252, 40], [255, 31], [420, -36], [424, -44], [500, 38], [560, -34], [563, -40]]) { const p = mn[Math.min(mn.length - 1, i)], x = p.x - p.tz * o, z = p.z + p.tx * o; cam.push([x, W.y(x, z), z, i, 1.15]); } scene.add(NS.inst(cg, M.flat, cam, 1));
    W.camels = [0, 1, 2].map(i => { const m = new THREE.Mesh(S.camel(['#C8924F', '#B9803F', '#D9AA6A'][i]).geo(), M.flat); m.castShadow = true; m.scale.setScalar(i === 2 ? .75 : 1.15); m.visible = false; scene.add(m); return m; });
    /* signs: side of the road, facing the driver going south */
    const sg = (i, o, a, b, c, wd) => { const p = mn[i], x = p.x - p.tz * o, z = p.z + p.tx * o; sign(scene, x, z, Math.atan2(-p.tx, -p.tz), a, b, c, wd); };
    sg(48, 11, 'মক্কা', '৪৪০ কিমি', 'مكة المكرمة'); sg(108, 12, 'মীকাত', 'যুল হুলাইফা, সামনে', 'ميقات ذي الحليفة'); sg(165, 12, 'মক্কা', '৪০০ কিমি', 'مكة المكرمة'); sg(300, 12, 'বিশ্রাম ও মসজিদ', 'সামনে', 'استراحة'); sg(R.jeddah.at - 14, 12, 'জেদ্দা', 'ডানে মোড়', 'جدة'); sg(R.jeddah.at + 16, 12, 'মক্কা', '৮০ কিমি', 'مكة المكرمة'); sg(mn.length - 42, 12, 'মক্কা', 'স্বাগতম', 'مكة المكرمة');
    /* hill zones for "Allahu akbar" going up and "Subhanallah" going down */
    let cur = null; mn.forEach((p, i) => { const d = p.g > .035 ? 1 : p.g < -.035 ? -1 : 0; if (cur && d !== cur.d) { if (i - cur.a > 9) W.zones.push([cur.a, i, cur.d]); cur = null; } if (d && !cur) cur = { a: i, d }; });
    /* dates to collect on the road */
    const dl = []; for (let i = 70; i < mn.length - 40; i += 17) { if (W.roads.main[i].z > 1580 && mn[i].z < 1700) continue; const o = [3.4, -3.4, 0][i % 3]; for (let q = 0; q < 4; q++) { const p = mn[i + q * 2]; dl.push([p.x - p.tz * o, p.y + 1, p.z + p.tx * o]); } } for (const [x, z] of [[64, 126], [40, 126], [0, 100], [-64, 126], [-64, 160], [-64, 190], [0, 160], [0, 200], [-300, 2408], [-360, 2408], [-420, 2408], [-540, 2408], [-640, 2450], [-640, 2510], [128, 3400], [200, 3400], [480, 3432], [620, 3482], [770, 3528]]) dl.push([x, W.ground(x, z) + 1, z]);
    W.dates = dl.map(p => ({ p, on: true })); W.dateMesh = NS.inst(W.G.date, M.flat, dl.map(p => [...p, 0, 1.35])); W.dateMesh.frustumCulled = false; scene.add(W.dateMesh);
    /* other cars */
    W.cars = []; const tg = ['#F4F4F0', '#C8CDD0', '#D9482B', '#F0B429', '#39424A'].map(k => S.traffic(k)); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(tg[i % 5], M.flat); m.castShadow = true; scene.add(m); W.cars.push({ m, s: 60 + i * 72, dir: i % 2 ? 1 : -1, v: 21 + i % 4 * 2 }); }
    W.palmCount = 1; await step(.9);
  };
  NS.SCENE = { x: -641, z: 2500, h: .32 };
  Object.assign(W, { kit: { mkRoad, land: (a, b) => land(a, b), sign, rect, ss, noise, buckets: () => buckets, BK } });
  const _o = new THREE.Object3D();
  W.setDate = (i, on, t) => { const d = W.dates[i]; d.on = on; _o.position.set(d.p[0], d.p[1] + (on ? 0 : -500), d.p[2]); _o.rotation.set(0, t || 0, 0); _o.scale.setScalar(1.35); _o.updateMatrix(); W.dateMesh.setMatrixAt(i, _o.matrix); W.dateMesh.instanceMatrix.needsUpdate = true; };
  W.update = (dt, t, px, pz) => {
    for (const c of W.cars) { const r = W.roads.main; c.s += c.v * dt * c.dir / r.step; const c0 = c.a || 70, c1 = c.b || r.length - 14; if (c.s > c1) c.s = c0; if (c.s < c0) c.s = c1; const i = Math.floor(c.s), f = c.s - i, a = r[i], b = r[i + 1], o = 3.5 * c.dir; const x = a.x + (b.x - a.x) * f - a.tz * o, z = a.z + (b.z - a.z) * f + a.tx * o; const near = Math.hypot(x - px, z - pz) < 13; c.blocked = near; if (near) c.s -= c.v * dt * c.dir / r.step; c.m.position.set(x, a.y + (b.y - a.y) * f + .08, z); c.m.rotation.set(0, Math.atan2(a.tx * c.dir, a.tz * c.dir), 0); if (c.bob) c.m.position.y += Math.abs(Math.sin(t * 4 + c.s)) * .09; c.x = x; c.z = z; c.m.visible = Math.abs(z - pz) < 700; }
    let n = 0; for (let i = 0; i < W.dates.length; i++) { const d = W.dates[i]; if (d.on && Math.abs(d.p[0] - px) < 130 && Math.abs(d.p[2] - pz) < 130) { _o.position.set(d.p[0], d.p[1] + Math.sin(t * 3 + i) * .15, d.p[2]); _o.rotation.set(0, t * 2 + i, 0); _o.scale.setScalar(1.35); _o.updateMatrix(); W.dateMesh.setMatrixAt(i, _o.matrix); n++; } } if (n && W.dateMesh) W.dateMesh.instanceMatrix.needsUpdate = true;
    if (W.anim) W.anim(dt, t, px, pz); if (W.sea && W.fountain && px < -200 && pz > 1900) { W.sea.position.y = -1.5 + Math.sin(t * .8) * .25; W.fountain.scale.y = 1 + Math.sin(t * 2.4) * .04; } const g = W.o.night > .3; for (const l of W.glows) l.visible = g;
  };
  /* next point to steer to, following the roads toward (x,z) */
  /* streets of Medina: a small map of crossings, so the arrow never points through houses */
  const GX = i => -320 + i * 64, GZ = j => -258 + j * 64, shut = (x, z) => x > -110 && x < 110 && z > -200 && z < 24 || x > -120 && x < -6 && z > 197 && z < 247; let gm = null;
  const streets = (px, pz, tx, tz) => {
    const inC = (x, z) => Math.abs(x) < 334 && z > -272 && z < 332; if (!inC(px, pz)) return null; let out = 0; if (!inC(tx, tz)) { const n = W.nearRoad(px, pz); if (n && n.d < 12) return null; const gx = tx, gz = tz; tx = 0; tz = Math.max(62, Math.min(254, GZ(Math.round((pz + 258) / 64)))); if (Math.abs(px) < 9) return null; out = W.route(0, tz, gx, gz).d; /* the rest of the way along the road */ }
    if (Math.hypot(tx - px, tz - pz) < 34 || shut(px, pz) && shut(tx, tz)) return { x: tx, z: tz, d: Math.hypot(tx - px, tz - pz) + out };
    if (!gm) { gm = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 11; i++) { const e = []; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u > 10 || v > 9) continue; let ok = 1; for (let k = 0; k <= 4; k++) if (shut(GX(i) + a * 16 * k, GZ(j) + b * 16 * k)) ok = 0; if (ok) e.push(v * 11 + u); } gm.push(e); } }
    const at = (x, z) => { const L = [], i = Math.round((x + 320) / 64), j = Math.round((z + 258) / 64), onX = Math.abs(x - GX(i)) < 11, onZ = Math.abs(z - GZ(j)) < 11, add = (u, v) => { if (u >= 0 && v >= 0 && u < 11 && v < 10 && gm[v * 11 + u].length) L.push([v * 11 + u, Math.abs(GX(u) - x) + Math.abs(GZ(v) - z)]); }; if (onX) { const f = Math.floor((z + 258) / 64); add(i, f); add(i, f + 1); } if (onZ) { const f = Math.floor((x + 320) / 64); add(f, j); add(f + 1, j); } if (!L.length) { let b = null; for (let k = 0; k < 110; k++) if (gm[k].length) { const d = Math.abs(GX(k % 11) - x) + Math.abs(GZ(k / 11 | 0) - z); if (!b || d < b[1]) b = [k, d]; } L.push(b); } return L; };
    if ((Math.abs(px - tx) < 14 && Math.abs(tx - GX(Math.round((tx + 320) / 64))) < 9 || Math.abs(pz - tz) < 14 && Math.abs(tz - GZ(Math.round((tz + 258) / 64))) < 9)) { let ok = 1; for (let k = 1; k < 10; k++) if (shut(px + (tx - px) * k / 10, pz + (tz - pz) * k / 10) && Math.hypot(tx - px, tz - pz) * (1 - k / 10) > 50) ok = 0; if (ok) return { x: tx, z: tz, d: Math.hypot(tx - px, tz - pz) + out }; }
    const D = new Array(110).fill(1e9), nx = [], Q = new Set(); for (const [k, d] of at(tx, tz)) if (d < D[k]) { D[k] = d; nx[k] = -1; Q.add(k); } while (Q.size) { let u = -1; for (const k of Q) if (u < 0 || D[k] < D[u]) u = k; Q.delete(u); for (const v of gm[u]) if (D[u] + 64 < D[v]) { D[v] = D[u] + 64; nx[v] = u; Q.add(v); } }
    let b = null; for (const [k, d] of at(px, pz)) if (!b || d + D[k] < b[1]) b = [k, d + D[k]]; let k = b[0]; if (Math.hypot(GX(k % 11) - px, GZ(k / 11 | 0) - pz) < 13) k = nx[k]; return k < 0 || k == null ? { x: tx, z: tz, d: b[1] + out } : { x: GX(k % 11), z: GZ(k / 11 | 0), d: b[1] + out };
  };
  W.route = (px, pz, tx, tz) => {
    if (W.direct) { // on the lake: straight on, but round any island that lies between
      const L = Math.hypot(tx - px, tz - pz) || 1, ux = (tx - px) / L, uz = (tz - pz) / L; let best = null;
      for (const [x, z] of NS.DESH.ISLES) { const a = (x - px) * ux + (z - pz) * uz, o = (x - px) * uz - (z - pz) * ux; if (a < -2 || Math.hypot(tx - x, tz - z) < 3 || a > L || Math.abs(o) > 19) continue; if (!best || a < best[0]) best = [a, o, x, z]; }
      if (best) { const s = best[1] > 0 ? -1 : 1; return { x: best[2] + uz * s * 23, z: best[3] - ux * s * 23, d: L }; }
      return { x: tx, z: tz, d: L };
    }
    if (W.id === 'safar') { const g = streets(px, pz, tx, tz); if (g) return g; }
    if (Math.hypot(tx - px, tz - pz) < 95) return { x: tx, z: tz, d: Math.hypot(tx - px, tz - pz) };
    const R = W.roads, near = (x, z) => { let b = null; for (const k in R) { const [i, d] = nearIdx(R[k], x, z); if (!b || d < b.d - 2) b = { r: R[k], i, d }; } return b; }, a = near(px, pz), b = near(tx, tz); let to, r = a.r, left;
    if (a.r === b.r) { to = b.i; left = Math.abs(b.i - a.i) * r.step; } else if (a.r !== R.main) { to = 0; const j = b.r === R.main ? b.i : b.r.at; left = a.i * r.step + Math.abs(j - a.r.at) * R.main.step + (b.r === R.main ? 0 : b.i * b.r.step); if (a.i < 4) { r = R.main; to = j; a.i = a.r.at; } } else { to = b.r.at; left = Math.abs(to - a.i) * r.step + b.i * b.r.step; if (Math.abs(to - a.i) < 6) { r = b.r; a.i = 0; to = b.i; } }
    const s = Math.sign(to - a.i), k = a.d > 40 ? a.i : a.i + s * Math.min(Math.abs(to - a.i), 7), p = r[k]; return { x: p.x, z: p.z, d: left + b.d + a.d };
  };
})();
