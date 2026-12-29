/* A livelier village: shops with painted boards, tea stall, people, parked rickshaws, paper flags, flowers by the road.
   Added once, right after the village is built. People have no faces and stand clear of the road. */
(function () {
  const GB = NS.GB, S = NS.S, W = NS.W; if (!NS.DESH) return;
  const two = (g, a, b, c, d, k) => { g.quad(a, b, c, d, k); g.quad(d, c, b, a, k); };

  /* a person made of one shape, standing: cheap enough for a crowd. o: skin, top, leg, hat, hatK, beard, kid */
  const limb = (g, a, b, r, k) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, n = d.map(v => v / l), u = Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let s = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; const m = Math.hypot(...s); s = s.map(v => v / m * r); const t = [n[1] * s[2] - n[2] * s[1], n[2] * s[0] - n[0] * s[2], n[0] * s[1] - n[1] * s[0]], C = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(q => s.map((v, i) => v * q[0] * .72 + t[i] * q[1] * .72)); for (let i = 0; i < 4; i++) { const p = C[i], q = C[(i + 1) % 4]; two(g, a.map((v, j) => v + p[j]), a.map((v, j) => v + q[j]), b.map((v, j) => v + q[j]), b.map((v, j) => v + p[j]), k); } };
  const head = (g, y, z, o) => {
    g.cyl(0, y - .22, z, .07, .07, .14, 6, o.skin); g.dome(0, y, z, .18, 1.08, 9, o.skin, true); const k = o.hatK || '#2B201A';
    if (o.beard) g.dome(0, y - .1, z + .07, .13, 1.05, 7, o.beard, true);
    if (o.hat === 'scarf' || o.hat === 'blanket') { g.dome(0, y + .01, z - .03, .215, 1.08, 9, k, true); g.dome(0, y - .01, z + .06, .15, 1.05, 9, o.skin, true); g.cyl(0, y - .38, z, .3, .15, .24, 8, k); }
    else { g.dome(0, y + .03, z - .03, .185, 1, 9, '#2B201A'); if (o.hat === 'cap') g.cyl(0, y + .09, z, .175, .14, .12, 9, k, 1); else if (o.hat === 'straw') { g.cyl(0, y + .08, z, .4, .36, .04, 12, k, 1); g.cyl(0, y + .12, z, .2, .15, .16, 9, k, 1); } else if (o.hat === 'chef') { g.cyl(0, y + .08, z, .17, .17, .2, 9, k, 1); g.dome(0, y + .34, z, .23, .7, 9, k, true); } else if (o.hat === 'towel') { g.cyl(0, y + .06, z, .2, .19, .09, 9, k, 1); g.box(.17, y - .04, z - .08, .07, .16, .06, k); } }
  };
  S.folk = o => { const g = new GB(), c = o.skirt ? .3 : .22; if (o.skirt) g.cyl(0, 0, 0, c, .19, .78, 8, o.leg); else for (const s of [-1, 1]) { g.cyl(s * .1, 0, 0, .085, .11, .78, 6, o.leg); g.box(s * .1, 0, .05, .12, .07, .25, '#4A2E1C'); } g.cyl(0, .72, 0, .24, .19, .62, 8, o.top, 1); for (const s of [-1, 1]) { limb(g, [s * .22, 1.27, 0], [s * .29, .95, .03], .06, o.top); limb(g, [s * .29, .95, .03], [s * .27, .72, .1], .05, o.skin); } head(g, 1.56, 0, o); return g; };
  S.kitFolk = { limb, head };

  /* ---------- painted boards ---------- */
  const NAMES = [['রহমত মিষ্টি ঘর', '#C2352B', '#FFE3B0'], ['বিসমিল্লাহ টেইলার্স', '#1D8A4E', '#FFFFFF'], ['চা আর গল্প', '#8A1F3D', '#FFD166'], ['ভাই ভাই বইঘর', '#2C6EA6', '#FFFFFF'], ['রঙিন ঘুড়ি', '#F2B632', '#5B2A86'], ['নানির পিঠা', '#D94C8A', '#FFF6E0'], ['গ্রামবাংলা ফল', '#E4572E', '#FFFFFF'], ['জুতার হাসি', '#0F8F7F', '#FFE3B0'], ['লাল নীল বেলুন', '#7A4A8C', '#FFFFFF'], ['সবুজ সবজি', '#5E9E4B', '#FFF6E0']];
  /* all ten boards share one picture, so the phone draws them in one go */
  const boards = () => NS.canvasTex(1024, 1280, (g, w, h) => { const ch = h / 5, cw = w / 2; NAMES.forEach(([t, bg, fg], i) => { const x = (i % 2) * cw, y = (i / 2 | 0) * ch; g.fillStyle = bg; g.fillRect(x, y, cw, ch); g.strokeStyle = fg; g.lineWidth = 7; g.strokeRect(x + 14, y + 14, cw - 28, ch - 28); g.lineWidth = 2; g.strokeRect(x + 26, y + 26, cw - 52, ch - 52); for (let c = 0; c < 4; c++) { const fx = x + (c % 2 ? cw - 46 : 46), fy = y + (c > 1 ? ch - 46 : 46); g.fillStyle = fg; for (let p = 0; p < 6; p++) { g.beginPath(); g.ellipse(fx + Math.cos(p * 1.047) * 9, fy + Math.sin(p * 1.047) * 9, 8, 5, p * 1.047, 0, 7); g.fill(); } g.fillStyle = bg; g.beginPath(); g.arc(fx, fy, 5, 0, 7); g.fill(); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 78; do { g.font = `700 ${s}px Baloo,Hind,sans-serif`; s -= 4; } while (g.measureText(t).width > cw - 96); g.fillText(t, x + cw / 2, y + ch / 2 + 6); }); });

  function dress() {
    const R = W.roads.main, r = NS.rng(77), b = new GB(), gl = new GB(), at = (z, o) => { const p = R[W.nearIdx(R, 0, z)[0]]; return [p.x - p.tz * o, p.z + p.tx * o, p]; }, root = new THREE.Group(), clear = (x, z, m) => !W.col.some(c => x > c[0] - m && x < c[1] + m && z > c[2] - m && z < c[3] + m);
    const wall = ['#F2C879', '#8FD0C4', '#F0A58F', '#A9C8EC', '#F3E2B8', '#C9B2DE'], awn = ['#E4572E', '#F2B632', '#0F8F7F', '#D94C8A', '#3B5FC0'], fruit = ['#F5A623', '#E4572E', '#8CCB4F', '#D9402F', '#F2D64B'];

    /* two rows of shops behind the stalls */
    const pos = [], uv = [], nor = []; let n = 0; for (let i = 0; i < 20; i++) {
      const s = i % 2 ? 1 : -1, z0 = 172 + (i >> 1) * 10.6, [x, z, p] = at(z0, s * 17.2), a = Math.atan2(p.tx, p.tz), h = 3.6 + (i * 7 % 3) * 1.5, k = wall[i % 6]; if (!clear(x, z, 3.4)) continue;
      const X = Math.cos(a), Z = -Math.sin(a), fx = p.x - x, fz = p.z - z, fl = Math.hypot(fx, fz), ux = fx / fl, uz = fz / fl, sx = -uz, sz = ux, P = (f, y, v) => [x + ux * f + sx * v, y, z + uz * f + sz * v];
      b.box(x, 0, z, 6, h, 9.4, k, a); b.box(x, h, z, 6.5, .3, 9.9, awn[(i + 2) % 5], a); { const q = P(3.05, .1, 0); b.box(q[0], q[1], q[2], .12, 2.6, 6.6, '#3B2A20', a); } for (let c = -3; c <= 3; c++) two(b, P(3, 3, c - .5), P(3, 3, c + .5), P(4.7, 2.45, c + .5), P(4.7, 2.45, c - .5), c % 2 ? awn[i % 5] : '#FFF6E0'); if (h > 4.8) for (const c of [-2.6, 0, 2.6]) { const q = P(3.05, h - 1.5, c); b.box(q[0], q[1], q[2], .12, .95, 1.1, '#2E6E8E', a); }
      /* goods in front */ for (let c = -2; c <= 2; c++) { const q = P(3.9, 0, c * 1.25); b.box(q[0], 0, q[2], .8, .55, 1, '#A9713F', a); for (let e = 0; e < 3; e++) { const o = P(3.9 + (e % 2 ? .18 : -.18), .62, c * 1.25 + (e - 1) * .28); b.dome(o[0], o[1], o[2], .2, 1, 6, fruit[(i + c + 5 + (e === 1 ? 1 : 0)) % 5], true); } }
      W.col.push([x - 4, x + 4, z - 5, z + 5]);
      /* the board, tipped towards the road */ const c = n % 10, u0 = (c % 2) / 2, v1 = 1 - (c / 2 | 0) / 5, v0 = v1 - .2, y0 = 3.15, y1 = 4.7, A = P(3.2, y0, 2.7), B = P(3.2, y0, -2.7), C = P(3.5, y1, -2.7), E = P(3.5, y1, 2.7), q = s > 0 ? [B, A, E, C] : [B, A, E, C]; for (const [m, t] of [[0, [u0, v0]], [1, [u0 + .5, v0]], [2, [u0 + .5, v1]], [0, [u0, v0]], [2, [u0 + .5, v1]], [3, [u0, v1]]]) { pos.push(...q[m]); uv.push(...t); nor.push(ux, 0, uz); } n++;
    }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); root.add(new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ map: boards(), side: THREE.DoubleSide })));

    /* tea stall with benches, balloon cart, hand carts */
    { const [x, z] = at(176, -9.6); b.box(x, 0, z, 1.4, 1, 2.6, '#8C5A32'); b.cyl(x, 1, z - .5, .22, .16, .42, 8, '#C9CED1', 1); for (let i = 0; i < 4; i++) b.cyl(x + .3, 1, z + .1 + i * .28, .07, .09, .16, 6, '#C2712E', 1); b.box(x - 1.6, .35, z, .45, .1, 2.6, '#A9713F'); W.col.push([x - .8, x + .8, z - 1.4, z + 1.4]); }
    for (const [zz, o] of [[206, 9.7], [246, -9.7]]) { const [x, z] = at(zz, o); b.box(x, .5, z, 1.1, .12, 1.7, '#A9713F'); for (const q of [-.5, .5]) b.cyl(x + q, 0, z, .06, .06, .55, 5, '#3E3A36'); for (let i = 0; i < 13; i++) { const a = i * 2.4, q = .25 + (i % 4) * .22, y = 2.6 + (i % 5) * .34; gl.dome(x + Math.cos(a) * q, y, z + Math.sin(a) * q, .3, 1.2, 8, ['#E8443F', '#F2B632', '#2C6EA6', '#2FB36A', '#D94C8A'][i % 5], true); two(b, [x, .6, z], [x + .02, .6, z], [x + Math.cos(a) * q + .02, y - .3, z + Math.sin(a) * q], [x + Math.cos(a) * q, y - .3, z + Math.sin(a) * q], '#FFFFFF'); } W.col.push([x - .7, x + .7, z - .9, z + .9]); }

    /* paper flags across the road, well above every rider */
    const flag = ['#E8443F', '#F2B632', '#2FB36A', '#2C6EA6', '#D94C8A', '#FF9A56']; for (let i = 0; i < 8; i++) { const z0 = 170 + i * 13.5, [ax, az] = at(z0, -9.2), [bx, bz] = at(z0, 9.2); for (const [x, z] of [[ax, az], [bx, bz]]) b.cyl(x, 0, z, .09, .07, 7.6, 5, '#C9A06A'); const N = 17; for (let j = 0; j < N; j++) { const f = j / N, e = (j + 1) / N, y = t => 7.4 - Math.sin(t * Math.PI) * 1.1, p = [ax + (bx - ax) * f, y(f), az + (bz - az) * f], q = [ax + (bx - ax) * e, y(e), az + (bz - az) * e], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - .75, (p[2] + q[2]) / 2]; gl.tri(p, m, q, flag[(i + j) % 6]); gl.tri(q, m, p, flag[(i + j) % 6]); } }

    /* bamboo arches at both ends of the village */
    for (const z0 of [-196, 834]) { const [ax, az, p] = at(z0, -8), [bx, bz] = at(z0, 8), a = Math.atan2(p.tx, p.tz); for (const [x, z] of [[ax, az], [bx, bz]]) { b.cyl(x, 0, z, .28, .24, 6.2, 8, '#2FB36A'); for (let i = 0; i < 5; i++) b.cyl(x, .8 + i * 1.15, z, .31, .31, .16, 8, '#F2B632'); } b.box(p.x, 6.1, p.z, 16.8, .5, .5, '#D9402F', a); for (let i = 0; i < 16; i++) { const f = (i + .5) / 16, x = ax + (bx - ax) * f, z = az + (bz - az) * f; gl.dome(x, 5.9, z, .24, 1, 7, flag[i % 6], true); } }

    /* flowers and small mile stones along the whole road */
    const fl = []; for (let i = 6; i < R.length - 6; i += 3) { const p = R[i]; if (p.z > 338 && p.z < 422) continue; for (const s of [-1, 1]) { if (r() < .42) continue; const o = 8 + r() * 1.1; fl.push([p.x - p.tz * o * s, 0, p.z + p.tx * o * s, r() * 6, .8 + r() * .7]); } } const plant = k => { const g = new GB(); for (let i = 0; i < 4; i++) { const a = i * 1.7, q = .22, y = .34 + i * .07; g.cyl(Math.cos(a) * q, 0, Math.sin(a) * q, .03, .02, y, 3, '#3F8F3A'); g.dome(Math.cos(a) * q, y, Math.sin(a) * q, .13, .8, 6, k, true); } g.dome(0, .06, 0, .32, .5, 6, '#4FA447'); return g.geo(); }; ['#FFD84D', '#FF6F91', '#FFFFFF'].forEach((k, i) => root.add(NS.inst(plant(k), NS.M.flat, fl.filter((_, j) => j % 3 === i))));

    /* parked rickshaws */
    const pk = [[186, 8.4], [214, -8.4], [232, 8.4], [262, -8.4], [140, 8.6], [470, -8.6], [500, 8.6], [782, 8.6]].map(([z0, o]) => { const [x, z, p] = at(z0, o); return [x, 0, z, Math.atan2(p.tx, p.tz) + (o > 0 ? .25 : Math.PI - .25), 1.1]; }).filter(p => clear(p[0], p[2], 1)); ['#D94C8A', '#F2B632', '#0F8F7F'].forEach((k, i) => { const l = pk.filter((_, j) => j % 3 === i); l.length && root.add(NS.inst(S.rickshaw(k), NS.M.flat, l, 1)); }); pk.forEach(p => W.col.push([p[0] - 1, p[0] + 1, p[2] - 1.4, p[2] + 1.4]));

    /* a crowd: six kinds of people, most of them in the bazaar */
    const KIND = [{ skin: '#B27B52', top: '#F2EBDD', leg: '#5C6E8A', hat: 'cap', hatK: '#FFFFFF', beard: '#2B201A' }, { skin: '#C68E62', top: '#D94C8A', leg: '#A8326A', hat: 'scarf', hatK: '#FFD166', skirt: 1 }, { skin: '#A8714A', top: '#2C6EA6', leg: '#C2553F', hat: 'none', skirt: 1 }, { skin: '#C68E62', top: '#0F8F7F', leg: '#0B6E63', hat: 'scarf', hatK: '#F4F1EA', skirt: 1 }, { skin: '#B98058', top: '#F2B632', leg: '#39424A', hat: 'none' }, { skin: '#B27B52', top: '#7A4A8C', leg: '#5E3A6E', hat: 'scarf', hatK: '#FF9A56', skirt: 1 }].map(o => S.folk(o).geo()), L = KIND.map(() => []);
    for (let i = 0; i < 44; i++) { const town = i < 30, z0 = town ? 170 + (i * 37 % 104) + r() * 3 : [-120, -60, 30, 90, 128, 300, 452, 508, 560, 600, 680, 720, 760, 800][i - 30], s = i % 2 ? 1 : -1, [x, z, p] = at(z0, s * (town ? 9 + r() * 3.6 : 8.6 + r() * 1.6)); if (!clear(x, z, .5)) continue; const a = Math.atan2(p.x - x, p.z - z) + (r() - .5) * 1.8; L[i % 6].push([x, .03, z, a, (i % 5 === 4 ? .74 : .96) + r() * .08]); W.col.push([x - .3, x + .3, z - .3, z + .3]); }
    const crowd = L.map((l, i) => { const m = NS.inst(KIND[i], NS.M.flat, l); m.userData.l = l; root.add(m); return m; });

    root.add(b.mesh(), gl.mesh(NS.M.flat, 0)); W.o.scene.add(root);
    /* people shift a little on their feet; only while someone is near enough to see it */
    const o3 = new THREE.Object3D(), an = W.anim; let t = 0; W.anim = (dt, T, px, pz) => { if (an) an(dt, T, px, pz); t += dt; if (t < .05) return; t = 0; crowd.forEach((m, k) => { m.userData.l.forEach((p, i) => { if (Math.abs(p[2] - pz) > 95) return; o3.position.set(p[0], p[1] + Math.abs(Math.sin(T * 2.2 + i * 2 + k)) * .05, p[2]); o3.rotation.set(0, p[3] + Math.sin(T * .7 + i * 3 + k) * .35, Math.sin(T * 1.7 + i + k) * .03); o3.scale.setScalar(p[4]); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); }); m.instanceMatrix.needsUpdate = true; }); };
  }
  const build = NS.DESH.build; NS.DESH.build = async step => { await build(step); dress(); await step(); };
})();
