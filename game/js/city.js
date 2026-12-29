/* City life for the open world: day and night, rain, neon, lights, more traffic, people on the pavement, dust.
   Neon stands only in Jeddah and in the Bangladesh bazaar. Madinah, Makkah, the Hajj places and the old cities have warm lamps only. */
(function () {
  const G = NS.G, A = NS.A, W = NS.W, S = NS.S; if (!G) return; const car = G.carS, me = G.me, C = NS.CITY = { rain: 0, wet: 0 }, o3 = new THREE.Object3D(), rand = (a, b) => a + Math.random() * (b - a);
  const N = { cars: [9, 16, 24], ppl: [4, 8, 12] }, q = () => G.q == null ? 2 : G.q; let world = null, w = null;
  const soft = NS.canvasTex(128, 128, (g, a) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, a, a); });
  const add = (c, op) => new THREE.MeshBasicMaterial({ map: soft, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), quad = new THREE.PlaneGeometry(1, 1);
  /* several shapes in one, so the phone has fewer things to draw */
  const join = L => { const out = new THREE.BufferGeometry(), G0 = L.map(g => g.index ? g.toNonIndexed() : g); for (const k of Object.keys(G0[0].attributes)) { const n = G0[0].attributes[k].itemSize, T = G0[0].attributes[k].array.constructor, a = new T(G0.reduce((s, g) => s + g.attributes[k].array.length, 0)); let i = 0; for (const g of G0) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(a, n, G0[0].attributes[k].normalized)); } return out; };
  const at = (g, x, y, z, sx, sy, sz, ry) => { const c = g.clone(); c.scale(sx || 1, sy || 1, sz || 1); if (ry) c.rotateY(ry); c.translate(x, y, z); return c; };
  const pool = add('#FFB866', .42), streak = add('#FFC98A', 0);

  /* ---------- neon: invented shop names ---------- */
  const NAMES = [['চাঁদের হাসি', 'মিষ্টি', '#FF5FA2'], ['সাগর কফি', '২৪ ঘণ্টা', '#23D5C5'], ['নূর বইঘর', 'বই ও খাতা', '#FFB13C'], ['মরুর ফুল', 'আতর', '#B47CFF'], ['খেজুর বাগান', 'তাজা খেজুর', '#FF9A56'], ['নীল ঢেউ', 'মাছ ভাজা', '#4FB4FF'], ['রুটি ঘর', 'গরম রুটি', '#FFD84D'], ['তারার মেলা', 'খেলনা', '#7CFF9B']];
  let signs = null; const makeSigns = () => signs || (signs = NAMES.map(([a, b, k]) => {
    const t = NS.canvasTex(256, 384, (g, x, y) => { g.fillStyle = '#150C2B'; g.fillRect(0, 0, x, y); g.lineJoin = 'round'; g.strokeStyle = k; g.shadowColor = k; g.shadowBlur = 22; g.lineWidth = 7; g.strokeRect(18, 18, x - 36, y - 36); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '700 62px Baloo,Hind,sans-serif'; const p = a.split(' '); p.forEach((s, i) => { for (let n = 0; n < 2; n++) g.fillText(s, x / 2, (p.length > 1 ? 128 : 170) + i * 82); }); g.fillStyle = k; g.font = '700 38px Baloo,Hind,sans-serif'; g.fillText(b, x / 2, 318); });
    return { mat: new THREE.MeshBasicMaterial({ map: t }), glow: add(k, .5), spill: add(k, .3), k };
  }));
  function neon(st, L) {
    const D = makeSigns(), pole = new NS.GB(); pole.cyl(0, 0, 0, .13, .13, 8.6, 6, '#4A4560'); const pg = pole.geo(), bg = new THREE.BoxGeometry(2.5, 3.75, .22), hg = join([at(quad, 0, 6.4, -.2, 7.5, 8.5, 1), at(quad, 0, 6.4, .2, 7.5, 8.5, 1, Math.PI)]), pl = [];
    L.forEach(([x, z, h], i) => { const d = D[i % D.length], g = new THREE.Group(), y = Math.max(0, W.ground(x, z)); const b = new THREE.Mesh(bg, d.mat); b.position.y = 6.4; const gl = new THREE.Mesh(hg, d.glow); gl.halo = 1; const sp = new THREE.Mesh(flat, d.spill); sp.scale.set(11, 1, 11); sp.position.y = .16; g.add(b, gl, sp); g.position.set(x, y, z); g.rotation.y = h; st.root.add(g); gl.at = sp.at = [x, z]; st.neon.push(gl, sp); pl.push([x, y, z, 0]); W.col.push([x - .3, x + .3, z - .3, z + .3]); });
    st.root.add(NS.inst(pg, NS.M.flat, pl)); st.signs = D;
  }

  /* ---------- lights that belong to a car ---------- */
  const beamM = add('#FFF0C8', .5), tailM = add('#FF3B30', .55), lampG = new THREE.PlaneGeometry(1, 1);
  const LG = {}, lights = (o, mine) => {
    const z = mine ? 2.36 : 2.2, L = LG[z] || (LG[z] = [join([-.68, .68].map(s => at(lampG, s, .98, z, 1.5, 1.5, 1)).concat(at(flat, 0, .2, 8.4, 6.4, 1, 13))), join([-.68, .68].map(s => at(lampG, s, 1, -z, 1.15, 1.15, 1, Math.PI)))]);
    const g = new THREE.Group(); g.add(new THREE.Mesh(L[0], beamM), new THREE.Mesh(L[1], tailM)); g.children.forEach(m => { m.renderOrder = 3; }); o.add(g); return g;
  };

  /* ---------- a world is dressed the first time it is seen ---------- */
  const store = {}; function dress(id) {
    if (store[id]) return store[id]; const st = store[id] = { root: new THREE.Group(), neon: [], all: W.cars }; W.o.scene.add(st.root);
    /* pools of light under the street lamps */
    const P = [], mt = new THREE.Matrix4(), v = new THREE.Vector3(); for (const g of W.glows) for (let i = 0; i < g.count; i++) { g.getMatrixAt(i, mt); v.setFromMatrixPosition(mt); if (P.length < 420) P.push([v.x, .15, v.z]); }
    if (P.length) { st.pools = NS.inst(flat, pool, P.map(p => [...p, 0, 11])); st.streaks = new THREE.InstancedMesh(flat, streak, P.length); P.forEach((p, i) => { o3.position.set(p[0] + (i % 2 ? 3 : -3) * 0, p[1] + .02, p[2]); o3.rotation.set(0, 0, 0); o3.scale.set(1.6, 1, 15); o3.updateMatrix(); st.streaks.setMatrixAt(i, o3.matrix); }); st.streaks.computeBoundingSphere(); st.pools.renderOrder = st.streaks.renderOrder = 2; st.root.add(st.pools, st.streaks); }
    const side = (r, i, s, off) => { const p = r[i]; return [p.x - p.tz * s * off, p.z + p.tx * s * off, Math.atan2(p.tx, p.tz)]; };
    if (id === 'safar') { const L = [], r = W.roads.jeddah; r.forEach((p, i) => { if (p.x < -232 && i % 9 === 0) L.push(side(r, i, (i / 9) % 2 ? 1 : -1, 9.6)); }); neon(st, L.filter(l => !W.hit(l[0], l[1], .8)).slice(0, 22)); }
    if (id === 'desh') { const L = [], r = W.roads.main; for (let i = 0; i < 9; i++) L.push(side(r, W.nearIdx(r, 0, 180 + i * 10)[0], i % 2 ? 1 : -1, 8.6)); neon(st, L); }
    /* more traffic, spread between the cars that are already there */
    if (id !== 'ilm') { const desh = id === 'desh', K = desh ? ['#2E8B57', '#2C6EA6', '#C2352B'].map(k => S.rickshaw(k)) : ['#F4F4F0', '#5B2A86', '#FF9A56', '#23A08F', '#D9482B', '#39424A'].map(k => S.traffic(k)), n = desh ? 8 : 15, a = desh ? 8 : 70, b = desh ? W.roads.main.length - 9 : W.roads.main.length - 14; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(K[i % K.length], NS.M.flat); m.castShadow = true; if (desh) m.scale.setScalar(1.15); W.o.scene.add(m); st.all.push({ m, s: a + (i + .5) * (b - a) / n, dir: i % 2 ? 1 : -1, v: desh ? 9 + i % 3 : 21 + i % 5, a: desh ? 8 : 0, b: desh ? b : 0 }); } }
    for (const c of st.all) { c.v0 = c.v; if (id === 'safar') { c.l = lights(c.m); c.l.visible = false; } }
    return st;
  }
  const count = () => { if (!w || world !== W.id) return; const n = Math.max(world === 'ilm' ? 12 : N.cars[q()], 0); W.cars = w.all.slice(0, n); w.all.forEach((c, i) => { if (i >= n) c.m.visible = false; }); };
  /* a car does not drive through the one in front */
  const follow = dt => {
    const L = W.cars, r = W.roads.main, st = r.step; L.forEach((c, i) => {
      const n = (c.b || r.length - 14) - (c.a || 70); let g = 1e9; L.forEach((d, j) => { if (d === c || d.dir !== c.dir) return; let u = ((d.s - c.s) * c.dir % n + n) % n; if (u < .01 && j > i) u = n; g = Math.min(g, u * st); });
      const v = g < 9 ? 0 : g < 16 ? c.v0 * .55 : g < 42 ? c.v0 * .82 : c.v0; c.v += (v - c.v) * Math.min(1, dt * 2); });
  };

  /* ---------- people on the pavement: no faces, never on the road ---------- */
  /* a passer-by is drawn in 6 pieces instead of 12, and shares its shapes with the others */
  const LITE = {}, lite = p => { const K = LITE[p.who] || (LITE[p.who] = { t: join([p.tor.children.find(m => m.isMesh).geometry, at(p.head.children[0].geometry, 0, .44, 0)]), a: p.arm.map(a => join([a[0].children[0].geometry, at(a[1].children[0].geometry, 0, -.22, 0)])), l: p.leg.map(a => join([a[0].children[0].geometry, at(a[1].children[0].geometry, 0, -.3, 0)])), s: p.skirt.geometry }); p.tor.children.find(m => m.isMesh).geometry = K.t; p.tor.remove(p.head); p.arm.forEach((a, i) => { a[0].children[0].geometry = K.a[i]; a[0].remove(a[1]); }); p.leg.forEach((a, i) => { a[0].children[0].geometry = K.l[i]; a[0].remove(a[1]); }); p.skirt.geometry = K.s; p.root.traverse(m => { m.castShadow = false; }); return p; };
  const WHO = ['abbu', 'girl', 'boy', 'abbu', 'girl', 'abbu'], ppl = []; let pw = 0, greet = 0, slow = 0;
  const calmAt = (x, z) => W.id === 'safar' ? Math.hypot(x, z + 60) < 95 || Math.abs(x) < 125 && z > 3410 : false;
  const spot = () => { for (let k = 0; k < 6; k++) { const p = G.mode === 'walk' ? me : car, a = rand(0, 6.28), d = rand(24, 78), n = W.nearRoad(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d); if (!n || !W.isCity(n.p.x, n.p.z) || calmAt(n.p.x, n.p.z) || W.direct) continue; const s = Math.random() < .5 ? 1 : -1, off = rand(8.3, 9.2), x = n.p.x - n.p.tz * s * off, z = n.p.z + n.p.tx * s * off; if (W.hit(x, z, .5) || Math.hypot(x - p.x, z - p.z) < 18) continue; const e = W.nearRoad(x, z); if (e && e.d < 7.6) continue; return { x, z, r: n.road, i: n.i, s, off, dir: Math.random() < .5 ? 1 : -1 }; } return null; };
  const people = dt => {
    const n = G.mode === 'haram' || G.mode === 'pray' ? 0 : N.ppl[q()], p = G.mode === 'walk' ? me : car; pw -= dt; if (ppl.length < N.ppl[2] && pw < 0) { pw = .25; const o = lite(new NS.Person(WHO[ppl.length % WHO.length])); o.root.visible = false; ppl.push({ o, v: rand(1, 1.6) }); }
    ppl.forEach((h, i) => {
      const r = h.o.root; if (r.parent !== W.o.scene) { W.o.scene.add(r); h.at = null; } if (i >= n) { r.visible = false; h.at = null; return; }
      if (h.at && Math.hypot(h.x - p.x, h.z - p.z) > 95) h.at = null; if (!h.at) { r.visible = false; if (Math.random() < dt * 1.5) { h.at = spot(); if (h.at) { h.x = h.at.x; h.z = h.at.z; h.t = 0; } } return; }
      const a = h.at, nx = a.r[a.i + a.dir]; if (!nx || !W.isCity(nx.x, nx.z)) { a.dir *= -1; return; } const tx = nx.x - nx.tz * a.s * a.off, tz = nx.z + nx.tx * a.s * a.off, d = Math.hypot(tx - h.x, tz - h.z); let v = h.v; if (d < .5) { a.i += a.dir; return; }
      /* step aside when a car comes on to the pavement */
      const cd = Math.hypot(h.x - car.x, h.z - car.z); if (G.mode === 'drive' && cd < 4.2) { const ux = (h.x - car.x) / cd, uz = (h.z - car.z) / cd, ex = h.x + ux * dt * 7, ez = h.z + uz * dt * 7; if (!W.hit(ex, ez, .4)) { h.x = ex; h.z = ez; } v = 0; }
      if (h.t > 0) { h.t -= dt; v = 0; } const f = v ? Math.atan2(tx - h.x, tz - h.z) : Math.atan2(p.x - h.x, p.z - h.z); if (v) { const bx = h.x + Math.sin(f) * v * dt, bz = h.z + Math.cos(f) * v * dt; if (W.hit(bx, bz, .4)) { a.dir *= -1; if ((h.st = (h.st || 0) + 1) > 3) { h.at = null; h.st = 0; } return; } h.x = bx; h.z = bz; }
      r.visible = true; r.position.set(h.x, Math.max(0, W.ground(h.x, h.z)) + .1, h.z); r.rotation.y = f; h.o.update(dt, v); h.d = cd;
      if (h.t <= -20 || h.t === undefined) h.t = 0;
    });
    /* a person in front of the car: the car stops by itself, so nobody is ever hit */
    slow -= dt; if (G.mode === 'drive' && !G.paused) for (const h of ppl) if (h.at && h.o.root.visible) { const dx = h.x - car.x, dz = h.z - car.z, u = dx * Math.sin(car.h) + dz * Math.cos(car.h), s = Math.abs(dx * Math.cos(car.h) - dz * Math.sin(car.h)); if (u > 0 && u < 9 && s < 1.9 && car.v > 0) { car.v = Math.min(car.v, Math.max(0, (u - 4) * 2)); if (slow < 0) { slow = 25; A.line('x-car-03', 1); } } }
    greet -= dt; if (greet < 0 && G.mode !== 'haram' && !G.paused && !A.playing()) { const m = G.mode === 'walk' ? me : car, v = G.mode === 'walk' ? 0 : Math.abs(car.v), h = v < 4 && ppl.find(h => h.at && h.o.root.visible && Math.hypot(h.x - m.x, h.z - m.z) < (G.mode === 'walk' ? 5 : 11)); if (h) { greet = 45; h.t = 3; hello(h.o.who); } }
  };
  const hello = w => { const L = w === 'abbu' ? ['x-np-01', 'x-np-02', 'x-np-04'] : w === 'girl' ? ['x-np-06', 'x-np-08'] : ['x-np-01'], k = L[Math.random() * L.length | 0]; const v = A.voice; A.voice = false; G.toast(NS.LINES[k], 0, 1800); A.voice = v; A.line(k, 1); };

  /* ---------- rain ---------- */
  const NR = 220, drops = new THREE.InstancedMesh(new THREE.BoxGeometry(.025, 1, .025), new THREE.MeshBasicMaterial({ color: '#CFE4F2', transparent: true, opacity: .55 }), NR), dp = Array.from({ length: NR }, () => { const a = rand(0, 6.283), r = 3 + 13 * Math.sqrt(Math.random()); return [Math.cos(a) * r, rand(0, 12), Math.sin(a) * r]; }); drops.frustumCulled = false;
  let sky = 0, next = 90, thunder = 0; C.shower = s => { sky = s; }; C.drops = drops;
  const weather = dt => {
    const side = NS.side && NS.side.k, out = G.mode !== 'haram' && G.mode !== 'pray'; if (G.cycle && W.id === 'safar') { next -= dt; if (next < 0) { if (Math.random() < .4) sky = rand(45, 80); next = rand(150, 260); } } else if (W.id !== 'desh') sky = 0;
    if (!G.paused) sky -= dt; const on = out && sky > 0 ? 1 : 0; C.rain += (on - C.rain) * Math.min(1, dt * .5); const wet = out && (on || side === 'aam' && G.todT > 2 || side === 'nouka') ? 1 : 0; C.wet += (wet - C.wet) * Math.min(1, dt * (wet ? .35 : .03)); NS.WET.uWet.value = q() ? (G.mode === 'haram' ? 0 : C.wet) : 0;
    const vis = C.rain > .06 && out; if (vis) { if (drops.parent !== W.o.scene) W.o.scene.add(drops); const c = G.cam.position, y = c.y - 5; drops.count = Math.round(NR * C.rain * [.35, .7, 1][q()]); for (let i = 0; i < drops.count; i++) { const p = dp[i]; p[1] -= dt * 19; if (p[1] < 0) p[1] += 12; o3.position.set(c.x + p[0], y + p[1], c.z + p[2]); o3.rotation.set(0, 0, .1); o3.scale.set(1, 1, 1); o3.updateMatrix(); drops.setMatrixAt(i, o3.matrix); } drops.instanceMatrix.needsUpdate = true; thunder -= dt; if (thunder < 0) { thunder = rand(18, 40); A.fx('thunder', .5 * A.duck); } } drops.visible = vis;
  };

  /* ---------- dust behind the wheels on sand ---------- */
  const ND = 26, dustM = new THREE.MeshBasicMaterial({ map: soft, color: '#E7C898', transparent: true, opacity: .34, depthWrite: false }), dust = Array.from({ length: ND }, () => { const m = new THREE.Mesh(quad, dustM); m.visible = false; m.life = 0; return m; }); let di = 0, dt0 = 0;
  const dusty = dt => { const go = G.mode === 'drive' && !G.paused && !W.direct && !car.on && Math.abs(car.v) > 4 && q() > 0 && C.wet < .3; dt0 -= dt; if (go && dt0 < 0) { dt0 = .07; const m = dust[di++ % ND], b = -2.2, s = di % 2 ? .9 : -.9; if (m.parent !== W.o.scene) W.o.scene.add(m); m.position.set(car.x + Math.sin(car.h) * b + Math.cos(car.h) * s, car.y + .4, car.z + Math.cos(car.h) * b - Math.sin(car.h) * s); m.life = 1; m.visible = true; } for (const m of dust) if (m.life > 0) { m.life -= dt * 1.3; m.position.y += dt * .9; m.scale.setScalar(.7 + (1 - m.life) * 2.6); m.quaternion.copy(G.cam.quaternion); if (m.life <= 0) m.visible = false; } };

  /* ---------- each frame ---------- */
  let myL = null, up = 1, tc = 0, skid = 0, lq = -1, cd = 0; const setQ = G.setQ; G.setQ = n => { setQ(n); count(); };
  NS.cityTick = dt => {
    if (!W.o || G.hold) return; if (world !== W.id) { world = W.id; w = dress(world); W.refreshNear(car.x, car.z); count(); NS.applyTOD(G.tod, W.o); }
    /* free driving: morning to night and back, about 12 minutes each way */
    if (G.cycle && !G.paused && (G.mode === 'drive' || G.mode === 'walk')) { G.todT += up * dt * 4 / 720; if (G.todT > 4) { G.todT = 4; up = -1; } if (G.todT < 0) { G.todT = 0; up = 1; } }
    const night = W.o.night, dark = Math.max(0, Math.min(1, (night - .25) / .5)), out = G.mode !== 'haram'; if (!G.paused) follow(dt); weather(dt); NS.WET.uSky.value.copy(W.o.sky.material.uniforms.b.value);
    if (w.pools) { w.pools.visible = dark > .05 && q() > 0; w.streaks.visible = dark > .05 && C.wet > .1 && q() > 0; pool.opacity = .42 * dark; streak.opacity = .5 * dark * C.wet; }
    if (w.signs) { for (const s of w.signs) { s.mat.color.setScalar(.5 + .7 * dark); s.glow.opacity = .5 * dark; s.spill.opacity = (.22 + C.wet * .3) * dark; } const v = dark > .05 && q() > 0; for (const m of w.neon) m.visible = v && (q() > 1 || !!m.halo) && Math.hypot(m.at[0] - G.cam.position.x, m.at[1] - G.cam.position.z) < 240; }
    if (!myL || myL.parent !== G.car) { myL && myL.parent && myL.parent.remove(myL); myL = lights(G.car, 1); } const brk = G.in.brk || G.keys.ArrowDown || G.keys.s || G.keys[' ']; myL.visible = !W.direct; myL.children.forEach(m => { m.visible = m.material === beamM ? dark > .1 : dark > .1 || !!(brk && G.mode === 'drive'); }); beamM.opacity = .5 * Math.max(dark, .01); tailM.opacity = brk ? .95 : .5;
    for (const c of W.cars) if (c.l) c.l.visible = dark > .1 && c.m.visible && Math.hypot(c.x - car.x, c.z - car.z) < 170;
    if (out && G.mode !== 'title') { people(dt); dusty(dt); } skid -= dt; if (G.mode === 'drive' && !G.paused && brk && car.v > 15 && skid < 0) { skid = 1.5; A.fx(car.on ? 'tyre-skid' : 'tyre-sand', .35 * A.duck); }
    cd -= dt; if (cd < 0 && G.mode === 'drive' && G.cycle && !G.paused && car.on && car.v > 20) { cd = 180; A.line('x-car-04', 1); }
  };
})();
