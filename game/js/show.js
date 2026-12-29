/* The big moments: names of places, the mission complete screen, and the frame hook that ticks the new parts */
(function () {
  const $ = id => document.getElementById(id), G = NS.G, A = NS.A, W = NS.W, bn = NS.bn; if (!G) return; const sv = G.sv;
  if (sv.vol) Object.assign(A.vol, sv.vol); A.setVol('v', A.vol.v);
  NS.still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* opts: t name, p words, src small note, calm, say, btns [[label, action or null]]; null = go on with the story */
  NS.win = o => G.P(ok => {
    const J = NS.joyWin ? NS.joyWin(o.calm) : null;
    const L = J && !o.calm ? J.cells : [['তারা', Object.keys(sv.stars).length], ['খেজুর', sv.dates], ['সিল', Object.keys(sv.stamps).length]];
    const s = G.modal(`<div class="wk">${o.calm ? 'মাশাআল্লাহ' : 'মিশন সম্পূর্ণ'}</div><h2>${o.t}</h2>${o.p ? `<p class="mn">${o.p}</p>` : ''}<div class="wst">${L.map((x, i) => `<div style="--i:${i}"><b data-n="${x[1]}">${J && !o.calm ? '+' : ''}${bn(x[1])}</b><span>${x[0]}</span></div>`).join('')}</div>${J ? J.html : ''}${o.src ? `<p class="src">${o.src}</p>` : ''}<div class="btns">${o.btns.map((b, i) => `<button ${i ? 'class="alt"' : 'id="dk" class="g"'} data-b="${i}">${b[0]}</button>`).join('')}</div>`);
    $('modal').classList.add('win'); if (o.calm) $('modal').classList.add('calm'); else A.fx('mission-done', 1) || A.star(); if (o.say) setTimeout(() => A.say(o.say), o.calm ? 60 : 900);
    s.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const f = o.btns[b.dataset.b][1]; A.tap(); G.modal(null); ok(); if (f) f(); });
  });

  /* the name of a place, large, when you drive into it */
  let was = null, pt = 0; const where = () => { const c = G.carS, L = W.id === 'ilm' ? NS.PLACES2 : W.id === 'safar' ? NS.PLACES : []; for (const p of L) if (Math.hypot(p.x - c.x, p.z - c.z) < p.r * (was === p.id ? 1.5 : 1.1)) return p; return null; };
  const place = dt => { pt -= dt; if (pt > 0 || G.mode !== 'drive' || G.paused) return; pt = .4; const p = where(); if (!p) { was = null; return; } if (p.id === was) return; was = p.id; const e = $('place'); e.textContent = p.n; e.className = ''; void e.offsetWidth; e.className = 'on'; };

  /* the road to the goal, for both maps; worked out again twice a second */
  let rl = [], rt = -1, rk = null; G.routeLine = () => {
    const T = G.target, c = G.carS; if (!T) return []; if (rk === T && G.t - rt < .2 && G.t >= rt) return rl; rk = T; rt = G.t; let x = c.x, z = c.z; const L = [[x, z]];
    for (let i = 0; i < 60; i++) { const w = W.route(x, z, T.x, T.z); if (Math.hypot(w.x - x, w.z - z) < 1) break; L.push([w.x, w.z]); if (w.x === T.x && w.z === T.z) break; x = w.x; z = w.z; } return rl = L;
  };
  /* the point this many metres further along the road to the goal */
  G.ahead = m => { const L = G.routeLine(), c = G.carS; let x = c.x, z = c.z; for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i][0] - x, L[i][1] - z); if (d >= m) return [x + (L[i][0] - x) * m / d, z + (L[i][1] - z) * m / d]; m -= d; x = L[i][0]; z = L[i][1]; } return [x, z]; };
  /* moving chevrons on the road show the way to turn */
  const NC = 9; let cv = null; const co = new THREE.Object3D(), way = () => {
    const on = G.mode === 'drive' && G.target && !G.target.quiet && !W.direct; if (!cv) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1.5, 0, -.9, 0, 0, 1.1, 0, 0, .1, -1.5, 0, -.9, 0, 0, .1, -1.5, 0, -1.9, 1.5, 0, -.9, 0, 0, .1, 0, 0, 1.1, 1.5, 0, -.9, 1.5, 0, -1.9, 0, 0, .1], 3)); cv = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#23D5C5', transparent: true, opacity: .82, side: THREE.DoubleSide, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), NC); cv.frustumCulled = false; cv.renderOrder = 2; }
    cv.visible = !!on; if (!on) return; const sc = G.cur().scene; if (cv.parent !== sc) sc.add(cv); const c = G.carS, left = Math.hypot(G.target.x - c.x, G.target.z - c.z) - G.target.r * .6, s0 = 9 - (NS.still ? 0 : G.t * 5 % 7);
    for (let i = 0; i < NC; i++) { const m = s0 + 7 * i, a = G.ahead(m), b = G.ahead(m + 1.5), ok = m > 6 && m < left + 6 && Math.hypot(b[0] - a[0], b[1] - a[1]) > .3; co.position.set(a[0], ok ? W.ground(a[0], a[1]) + .2 : -99, a[1]); co.rotation.set(0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0); co.scale.setScalar(ok ? Math.min(1, (m - 6) / 4, (69 - m) / 14 + .2) : .001); co.updateMatrix(); cv.setMatrixAt(i, co.matrix); } cv.instanceMatrix.needsUpdate = true;
  };
  let hm = null; NS.frame = dt => { const h = G.mode === 'haram' || G.mode === 'pray'; if (h !== hm) { hm = h; document.body.classList.toggle('hm', h); } place(dt); way(); NS.radioTick && NS.radioTick(dt); NS.callTick && NS.callTick(dt); NS.cityTick && NS.cityTick(dt); if (G.mode !== 'title' || A.un) NS.ambience(dt); };
})();
