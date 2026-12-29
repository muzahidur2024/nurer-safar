/* Inside the Haram: small map, the way on the ground, step panel, Auto and Skip.
   The steps themselves are in missions.js */
(function () {
  const $ = id => document.getElementById(id), G = NS.G, W = NS.W, HR = NS.HR, A = NS.A, bn = NS.bn; if (!G) return; const me = G.me, camS = G.camS;

  /* ---------- the way: round the Kaaba, and through the opening to Safa and Marwa ---------- */
  const GA = [46, 3], GB = [58, 6], ring = 20;
  const round = (a, b) => { // points from a to b that never cross the Kaaba, the Hijr or the Maqam
    const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dz) / l)); if (Math.hypot(a[0] + dx * t, a[1] + dz * t) > 17.6 || Math.hypot(b[0], b[1]) < 17.4 && t > .97) return [b];
    const p = Math.atan2(a[1], a[0]), q = Math.atan2(b[1], b[0]); let d = ((q - p + Math.PI * 3) % (Math.PI * 2)) - Math.PI; const n = Math.max(1, Math.ceil(Math.abs(d) / .3)), o = []; for (let i = 1; i < n; i++) { const c = p + d * i / n; o.push([Math.cos(c) * ring, Math.sin(c) * ring]); } o.push(b); return o; };
  G.wayTo = (tx, tz) => { const a = [me.x, me.z], b = [tx, tz]; if (G.mode !== 'haram') return [b]; const s = a[0] >= 54, t = tx >= 54; if (s === t) return s ? [b] : round(a, b); if (t) return [...(Math.hypot(a[0] - 46, a[1] - 3) < 2.5 || a[0] > 46 ? [] : round(a, GA)), GB, b]; return [GB, GA, ...round(GA, b)]; };
  const line = () => G.way ? G.way() : G.target && !G.lock ? G.wayTo(G.target.x, G.target.z) : null;

  /* yellow dots on the floor show the way */
  let dots = null; const N = 9; const dotTick = () => {
    const w = (G.mode === 'haram' || G.mode === 'walk') && line(); if (!dots) { const g = new THREE.CircleGeometry(.2, 12); g.rotateX(-Math.PI / 2); dots = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#FFB800', fog: false }), N); dots.frustumCulled = false; dots.o = new THREE.Object3D(); }
    const sc = G.cur().scene; if (dots.parent !== sc) sc.add(dots); dots.visible = !!w; if (!w) return; const gap = 1.7; let s = 1.5 + (G.t * 1.6) % gap, i = 0, x = me.x, z = me.z, k = 0, run = 0; const o = dots.o;
    for (const p of w) { const l = Math.hypot(p[0] - x, p[1] - z); while (i < N && s <= run + l && l > .01) { const f = (s - run) / l, u = x + (p[0] - x) * f, v = z + (p[1] - z) * f; o.position.set(u, (G.mode === 'haram' ? 0 : Math.max(0, W.ground(u, v)) + .06) + .06, v); o.scale.setScalar(1.15 - i * .07); o.updateMatrix(); dots.setMatrixAt(i++, o.matrix); s += gap; } run += l; x = p[0]; z = p[1]; }
    for (k = i; k < N; k++) { o.position.y = -50; o.updateMatrix(); dots.setMatrixAt(k, o.matrix); } dots.instanceMatrix.needsUpdate = true;
  };

  /* ---------- map ---------- */
  G.hmap = mc => {
    const S = 208, k = 2.4, h = camS.yaw, c = Math.cos(h + Math.PI), s = Math.sin(h + Math.PI), C = S / 2, Y = S * .56, P = (x, z) => { const u = (x - me.x) * k, v = (z - me.z) * k; return [C + u * c - v * s, Y + u * s + v * c]; };
    mc.setTransform(1, 0, 0, 1, 0, 0); mc.fillStyle = '#CDBB97'; mc.fillRect(0, 0, S, S); mc.setTransform(c, s, -s, c, C, Y); mc.scale(k, k); mc.translate(-me.x, -me.z);
    mc.fillStyle = '#FBF8F0'; mc.beginPath(); mc.arc(0, 0, 45, 0, 7); mc.fill(); mc.fillRect(38, -13, 20, 26); mc.fillRect(54, -52, 16, 96); mc.fillStyle = '#A98663'; for (const q of [HR.SAFA, HR.MARWA]) mc.fillRect(54, q.z > 0 ? q.z - 1 : q.z - 7, 16, 8); mc.fillStyle = '#8FD6A8'; mc.fillRect(54, -20, 16, 32);
    mc.strokeStyle = '#3FA66B'; mc.lineWidth = 1.4; mc.beginPath(); mc.moveTo(10, 0); mc.lineTo(38, 0); mc.stroke(); mc.save(); mc.rotate(-Math.PI / 4); mc.strokeStyle = '#B9B09C'; mc.lineWidth = 2; mc.beginPath(); mc.arc(0, -8, 6, Math.PI, 0); mc.stroke(); mc.fillStyle = '#15161A'; mc.fillRect(-7.4, -7.4, 14.8, 14.8); mc.fillStyle = '#E8BE55'; mc.fillRect(-7.4, -3.4, 14.8, 2); mc.restore(); mc.fillStyle = '#D9A93C'; mc.beginPath(); mc.arc(HR.MAQAM.x, HR.MAQAM.z, 2, 0, 7); mc.fill(); mc.fillStyle = '#2FA7D8'; mc.beginPath(); mc.arc(HR.ZAM.x, HR.ZAM.z + 1.5, 3, 0, 7); mc.fill();
    const w = line(); if (w) { mc.strokeStyle = '#E4572E'; mc.lineWidth = 2.4; mc.lineCap = 'round'; mc.setLineDash([.1, 4.4]); mc.beginPath(); mc.moveTo(me.x, me.z); for (const p of w) mc.lineTo(p[0], p[1]); mc.stroke(); mc.setLineDash([]); }
    mc.setTransform(1, 0, 0, 1, 0, 0); if (G.target) { let [x, y] = P(G.target.x, G.target.z); const l = Math.hypot(x - C, y - C); if (l > 86) { x = C + (x - C) * 86 / l; y = C + (y - C) * 86 / l; } mc.fillStyle = '#E4572E'; mc.strokeStyle = '#fff'; mc.lineWidth = 4; mc.beginPath(); mc.arc(x, y, 11, 0, 7); mc.fill(); mc.stroke(); }
    mc.font = '700 26px Baloo,Hind,sans-serif'; mc.textAlign = 'center'; mc.textBaseline = 'middle'; mc.lineWidth = 6; mc.lineJoin = 'round'; for (const [t, x, z] of [['কাবা', 0, 0], ['সাফা', 62, 42], ['মারওয়া', 62, -50]]) { let [u, v] = P(x, z); const l = Math.hypot(u - C, v - C); if (t !== 'কাবা' && l > 100) continue; if (l > 74) { u = C + (u - C) * 74 / l; v = C + (v - C) * 74 / l; } if (t === 'কাবা' && l <= 100) { u += u < C + 6 ? 42 : -42; u = Math.max(52, Math.min(146, u)); v = Math.max(40, v); } mc.strokeStyle = '#fff'; mc.strokeText(t, u, v); mc.fillStyle = '#0B4F55'; mc.fillText(t, u, v); }
    mc.save(); mc.translate(C, Y); let d = -(me.h - camS.yaw); mc.rotate(d); mc.fillStyle = '#0B4F55'; mc.strokeStyle = '#fff'; mc.lineWidth = 5; mc.beginPath(); mc.moveTo(0, -18); mc.lineTo(12, 13); mc.lineTo(0, 6); mc.lineTo(-12, 13); mc.closePath(); mc.stroke(); mc.fill(); mc.restore();
  };

  /* ---------- step panel, Auto, Skip ---------- */
  let on = 0; const btn = () => { $('au').classList.toggle('on', !!G.auto); $('au').firstElementChild.textContent = G.auto ? 'অটো চলছে' : 'অটো'; $('au').style.setProperty('--p', '0%'); };
  G.steps = (i, n, t, w) => { on = i != null; document.body.classList.toggle('um', on); $('um').hidden = $('ub').hidden = !on; if (!on) { G.auto = G.fast = 0; btn(); return; } $('ut').textContent = `ধাপ ${bn(i + 1)}/${bn(n)}: ${t}`; $('up').textContent = w; G.rounds(null); btn(); };
  G.rounds = n => { const u = $('ur'); u.innerHTML = n == null ? '' : Array.from({ length: 7 }, (_, i) => `<i class="${i < n ? 'd' : i === n ? 'c' : ''}"></i>`).join(''); };
  G.tell = t => { $('up').textContent = t; };
  G.setAuto = v => { if (!!G.auto === !!v) return; G.auto = v ? 1 : 0; key = ''; btn(); };
  $('au').onclick = () => { A.tap(); G.setAuto(!G.auto); G.toast(G.auto ? 'অটো চালু। ধাপগুলো নিজে নিজে চলবে।' : 'এবার তুমি হাঁটো', 0, 2200); }; $('fa').onclick = () => { A.tap(); G.fast = G.fast ? 0 : 1; $('fa').classList.toggle('on', !!G.fast); };
  /* tap the panel: all steps, and day or night */
  $('um').onclick = () => { A.tap(); const U = NS.US, c = G.sv.ust || 0, day = G.sv.hday, s = NS.sheet(`<h2>উমরার ধাপ</h2><p class="sub">যে ধাপে চাপ দেবে, সেখানে যাবে</p><div class="list">${U.map((u, i) => i ? `<button data-i="${i}"${i === c ? ' style="box-shadow:0 0 0 4px #F5B82E inset"' : ''}><span class="n">${i < c ? '✓' : bn(i + 1)}</span><span>${u.n}<small>${u.w}</small></span></button>` : '').join('')}</div><div class="btns"><button class="alt" id="hd">${day ? 'রাত দেখাও' : 'দিন দেখাও'}</button></div>`); s.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { G.modal(null); G.goStep(+b.dataset.i); }); $('hd').onclick = () => { G.sv.hday = day ? 0 : 1; G.save(); G.modal(null); }; };
  $('sk').onclick = () => { A.tap(); G.nextStep && G.nextStep(); };

  /* Auto reads at a child's pace, presses for the player and walks the way */
  let key = '', wait = 0, need = 0; const vis = id => !$(id).hidden, read = (s, m) => Math.max(m || 4, Math.min(30, 2.5 + s.replace(/\s+/g, ' ').length / 11));
  const later = (k, sec, dt, f) => { if (k !== key) { key = k; wait = 0; need = sec; } const talk = A.playing() || window.speechSynthesis && speechSynthesis.speaking && A.voice && A.on; wait += dt; $('au').style.setProperty('--p', Math.min(100, wait / need * 100) + '%'); if (wait >= need && (!talk || wait > need * 2.5)) { key = ''; f(); $('au').style.setProperty('--p', '0%'); } };
  const pilot = dt => {
    if ($('fade').classList.contains('on')) return; if (vis('modal')) {
      const s = $('sheet'), dk = s.querySelector('#dk'), h = s.querySelector('h2') ? s.querySelector('h2').textContent : ''; if (s.querySelector('.x') || s.querySelector('#fr') || s.querySelector('[data-u]')) { if (s.querySelector('#fr')) G.setAuto(0); return; }
      if (s.querySelector('.opt') && !dk) { const z = Object.values(NS.QUIZ).find(q => q.q === h), b = z && s.querySelectorAll('.opt button')[z.a]; if (b) later('q' + h, read(s.textContent, 7), dt, () => b.click()); return; }
      if (dk) later('m' + h + s.textContent.length, read(s.textContent, s.querySelector('.ar') ? 9 : 5), dt, () => dk.click()); return;
    }
    if (vis('talk')) return later('t' + $('talk').textContent, read($('talk').querySelector('p').textContent), dt, () => $('tn').click());
    const q = [...document.querySelectorAll('#ask button')]; if (q.length) return later('a' + $('ask').textContent, G.path ? 2.2 : 6, dt, () => (document.querySelector('#ask .g') || q[Math.random() * q.length | 0]).click());
    if (vis('act')) { const t = $('act').textContent; if (t === 'থামো') return; return later('b' + t, 3, dt, () => $('act').click()); }
  };
  G.autoDir = () => { const T = G.target; if (!G.auto || !T || G.lock || G.path) return null; const w = G.wayTo(T.x, T.z), p = w.find((p, i) => i === w.length - 1 || Math.hypot(p[0] - me.x, p[1] - me.z) > 1.2); return Math.atan2(p[0] - me.x, p[1] - me.z); };
  /* name signs over the places, readable from afar */
  let signs = null; const sign = (t, x, y, z, s) => { const c = document.createElement('canvas'); c.width = 384; c.height = 80; const m = c.getContext('2d'); m.font = '700 46px Baloo,Hind,sans-serif'; const w = Math.min(376, m.measureText(t).width + 40); m.fillStyle = 'rgba(11,79,85,.92)'; m.beginPath(); const l = (384 - w) / 2; m.moveTo(l + 24, 6); m.arcTo(l + w, 6, l + w, 74, 24); m.arcTo(l + w, 74, l, 74, 24); m.arcTo(l, 74, l, 6, 24); m.arcTo(l, 6, l + w, 6, 24); m.fill(); m.fillStyle = '#fff'; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText(t, 192, 43); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, fog: false, transparent: true, depthWrite: false })); p.position.set(x, y, z); p.s = s; return p; };
  const showSigns = () => { if (G.mode !== 'haram') return; if (!signs) { signs = new THREE.Group(); signs.add(sign('হাজরে আসওয়াদ', 10, 4.1, .2, 1), sign('কাবার দরজা', 8.4, 7.3, -3.2, 1), sign('রুকনে ইয়ামানি', 0, 4.2, 10, 1), sign('হিজরে ইসমাঈল', -11, 3, -11, 1.1), sign('মাকামে ইবরাহীম', HR.MAQAM.x, 5.2, HR.MAQAM.z, 1.1), sign('যমযম', HR.ZAM.x, 3.6, HR.ZAM.z + 1.6, 1.2), sign('সাফা', 62, 6, 47, 1.8), sign('মারওয়া', 62, 6, -55, 1.8)); HR.o.scene.add(signs); } for (const p of signs.children) { const k = p.s * Math.max(.75, Math.min(2.3, G.cam.position.distanceTo(p.position) / 17)); p.scale.set(4.8 * k, k, 1); } if (G.sv.hday) { HR.o.sun.intensity *= .62; HR.o.hemi.intensity *= .68; } const d = G.sv.hday ? 0 : 1; if (HR.day !== d) { HR.day = d; for (const [l, v] of HR.lamps) l.intensity = v * (d || .12); } };
  G.umTick = dt => { dotTick(); showSigns(); if (!on) return; if ($('fa').hidden === !!G.path) { $('fa').hidden = !G.path; if (!G.path) { G.fast = 0; $('fa').classList.remove('on'); } } document.body.classList.toggle('mo', vis('modal')); if (G.auto) pilot(dt); };
})();
