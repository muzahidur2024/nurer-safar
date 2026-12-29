/* Inside Al-Masjid al-Haram (simplified): mataf, arcades, Maqam Ibrahim, Zamzam, Safa and Marwa.
   Directions follow the real ones: x = east, z = south. The Black Stone corner points east,
   the door is on the north-east wall, the Hijr on the north-west. Tawaf keeps the Kaaba on the left. */
(function () {
  const GB = NS.GB, H = NS.HR = {};
  const K = { r: 6.6, a: Math.PI / 4 }; // Kaaba half size, turned so the corners face the compass points
  H.SAFA = { x: 62, z: 40 }; H.MARWA = { x: 62, z: -48 }; H.MAQAM = { x: 11.6, z: -10.2 }; H.PRAY = { x: 17.5, z: -15.6 }; H.ZAM = { x: 33, z: 22 }; H.BARBER = { x: 62, z: -48 };
  H.STONE = { x: 9.4, z: 0 }; H.RAD = 18;
  H.build = async step => {
    const o = H.o = NS.makeScene(90, 420), _c = o.calm = 1, sc = o.scene, M = NS.M;
    const fl = new GB(); fl.cyl(0, -.02, 0, 38, 38, .02, 48, '#FBFAF6', 1); fl.flat(-140, -140, 140, 140, -.06, '#EDE7DB'); fl.flat(38, -70, 80, 62, .0, '#F1EBDF');
    for (let i = 1; i < 9; i++) { const R = 12 + i * 3.1; for (let j = 0; j < 60; j++) { const a = j / 60 * 6.283, b = (j + 1) / 60 * 6.283, r2 = R + .14; fl.quad([Math.cos(b) * R, .015, Math.sin(b) * R], [Math.cos(a) * R, .015, Math.sin(a) * R], [Math.cos(a) * r2, .015, Math.sin(a) * r2], [Math.cos(b) * r2, .015, Math.sin(b) * r2], '#DDD6C7'); } }
    sc.add(fl.mesh(M.flat, 0)); const gl = new GB(); gl.flat(10, -.35, 38, .35, .03, '#3FA66B'); sc.add(gl.mesh(M.street, 0)); // start line
    /* Kaaba */
    const kb = new THREE.Group(), g = new GB(); g.box(0, 0, 0, 14.4, .5, 14.4, '#E9E4DA'); g.box(0, .5, 0, 12.6, 13.4, 11.8, '#15161A'); g.box(0, 13.9, 0, 12.7, .25, 11.9, '#1F2026'); g.box(0, 9.6, 0, 12.75, 1.15, 11.95, '#C99B32'); g.box(0, 9.85, 0, 12.8, .65, 12, '#22201C');
    for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), W = f % 2 ? 11.8 : 12.6, D = f % 2 ? 6.4 : 6; for (let i = 0; i < 14; i++) { const t = (i + .5) / 14 * W - W / 2, P = (u, v) => [(t + u) * c + D * s, 10.17 + v, -(t + u) * s + D * c]; g.quad(P(-.28, 0), P(0, -.24), P(.28, 0), P(0, .24), '#E8BE55'); } }
    // door: north-east face; in this turned group the +x face looks north-east
    g.box(6.35, 2.6, 3.6, .22, 3.3, 2, '#D9A93C'); g.box(6.42, 2.8, 3.6, .2, 2.9, 1.5, '#F0C964'); g.box(6.3, .5, 5.95, .7, 1.2, .7, '#C9CED1'); // silver frame at the Black Stone corner
    const st = new GB(); st.dome(6.62, 1.75, 6.22, .34, 1.15, 10, '#D5DADC', true); st.dome(6.8, 1.75, 6.4, .2, 1.1, 8, '#1B1210', true); kb.add(g.mesh(), st.mesh());
    const hj = new GB(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI, b = (i + 1) / 16 * Math.PI, R = 5.8; const p = t => [Math.cos(t) * R, -9.2 - Math.sin(t) * R * .95], q = p(a), w = p(b); hj.box((q[0] + w[0]) / 2, 0, (q[1] + w[1]) / 2, Math.hypot(q[0] - w[0], q[1] - w[1]) + .15, 1.4, 1, '#F4F0E6', Math.atan2(q[1] - w[1], w[0] - q[0])); } kb.add(hj.mesh());
    kb.rotation.y = K.a; sc.add(kb); H.kb = kb;
    /* Maqam Ibrahim: small golden dome behind glass */
    const mq = new GB(); mq.cyl(0, 0, 0, 1.1, 1, .8, 8, '#2E2A28', 1); mq.cyl(0, .8, 0, .85, .85, 1.6, 8, '#EACB7A'); mq.dome(0, 2.4, 0, .9, 1.1, 10, '#D9A93C'); mq.crescent(0, 3.4, 0, .5); const mm = mq.mesh(); mm.position.set(H.MAQAM.x, 0, H.MAQAM.z); mm.updateMatrix(); sc.add(mm);
    await step(.93);
    /* arcades around the mataf */
    const ar = new GB(), N = 32; for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.283, x = Math.cos(a), z = Math.sin(a); if (Math.abs(((a + Math.PI) % 6.283) - Math.PI) < .32) continue; const ry = Math.atan2(-x, -z), R = 46, w = 2 * R * Math.tan(Math.PI / N) + .1;
      for (let f = 0; f < 2; f++) { const y = f * 8.4; ar.box(x * (R + 5), y, z * (R + 5), w * 1.2, 8.4, 10, '#F2EADB', ry); ar.arch(x * R, y, z * R, w * .72, 7.4, ry, '#BCA98D', .1); ar.arch(x * R, y, z * R, w * .58, 6.7, ry, f ? '#7C6A55' : '#8D7A62', .18); ar.box(x * R, y + 7.9, z * R, w, .6, .5, '#D9C6A0', ry); } ar.box(x * (R + 5), 16.8, z * (R + 5), w * 1.25, 1.2, 10.6, '#E9DEC8', ry); if (i % 2) ar.dome(x * (R + 6), 18, z * (R + 6), 2.6, .8, 8, '#D6C9AE'); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .35; ar.minaret(Math.cos(a) * 88, Math.sin(a) * 92, 62, 2.6, '#F6F1E7', '#CDB68A'); } sc.add(ar.mesh());
    /* masa: the way between Safa and Marwa */
    const ms = new GB(); for (const s of [H.SAFA, H.MARWA]) { const d = s === H.SAFA ? 1 : -1; for (let i = 0; i < 4; i++) ms.cyl(s.x, 0, s.z + d * 7, 9 - i * 1.6, 8.6 - i * 1.6, .5 + i * .5, 12, ['#D8CDBB', '#CDBFA8', '#B79C7C', '#A98663'][i], 1); for (let i = 0; i < 7; i++) ms.dome(s.x - 4 + i * 1.4, 1.7, s.z + d * (8 + (i % 3)), 1.5, .8, 6, i % 2 ? '#9C7A5B' : '#8A6B50'); }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = 30 - i * 9; ms.cyl(62 + s * 9, 0, z, .7, .6, 8, 8, '#FBF8F1'); ms.box(62 + s * 9, 8, z, 1.8, .6, 1.8, '#D9C6A0'); } ms.box(71.2, 8.6, -5, 1.4, 1, 84, '#EDE3D0'); ms.box(52.8, 8.6, -5, 1.4, 1, 84, '#EDE3D0'); ms.box(74, 0, -5, 1, 12, 96, '#EFE7D8'); for (let i = 0; i < 10; i++) ms.arch(73.5, 0, 34 - i * 8.6, 5, 8, -Math.PI / 2, '#C9B694', .1);
    ms.flat(56, -46, 68, 38, .02, '#F9F6EE'); sc.add(ms.mesh()); const gr = new GB(); for (const z of [12, -20]) for (const s of [-1, 1]) { gr.box(62 + s * 8.2, 0, z, .5, 7.6, .5, '#35C46A'); gr.box(62 + s * 8.2, 7.6, z, .9, .5, .9, '#8CF0B0'); } gr.box(62, 8.9, 12, 17, .3, .4, '#35C46A'); gr.box(62, 8.9, -20, 17, .3, .4, '#35C46A'); sc.add(gr.mesh(M.lamp, 0));
    /* Zamzam coolers */
    const zz = new GB(); for (let i = 0; i < 5; i++) { zz.cyl(H.ZAM.x + i * 1.3 - 2.6, .5, H.ZAM.z + 1.6, .5, .5, 1.3, 10, '#E8D9A8', 1); zz.cyl(H.ZAM.x + i * 1.3 - 2.6, 1.8, H.ZAM.z + 1.6, .52, .4, .2, 10, '#2E8B57', 1); zz.box(H.ZAM.x + i * 1.3 - 2.6, .8, H.ZAM.z + 1.05, .14, .14, .2, '#8D9AA0'); } zz.box(H.ZAM.x, 0, H.ZAM.z + 1.6, 7.4, .5, 1.6, '#CFC6B4'); sc.add(zz.mesh());
    /* lights */
    const lg = new GB(); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; if (Math.abs(((a + Math.PI) % 6.283) - Math.PI) < .35) continue; lg.box(Math.cos(a) * 45.4, 7.2, Math.sin(a) * 45.4, .8, .5, .8, '#FFF1C9'); } for (let i = 0; i < 8; i++) lg.box(62, 8.4, 28 - i * 10, 6, .2, .7, '#FFF6DC'); sc.add(lg.mesh(M.lamp, 0)); const pt = new THREE.PointLight('#FFF0D0', 900, 110, 1.7); pt.position.set(0, 34, 0); const p2 = new THREE.PointLight('#FFF0D0', 1300, 130, 1.7); p2.position.set(62, 16, -4); sc.add(pt, p2); H.lamps = [[pt, 900], [p2, 1300]];
    /* other pilgrims: simple, faceless */
    const pg = (a, b, w) => { const q = new GB(); q.cyl(0, 0, 0, .25, .2, .66, 7, a); q.cyl(0, .66, 0, .22, .17, .46, 7, b, 1); q.dome(0, 1.32, 0, .165, 1.05, 8, w ? a : '#C08A5E', true); if (!w) q.dome(0, 1.36, -.02, .168, .9, 8, '#2B201A'); else { q.dome(0, 1.31, .04, .142, 1, 7, '#C08A5E', true); q.cyl(0, 1.0, 0, .25, .13, .18, 7, a); } return q.geo(); };
    const kinds = [pg('#FAFAF7', '#FFFFFF'), pg('#25252B', '#25252B', 1), pg('#5B7FA6', '#5B7FA6', 1), pg('#E9E2D2', '#E9E2D2', 1)], cnt = [80, 34, 18, 22], r = NS.rng(12); H.cr = [];
    kinds.forEach((k, i) => { const m = new THREE.InstancedMesh(k, M.flat, cnt[i]); m.frustumCulled = false; const l = []; for (let j = 0; j < cnt[i]; j++) { const sai = r() < .2; l.push(sai ? { s: 1, x: 57 + r() * 10, z: r() * 74 - 44, d: r() < .5 ? 1 : -1, v: 1.6 + r() } : { R: 20 + r() * r() * 16, a: r() * 6.283, v: 1.5 + r() * .9, ph: r() * 6 }); } sc.add(m); H.cr.push({ m, l }); });
    await step(1);
  };
  const o3 = new THREE.Object3D();
  H.update = (dt, t, hide) => { for (const c of H.cr) { c.l.forEach((p, i) => { if (p.s) { p.z += p.v * p.d * dt; if (p.z > 32) p.d = -1; if (p.z < -42) p.d = 1; o3.position.set(p.x, 0, p.z); o3.rotation.y = p.d > 0 ? 0 : Math.PI; } else { p.a -= p.v / p.R * dt; o3.position.set(Math.cos(p.a) * p.R, Math.abs(Math.sin(t * 5 + p.ph)) * .03, Math.sin(p.a) * p.R); o3.rotation.y = Math.atan2(Math.sin(p.a), -Math.cos(p.a)); } o3.scale.setScalar(hide && (o3.position.x - hide.x) ** 2 + (o3.position.z - hide.z) ** 2 < 20 ? .001 : 1); o3.updateMatrix(); c.m.setMatrixAt(i, o3.matrix); }); c.m.instanceMatrix.needsUpdate = true; } };
  /* keep the player off the Kaaba, the Hijr, Maqam and out of the walls */
  H.clamp = p => {
    let d = Math.hypot(p.x, p.z); if (d < 12.4) { p.x *= 12.4 / d; p.z *= 12.4 / d; } // circle around Kaaba
    const nw = Math.atan2(p.z, p.x) + 2.356; if (Math.abs(nw) < .62 && d < 16.4) { p.x *= 16.4 / Math.max(d, 12.4); p.z *= 16.4 / Math.max(d, 12.4); } // the Hijr
    const m = Math.hypot(p.x - H.MAQAM.x, p.z - H.MAQAM.z); if (m < 1.7) { p.x = H.MAQAM.x + (p.x - H.MAQAM.x) * 1.7 / m; p.z = H.MAQAM.z + (p.z - H.MAQAM.z) * 1.7 / m; }
    d = Math.hypot(p.x, p.z); // the way out to Safa and Marwa is on the east side
    if (p.x < 54 && d > 44) { if (p.x > 38 && Math.abs(p.z) < 14.5) p.z = Math.max(-13.5, Math.min(13.5, p.z)); else { p.x *= 44 / d; p.z *= 44 / d; } }
    if (p.x >= 54) { p.x = Math.min(70, p.x); p.z = Math.max(-49, Math.min(41, p.z)); if (p.x < 55.5 && Math.abs(p.z) > 13.5) p.x = 55.5; }
  };
})();
