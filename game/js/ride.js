/* নেকির রিকশা: the round. One trip through the village, three passengers, about three minutes.
   The rickshaw keeps to the road line by itself. The child steers left and right and can brake.
   u = metres travelled, o = metres to the right of the middle of the road. A child who presses nothing still arrives.
   Nothing can be lost and nobody can be hurt: the rickshaw stops by itself for ducks. */
(function () {
  const $ = id => document.getElementById(id), G = NS.G, A = NS.A, W = NS.W, bn = NS.bn, S = NS.S; if (!G || !NS.RIDE_KIT) return;
  const sv = G.sv, car = G.carS, D = NS.RIDE_DATA, K = NS.RIDE_KIT, TX = D.TX, F = NS.FUN, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const rs = sv.ride = Object.assign({ n: 0, pax: {}, sm: 0, best: 0, words: {}, art: 0, day: '', got: [], prog: [], told: {} }, sv.ride);
  const R = NS.RIDE = { on: 0, st: rs }, LANE = K.LANE, SEG = 326, START = 52;
  /* places inside one passenger's stretch, in metres from the pick-up */
  const AT = { gate1: 104, ramp: 120, puddle: 138, folk: 149, deed: 170, gate2: 240, echo: 296, drop: SEG };

  /* ---------- the screen ---------- */
  const box = document.createElement('div'); box.id = 'ride'; box.hidden = true;
  box.innerHTML = `<div id="rpad"></div><div id="rtop"><button id="rps" class="ib" aria-label="একটু থামি"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button><div id="rway" aria-hidden="true"><i></i>${'<b></b>'.repeat(3)}<s></s></div><div id="rcnt"><span><svg viewBox="0 0 24 24" aria-label="হাসি"><path d="M12 21C5 15.500 2.500 12 2.500 8.500a5 5 0 019.500-2 5 5 0 019.500 2C21.500 12 19 15.500 12 21z" fill="#FF6F91"/></svg><b id="rsm">০</b></span><span><svg viewBox="0 0 24 24" aria-label="খেজুর"><ellipse cx="12" cy="12.500" rx="6" ry="8.500" fill="#C2712E"/><path d="M10 6.500q-2 5 0 11" stroke="#F2B87A" stroke-width="1.600" fill="none"/></svg><b id="rdt">০</b></span></div></div>
    <div id="rmid"><div id="rsay" role="status" hidden><span class="who"></span><div><b></b><p></p></div></div><div id="rgate" hidden>${[0, 1, 2].map(i => `<button data-i="${i}" style="--k:${K.COL[i]}"><b></b><i lang="ar" dir="rtl"></i><u aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6l-5 4zM16.500 9a4 4 0 010 6"/></svg></u></button>`).join('')}</div><div id="rword" hidden><p class="rl"></p><p class="ra" lang="ar" dir="rtl"></p><p class="rt"></p><p class="rb"></p><p class="rs"></p></div></div>
    <div id="rlow"><div id="rfact" hidden><p></p><small></small></div><div id="rnote" role="status"></div><button id="ract" hidden></button></div>
    <div id="rctl"><button id="rlt" aria-label="বামে"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button id="rbk">থামো</button><button id="rrt" aria-label="ডানে"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div><button id="rhn" class="ib" aria-label="হর্ন"><svg viewBox="0 0 24 24"><path d="M3 10v4l4 .5L15 19V5L7 9.500zM18 9v6M21 7.500v9"/></svg></button><p id="rkey"><kbd>←</kbd><kbd>→</kbd> ডানে-বামে <kbd>Space</kbd> থামো <kbd>H</kbd> হর্ন</p>`;
  $('place').before(box);
  const say = $('rsay'), word = $('rword'), cards = $('rgate'), note = $('rnote'), fact = $('rfact'), act = $('ract');

  let timers = []; const after = (s, f) => timers.push([R.t + s, f]);
  let sayT = 0, noteT = 0, factT = 0, wordT = 0;
  const speak = (p, t, s) => { say.querySelector('.who').innerHTML = p ? K.face(p.look) : ''; say.querySelector('.who').hidden = !p; say.querySelector('b').textContent = p ? p.n : ''; say.querySelector('p').textContent = t; say.hidden = false; say.classList.remove('in'); void say.offsetWidth; say.classList.add('in'); sayT = s || 2 + t.length * .062; A.say(t); };
  const tell = (t, s, k) => { note.textContent = t; note.className = 'on ' + (k || ''); noteT = s || 2.6; A.say(t, 1); };
  const learn = (k, s) => { const f = D.FACT[k]; if (!f) return; fact.querySelector('p').textContent = f[0]; fact.querySelector('small').textContent = f[1]; fact.hidden = false; factT = s || 5; A.say(f[0], 1); };
  const pop = (t, c) => { [...box.getElementsByClassName('rpop')].slice(0, -2).forEach(x => x.remove()); const e = document.createElement('b'); e.className = 'fpop rpop ' + (c || ''); e.textContent = t; e.style.left = '50%'; e.style.marginTop = (R.pn = ((R.pn || 0) + 1) % 3) * 46 - 46 + 'px'; box.append(e); setTimeout(() => e.remove(), 1300); };
  const smile = (n, t) => { R.sm += n; $('rsm').textContent = bn(R.sm); pop((t ? t + ' ' : '') + '+' + bn(n)); };
  const add = (k, n = 1) => { R.c[k] = (R.c[k] || 0) + n; };

  /* ---------- the road ---------- */
  const P = (u, o) => { const r = W.roads.main, st = r.step, s = cl(R.dir > 0 ? u : r.len - u, 0, r.len - .01) / st, i = Math.min(r.length - 2, Math.floor(s)), f = s - i, a = r[i], b = r[i + 1], tx = (a.tx + (b.tx - a.tx) * f) * R.dir, tz = (a.tz + (b.tz - a.tz) * f) * R.dir; return { x: a.x + (b.x - a.x) * f - tz * o, z: a.z + (b.z - a.z) * f + tx * o, h: Math.atan2(tx, tz), tx, tz }; };
  const put = (m, u, o, y, turn) => { const p = P(u, o); m.position.set(p.x, y || 0, p.z); m.rotation.y = p.h + (turn || 0); return m; };

  /* ---------- which passengers, which moments ---------- */
  const open = () => D.PAX.filter(p => (p.need || 0) <= rs.n);
  const choose = () => { if (!rs.n) return ['hachi', 'aam', 'joma'].map(id => D.PAX.find(p => p.id === id)); const last = rs.last || [], q = open().map(p => [p, (rs.pax[p.id] || 0) * 3 + (last.includes(p.id) ? 4 : 0) + Math.random()]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => x[0]); return q.sort(() => Math.random() - .5); };
  const known = k => rs.words[k] || 0;
  const moments = (p, used) => { const L = p.m.map((m, i) => ({ ...m, i, p })), a = L[0].k === 'wasalam' || L[0].gag ? 0 : -1, w = m => (m.i === a && !known(m.k) ? -9 : known(m.k)) + (used[m.k] ? 50 : 0), s = L.slice().sort((x, y) => w(x) - w(y) || x.i - y.i).slice(0, 2); s.forEach(m => used[m.k] = 1); return s.sort((x, y) => x.i - y.i); };

  /* ---------- building a round ---------- */
  let kit = null; const things = () => {
    if (!kit) { const mk = (n, f) => Array.from({ length: n }, f); kit = { root: new THREE.Group(), gate: K.gate(), bits: K.bits(), ducks: mk(6, () => K.mesh(K.duck(), 1.25)), ramps: mk(2, () => K.mesh(K.ramp())), pud: mk(3, () => K.mesh(K.puddle())), ring: K.ring(), rock: K.mesh(S.rock(), 1.3), cat: K.mesh(S.cat(), 1.5), bowl: K.mesh(S.bowl(), 1.5), goat: K.mesh(S.goat(), 1.1), carts: ['#2C6EA6', '#C2352B', '#0F8F7F'].map(k => K.mesh(S.rickshaw(k), 1.12)), dates: new THREE.InstancedMesh(W.G.date, NS.M.flat, 64), flowers: K.bits(), folk: null }; kit.pud.forEach(p => { p.castShadow = false; p.receiveShadow = true; }); kit.dates.frustumCulled = false; for (let i = 0, c = new THREE.Color(1.9, 1.75, 1.5); i < 64; i++) kit.dates.setColorAt(i, c); kit.root.add(kit.gate.root, kit.bits.im, kit.ring, kit.rock, kit.cat, kit.bowl, kit.goat, kit.dates, ...kit.ducks, ...kit.ramps, ...kit.pud, ...kit.carts); }
    return kit;
  };
  const hideAll = () => { for (const m of [kit.rock, kit.cat, kit.bowl, kit.goat, kit.ring, kit.gate.root, ...kit.ducks, ...kit.ramps, ...kit.pud, ...kit.carts]) m.visible = false; };
  const DEEDS = ['duck', 'stone', 'water'], TOD = [.7, 1.3, 2.15, .4, 2.45, 3.7];
  const make = () => {
    const n = rs.n, k = things(), r = NS.rng(100 + n * 7); hideAll(); R.t = 0; timers = []; Object.assign(R, { u: 6, o: 0, vo: 0, v: 5, y: 0, vy: 0, air: 0, want: null, steer: 0, brk: 0, boost: 0, chain: 0, chT: -9, bumpT: -9, view: 0, viewT: 0, shake: 0, stop: null, hold: 0, slow: 0, auto: null, sm: 0, c: {}, shots: {}, again: [], done: [], missed: {}, saved: null, cur: -1, over: 0, dir: n % 2 ? -1 : 1, look: null, gateNow: null, others: [], dates: [], ramps: [], puds: [], deed: null, ev: [], snap: null, moved: 0, kick: 0 });
    R.len = W.roads.main.len; const used = {}; R.pax = choose().map((p, i) => ({ p, i, s: START + i * SEG, m: moments(p, used), f: 0, bumps: 0, right: 0, body: K.passenger(p.look), stop: '' }));
    for (const x of R.pax) { const s = R.dir > 0 ? x.s + AT.drop : R.len - x.s - AT.drop; x.stop = D.STOPS.reduce((a, b) => Math.abs(b[0] - s) < Math.abs(a[0] - s) ? b : a)[1]; k.root.add(x.body.root); wait(x); }
    if (k.rick) { k.root.remove(k.rick.root); k.rick.root.traverse(m => m.isMesh && m.geometry.dispose()); } k.rick = K.rick(rs.art, sv.who); k.root.add(k.rick.root);
    /* three villagers to greet */ if (!k.folk) { k.folk = [{ skin: '#B27B52', top: '#E9E2D0', leg: '#4B6E8E', hat: 'cap', hatK: '#FFFFFF', beard: '#E9E4DA' }, { skin: '#C68E62', top: '#1D8A4E', leg: '#176B3C', hat: 'scarf', hatK: '#F4F1EA' }, { kid: 1, skin: '#C68E62', top: '#F2B632', leg: '#39424A', hat: 'none' }].map(l => K.passenger(l)); k.folk.forEach(f => k.root.add(f.root)); }
    R.folk = k.folk.map((b, i) => { const u = R.pax[i].s + AT.folk, m = put(b.root, u, -7.4, 0, -Math.PI / 2 - .5); b.seat(false); return { b, u, done: 0, near: 0 }; });
    /* good deeds: today's task is always among them; azan on every trip back, which ends beside the village mosque */
    const need = NS.NEWS ? NS.NEWS.needs() : [], L = DEEDS.slice(n % 3).concat(DEEDS.slice(0, n % 3)).sort((a, b) => need.includes(b) - need.includes(a)), kinds = n % 2 ? [L[0], L[1], 'azan'] : L;
    R.rain = n % 4 === 2; if (R.rain) R.pax[1].m[1] = { ...D.RAIN, p: R.pax[1].p };
    for (const x of R.pax) {
      const s = x.s, E = (u, f) => R.ev.push([u, f]), lane = () => LANE[r() * 3 | 0]; if (!x.i) E(s - 40, () => pickup(x)); E(s + 8, () => chance('bismillah', 'আবার ছুটলাম!')); E(s + 62, () => { gag(x); if (x.p.gag === 'sneeze') after(1.1, () => chance('yarhamuk', 'চাচা হাঁচি দিয়ে আলহামদুলিল্লাহ বললেন!')); });
      E(s + AT.ramp - 24, () => chance('takbir', 'উঁচুতে উঠছি!')); E(s + AT.gate2 - 20, () => { if (R.rain && x.i === 1) { NS.CITY && NS.CITY.shower(20); chance('d-rain', 'বৃষ্টি নামল!'); } else chance('subhan', 'সামনে লাফ, তারপর নামা!'); }); E(s + AT.gate2 - 30, () => tail(x)); E(s + AT.drop - 40, () => drop(x));
      const kind = kinds[x.i], du = s + AT.deed; E(du - (kind === 'duck' ? 48 : 62), () => deed(kind, du, x));
      /* the free stretch after the first gate */ const l1 = lane(), l2 = LANE[(LANE.indexOf(l1) + 1 + (r() * 2 | 0)) % 3]; E(s + 60, () => { ramp(s + AT.ramp, l1); puddle(s + AT.puddle, l2); puddle(s + AT.puddle + 9, l1); arc(s + AT.ramp + 3.6, l1); });
      E(s + 2, () => { row(s + 14, lane(), 7, 4); if (x.i === 1) goat(s + 38, LANE[2]); }); E(s + 100, () => other(s + 166, l1 === LANE[0] ? LANE[2] : LANE[0], -4.5, x.i));
    }
    R.ev.push([14, () => { tell(TX.steer, 3.6); row(16, 0, 5, 2.4); }]); R.ev.sort((a, b) => a[0] - b[0]);
    const ev = $('rway').querySelectorAll('b'); R.pax.forEach((x, i) => { ev[i].style.left = (x.s + AT.drop) / (R.pax[2].s + AT.drop + 14) * 100 + '%'; ev[i].className = ''; }); $('rsm').textContent = $('rdt').textContent = bn(0); tapB.hidden = say.hidden = word.hidden = cards.hidden = fact.hidden = act.hidden = true; note.className = '';
    k.rick.root.visible = true; W.o.scene.add(k.root); flushDates(); W.refreshNear(0, P(0, 0).z);
  };

  /* ---------- dates ---------- */
  const ND = 64, o3 = new THREE.Object3D(); const row = (u, o, n, gap, y) => { for (let i = 0; i < n; i++) R.dates.push({ u: u + i * gap, o, y: 1 + (y ? y(i / (n - 1)) : 0), on: 1 }); if (R.dates.length > ND) R.dates.splice(0, R.dates.length - ND); };
  const arc = (u, o) => row(u, o, 6, 3, f => 1 + Math.sin(f * Math.PI) * 1.5), wiggle = (u, n) => { const a = Math.random() < .5 ? 1 : -1; for (let i = 0; i < n; i++) R.dates.push({ u: u + i * 4, o: Math.sin(i / n * 6.283) * 4 * a, y: 1, on: 1 }); if (R.dates.length > ND) R.dates.splice(0, R.dates.length - ND); };
  const flushDates = () => { for (let i = 0; i < ND; i++) { const d = R.dates[i]; if (d && d.on) { const p = P(d.u, d.o); o3.position.set(p.x, d.y + Math.sin(R.t * 3 + i) * .1, p.z); } else o3.position.set(0, -500, 0); o3.rotation.set(0, R.t * 2 + i, 0); o3.scale.setScalar(.82); o3.updateMatrix(); kit.dates.setMatrixAt(i, o3.matrix); } kit.dates.instanceMatrix.needsUpdate = true; };

  /* ---------- road things ---------- */
  const free = l => l.find(m => !m.visible) || l[0];
  const ramp = (u, o) => { const m = free(kit.ramps); m.visible = true; put(m, u, o, .07); R.ramps.push({ u, o, m }); }, puddle = (u, o) => { const m = free(kit.pud); m.visible = true; put(m, u, o); R.puds.push({ u, o, m }); };
  const other = (u, o, v, i) => { const m = kit.carts[i % 3]; m.visible = true; R.others.push({ u, o, v, m, k: 'cart' }); }, goat = (u, o) => { kit.goat.visible = true; R.others.push({ u, o, v: 0, m: kit.goat, k: 'goat' }); };

  /* ---------- passengers getting in and off ---------- */
  const seatAt = (x, t) => { const b = x.body, k = kit.rick; if (t >= 1) { if (b.root.parent !== k.seat) { k.seat.add(b.root); b.root.position.set(0, 0, 0); b.root.rotation.set(0, 0, 0); b.seat(true); } } };
  const hop = (x, inn) => { x.hop = { t: 0, inn, from: inn ? x.body.root.position.clone() : null, h: x.body.root.rotation.y }; if (!inn) { const w = new THREE.Vector3(); x.body.root.getWorldPosition(w); kit.root.add(x.body.root); x.body.seat(false); x.body.root.position.copy(w); x.hop.from = w.clone(); } A.tap(); };
  const wait = x => { put(x.body.root, x.s + 2.6, 7.4, 0, Math.PI / 2 + .4); x.body.root.visible = true; }, go = () => { R.view = 0; R.stop = null; };
  const board = x => { R.cur = x.i; x.body.wave = 0; speak(x.p, x.p.hi, 4.5); hop(x, 1); if (x.p.gag === 'mango' || x.p.gag === 'fish') after(1, () => x.body.hop(3)); after(1.5, () => shoot('hi')); after(NS.still ? 1.4 : 1.7, go); };
  const pickup = x => { tell(TX.pickup, 2.4); x.body.wave = 9; R.stop = { u: x.s, auto: 4.1, f: () => { R.view = 1; board(x); } }; };
  const drop = x => {
    const nx = R.pax[x.i + 1]; if (nx) nx.body.wave = 12; R.stop = { u: x.s + AT.drop, auto: 4.1, f: () => {
      R.view = 1; x.f = 1 + (x.right > 0 ? 1 : 0) + (x.bumps < 2 && !x.left ? 1 : 0); hop(x, 0); if (!x.bumps) add('calm'); add('pax'); speak(x.p, x.p.bye, 4.6); R.done.push(x); $('rway').querySelectorAll('b')[x.i].className = 'ok';
      after(.9, () => { x.body.wave = 5; smile(15, 'পৌঁছে গেছে!'); A.good(); chance('hamd', 'পৌঁছে দিলাম!'); const p = x.body.root.position; kit.bits.burst(p.x, 1.6, p.z, 16, ['#FF6F91', '#FFD84D', '#FFF6E0'], { up: 4 }); });
      after(2.1, () => nx ? board(nx) : (go(), finish()));
    } };
  };

  /* what each passenger gets up to */
  const gag = x => { const p = kit.rick.root.position, g = x.p.gag, B = kit.bits; x.body.hop(4); if (g === 'sneeze') { pop('হ্যাঁচ্চো!', 'huge'); A.bump(); R.kick = 1; R.shake = NS.still ? 0 : .35; B.burst(p.x, 2.2, p.z, 22, ['#FFFFFF', '#BFE6F5', '#FFF6E0'], { s: 5, up: 3, g: 4 }); } else if (g === 'mango') { mango(p); pop('ধপাস!', 'huge'); A.bump(); } else if (g === 'steam') { pop('ফোঁস ফোঁস!', 'huge'); A.water(); B.burst(p.x, 2.7, p.z, 20, ['#FFFFFF', '#F2EFEA'], { s: .8, up: 5, g: -1, t: 1.6, d: .2 }); } else if (g === 'petals') { A.star(); B.burst(p.x, 2.4, p.z, 26, ['#FF6F91', '#E8443F', '#FFC2D4'], { up: 5, g: 4, t: 2.2 }); } else if (g === 'fish') { pop('ঝপাস!', 'huge'); A.water(); B.burst(p.x, 2.2, p.z, 18, ['#7FD0E6', '#DCF4FB'], { up: 5 }); } else if (g === 'sleep') { pop('ঘরররর...', 'huge'); R.kick = .5; } else B.burst(p.x, 2.2, p.z, 14, ['#FFF6E0', '#FFD84D'], { up: 5 }); };
  const mango = p => kit.bits.burst(p.x, 2.4, p.z, 9, ['#F5A623', '#F2C84B', '#E98B2A'], { up: 6, d: .27, s: 1.6, t: 1.6 });

  /* ---------- words that push the rickshaw: nobody asks anything, a button lights up when its moment comes ---------- */
  const tapB = document.createElement('button'); tapB.id = 'rtap'; tapB.hidden = true; tapB.innerHTML = '<small></small><b></b>'; $('rlow').append(tapB); let tapK = '', tapT = 0;
  const chance = (k, t) => { if (!R.on || R.over) return; tapK = k; tapT = 4.2; tapB.firstChild.textContent = t; tapB.lastChild.textContent = D.word(k).s; tapB.hidden = false; A.fx('message', .4) || A.tap(); };
  const show = (w, t, s) => { word.querySelector('.rl').textContent = t; word.querySelector('.ra').textContent = w.ar; word.querySelector('.rt').textContent = w.tr; word.querySelector('.rb').textContent = w.bn; word.querySelector('.rs').textContent = w.src || ''; word.hidden = false; wordT = s; };
  const told = e => { if (e && e.preventDefault) e.preventDefault(); if (tapB.hidden || !R.on) return; const k = tapK, w = D.word(k), x = R.pax[Math.max(0, R.cur)], p = kit.rick.root.position; tapB.hidden = true; add('gate'); if (x) x.right++; rs.words[k] = known(k) + 1; if (F && NS.PHRASES[k]) { const c = F.state.cards; c[k] = (c[k] || 0) + 1; } if (!R.learned.some(l => l.k === k)) R.learned.push(w); if (!A.play(w.rec)) A.good(); show(w, 'ঠিক সময়ে!', 3); smile(10, 'সাঁই!'); if (!R.stop) R.boost = 2.4; kit.bits.burst(p.x, 2.2, p.z, 24, ['#FFD84D', '#FF6F91', '#FFFFFF', '#2FB36A'], { up: 6, g: 6, t: 1.4 }); };
  tapB.addEventListener('pointerdown', told); R.told = told; R.chance = chance;
  /* the end of every stretch: a big jump and a winding line of dates */
  const tail = x => { const s = x.s, o = LANE[(x.i + rs.n) % 3]; ramp(s + AT.gate2 + 10, o); arc(s + AT.gate2 + 14, o); wiggle(s + AT.gate2 + 36, 7); };

  /* ---------- good deeds ---------- */
  const deed = (kind, u, x) => {
    const d = R.deed = { kind, u, x, st: 0, o: 0 }; if (kind === 'duck') { d.w = -7.4; kit.ducks.forEach(m => m.visible = true); tell(TX.duck, 4.5, 'q'); A.fx('goat', 0); return; }
    d.o = kind === 'stone' ? LANE[x.i] : kind === 'water' ? 4 : 0; kit.ring.visible = true; put(kit.ring, u - 3.4, d.o, .16); if (kind === 'stone') { kit.rock.visible = true; put(kit.rock, u, d.o, .07); } if (kind === 'water') { kit.cat.visible = true; put(kit.cat, u - 2.6, 7, .05, Math.PI / 2); } tell(TX[kind], 4.5, 'q');
  };
  const good = d => { d.st = 9; R.hold = 1; kit.ring.visible = false; add(d.kind); const p = kit.rick.root.position, B = kit.bits, end = s => after(s, () => { R.hold = 0; R.look = null; R.deed = null; });
    if (d.kind === 'stone') { d.fly = 0; A.good(); after(.8, () => { smile(15); tell(TX.stoneOk, 2.6); learn('stone'); const q = kit.rock.position; B.burst(q.x, .4, q.z, 12, ['#C9A06A', '#E7C898'], { up: 2.5 }); }); end(2.5); }
    else if (d.kind === 'water') { kit.bowl.visible = true; put(kit.bowl, d.u - 2.6, 6.1, .06); A.water(); d.drink = 1; after(1, () => { smile(15); tell(TX.waterOk, 2.6); learn('water'); const q = kit.cat.position; B.burst(q.x, 1.4, q.z, 10, ['#FF6F91'], { up: 3, g: 2 }); }); end(2.8); }
    else { const M = NS.DESH.MOSQ; R.look = [M.x, 6, M.z]; tell(TX.azanOk, 3.4, 'calm'); learn('azan', 6); smile(15); if (A.has('azan')) after(.6, () => NS.azan().catch(() => { })); end(4.2); } };
  const deeds = dt => {
    const d = R.deed; if (!d) return Infinity; const L = d.u - R.u; if (d.fly != null && d.fly < 1) { d.fly = Math.min(1, d.fly + dt * 1.3); const f = d.fly, e = d.o > 1 ? 8.6 : -8.6; put(kit.rock, d.u, d.o + (e - d.o) * f, .07 + Math.sin(f * Math.PI) * 2.2); kit.rock.rotation.x = f * 7; } if (d.drink) kit.cat.position.y = .05 + Math.abs(Math.sin(R.t * 9)) * .06;
    if (d.kind === 'duck') {
      if (d.st < 2) { d.w += dt * 4.8; let on = 0; kit.ducks.forEach((m, i) => { const o = d.w - i * 1.05; if (o < 7.3) on = 1; put(m, d.u + Math.sin(i * 2.2) * .3, cl(o, -7.6, 9), .06 + Math.abs(Math.sin(R.t * 10 + i)) * .07, -Math.PI / 2); m.rotation.z = Math.sin(R.t * 10 + i) * .12; }); if (R.brk && L < 46 && R.v > .4) d.mine = 1; if (L < 8 && !d.shot) { d.shot = 1; shoot('duck'); }
        if (!on) { d.st = 2; if (d.mine) { add('duck'); smile(15); tell(TX.duckOk, 2.6); } else { add('duckA'); smile(5); tell(TX.duckAuto, 2.8); } learn('duck'); A.good(); after(6, () => { kit.ducks.forEach(m => m.visible = false); }); R.deed = null; return Infinity; } return L - 4.6; } return Infinity;
    }
    if (d.st === 9) return 0; const l = d.u - 3.4 - R.u; if (R.brk && l < 40 && l > -1.5) d.aim = 1; if (d.aim && l < 40) { R.auto = d.o; if (l < .8 && R.v < 1.2 || l < 3.2 && R.v < .5) { good(d); return 0; } if (l > -2) return Math.max(.0, l); }
    if (l < -3) { kit.ring.visible = false; tell(TX[d.kind + 'No'], 2.4); R.auto = null; if (d.kind === 'stone' && Math.abs(R.o - d.o) < 1.5) bump(); R.deed = null; } return Infinity;
  };

  /* ---------- salam to people by the road ---------- */
  const folk = dt => { let near = null; for (const f of R.folk) { f.b.update(dt, R.t + f.u); const l = f.u - R.u; if (!f.done && l < 20 && l > -2) { near = f; f.b.wave = Math.max(f.b.wave, .2); } } if (near && !R.gateNow) { if (act.hidden) { act.textContent = TX.salam; act.hidden = false; } act.onclick = () => { near.done = 1; act.hidden = true; if (!A.playing()) A.play('w-salam'); near.b.wave = 4; near.b.hop(3); add('salam'); smile(8, TX.salamOk); if (!rs.told.salam) { rs.told.salam = 1; after(1.4, () => learn('salam')); } }; } else if (!act.hidden) act.hidden = true; };

  /* ---------- bumps, jumps, puddles ---------- */
  const inside = () => R.pax[R.cur] && R.pax[R.cur].body.sitting ? R.pax[R.cur] : null;
  const bump = () => { if (R.t - R.bumpT < 1.4) return; R.bumpT = R.t; R.v *= .35; R.shake = NS.still ? 0 : .3; R.chain = 0; A.bump(); const x = inside(); if (x) { x.bumps++; x.body.hop(4); if (x.p.gag === 'mango') mango(kit.rick.root.position); if (!R.gateNow) speak(x.p, x.p.ow, 3); } };
  const play = dt => {
    const p = kit.rick.root.position, x = inside();
    for (const q of R.ramps) if (!q.d && R.u > q.u - .4 && R.u < q.u + 3.4 && Math.abs(R.o - q.o) < 2.1 && !R.air) { R.y = (R.u - q.u) / 3.4; if (R.u > q.u + 2.9) { q.d = 1; R.air = 1; R.vy = 7.6; R.v = Math.max(R.v, 17); R.y = 1; A.fx('ui-open', .5); if (x) { x.body.hop(6); if (x.p.gag === 'mango') mango(p); } after(.34, () => shoot('jump')); } }
    if (R.air) { R.vy -= 13 * dt; R.y += R.vy * dt; if (R.y <= 0) { R.y = 0; R.air = 0; R.shake = NS.still ? 0 : .14; A.bump(); add('jump'); smile(5, 'উড়াল!'); kit.bits.burst(p.x, .3, p.z, 12, ['#E7C898', '#D9B98A'], { up: 2 }); } } else if (!R.ramps.some(q => !q.d && R.u > q.u - .4 && R.u < q.u + 3.4 && Math.abs(R.o - q.o) < 2.1)) R.y = 0;
    for (const q of R.puds) if (!q.d && !R.air && Math.abs(R.u - q.u) < 1.2 && Math.abs(R.o - q.o) < 1.9 && R.v > 2) { q.d = 1; add('puddle'); A.water(); kit.bits.burst(p.x, .3, p.z, 30, ['#7FB4C4', '#B9DCE6', '#8A6A45'], { up: 5, s: 4 }); if (x && x.p.white) { if (!R.gateNow) speak(x.p, x.p.ow, 2.6); pop('ঝপাং!'); } else smile(3, 'ঝপাং!'); }
    for (const c of R.others) { if (c.gone) continue; c.u += c.v * dt; const l = c.u - R.u; if (c.k === 'goat') { if (c.hop != null) { c.hop = Math.min(1, c.hop + dt * 1.6); c.o = c.o0 + (8.4 - c.o0) * c.hop; } put(c.m, c.u, c.o, .06 + (c.hop != null && c.hop < 1 ? Math.abs(Math.sin(c.hop * 9)) * .7 : 0), c.hop != null ? -Math.PI / 2 : Math.PI / 2); if (!c.t && l < 28 && l > 0) { c.t = 1; tell(TX.goat, 3, 'q'); $('rhn').classList.add('hint'); } if (c.hop == null && l < 7) goatGo(c, 0); } else { if (l > 0 && l < 11 && R.v < 2.5 && Math.abs(R.o - c.o) < 2.4) c.o += (c.o >= R.o ? 1 : -1) * 3.4 * dt; put(c.m, c.u, c.o, .08, Math.PI); if (c.v < 0 && Math.abs(l) < 1.4 && !c.ok && Math.abs(R.o - c.o) > 1.7) { c.ok = 1; if (Math.abs(R.o - c.o) < 5) smile(3, 'সাবধান চালক!'); } }
      if (Math.abs(l) < 2.1 && Math.abs(R.o - c.o) < 1.6 && !R.air) { R.want = null; R.o = cl(R.o + (R.o > c.o ? 1 : -1) * 14 * dt, -5.6, 5.6); bump(); } if (l < -24) { c.gone = 1; c.m.visible = false; } }
    for (const l of [R.ramps, R.puds]) while (l.length && l[0].u < R.u - 16) l.shift().m.visible = false;
    let got = 0; for (const d of R.dates) if (d.on && Math.abs(d.u - R.u) < 1.3 && Math.abs(d.o - R.o) < 1.35 && Math.abs(d.y - 1 - R.y) < 1.5) { d.on = 0; got = 1; R.chain = R.t - R.chT < 1.8 ? R.chain + 1 : 1; R.chT = R.t; add('date'); A.pick(R.chain); if (R.chain === 9) { R.chain = 0; R.boost = 3; pop(TX.boost, 'huge'); A.star(); } } if (got) $('rdt').textContent = bn(R.c.date);
  };
  const goatGo = (c, by) => { if (c.hop != null) return; c.hop = 0; c.o0 = c.o; A.fx('goat', .8) || A.tap(); pop('ম্যাঁ...', 'huge'); $('rhn').classList.remove('hint'); if (by) smile(4); };
  const horn = () => { A.init(); A.horn(); const c = R.others.find(c => c.k === 'goat' && !c.gone && c.u - R.u < 32 && c.u > R.u); if (c) goatGo(c, 1); };

  /* ---------- one frame ---------- */
  const step = dt => {
    if (!R.on) return; R.t += dt; for (let i = timers.length; i--;) if (R.t >= timers[i][0]) { const f = timers.splice(i, 1)[0][1]; f(); if (!R.on) return; }
    while (R.ev.length && R.ev[0][0] <= R.u) R.ev.shift()[1]();
    const k = G.keys, I = R.inp, st = cl((I.r || k.ArrowRight || k.d ? 1 : 0) - (I.l || k.ArrowLeft || k.a ? 1 : 0), -1, 1); R.brk = I.b || k.ArrowDown || k.s || k[' '] ? 1 : 0; if (st) { R.want = null; R.moved = 1; }
    /* speed: easy by default, slower while there is something to read, quicker after a chain of dates */
    let top = 18, g = null, lim = deeds(dt); if (R.boost > 0) { R.boost -= dt; top += 9; } if (k.ArrowUp || k.w) top += 3; if (R.stop) { const l = R.stop.u - R.u; lim = Math.min(lim, l); if (l < 34) R.auto = R.stop.auto; if (l < .5 && R.v < .7) { R.v = 0; if (R.stop.f) { const f = R.stop.f; R.stop.f = null; f(); } } } else if (!R.deed || !R.deed.aim) R.auto = null;
    if (R.hold || R.over > 1) top = 0; if (lim < 60) top = Math.min(top, Math.sqrt(Math.max(0, lim) * 15)); if (R.brk && !(R.deed && R.deed.aim)) top = 0; if (R.stop && R.stop.f === null) top = 0; R.v += cl(top - R.v, -(R.brk ? 30 : 26) * dt, 12 * dt); if (R.v < .02) R.v = 0; if (R.kick > 0) { R.kick -= dt * 2; if (R.v > 1) R.u += R.kick * 3 * dt; }
    /* sideways */ let vo = st * 10.5; if (R.auto != null) vo = cl((R.auto - R.o) * 4, -9, 9); else if (R.want != null) vo = cl((R.want - R.o) * 7, -9, 9); vo *= Math.min(1, R.v / 3.2); R.vo += (vo - R.vo) * Math.min(1, dt * 10); R.o = cl(R.o + R.vo * dt, -5.6, 5.6); R.u += R.v * dt; if (!tapB.hidden && (tapT -= dt) < 0) tapB.hidden = true;
    play(dt); folk(dt); R.steerV = R.vo / 10.5;
    const p = P(R.u, R.o), k2 = kit.rick, yaw = Math.atan2(R.vo, Math.max(R.v, 9)) * .8; k2.root.position.set(p.x, .07 + R.y, p.z); k2.root.rotation.y = p.h - yaw; k2.tilt.rotation.z = R.steerV * .07; k2.tilt.rotation.x = R.air ? -R.vy * .045 : 0; k2.sh.position.y = .1 - R.y; k2.move(dt, R.v, R.steerV); if (R.stop && !R.stop.f) k2.wave(R.t);
    for (const x of R.pax) { x.body.update(dt, R.t); if (x.hop) { const h = x.hop; h.t = Math.min(1, h.t + dt / .8); const b = x.body.root, a = h.from, q = P(R.u - 1.6, 7.4), T = h.inn ? new THREE.Vector3(p.x - p.tx * .55, .93, p.z - p.tz * .55) : new THREE.Vector3(q.x, 0, q.z); b.position.lerpVectors(a, T, h.t); b.position.y += Math.sin(h.t * Math.PI) * 1.1; b.rotation.y = h.inn ? p.h : p.h + Math.PI / 2 * h.t + .4; if (h.t >= 1) { x.hop = null; if (h.inn) seatAt(x, 1); else b.position.y = 0; } } }
    kit.gate.past = R.u - (R.gu || 0); kit.gate.update(dt, R.t); kit.bits.update(dt); if (kit.ring.visible) kit.ring.scale.setScalar(NS.still ? 1 : 1 + Math.sin(R.t * 5) * .08); if (cards.hidden === false) { const i = R.o < -2.1 ? 0 : R.o > 2.1 ? 2 : 1; if (i !== R.lane) R.lane = i; [...cards.children].forEach((b, j) => b.classList.toggle('on', j === i)); }
    flushDates(); car.x = p.x; car.z = p.z; car.h = p.h; car.v = R.v; car.y = 0; R.rf = (R.rf || 0) - dt; if (R.rf < 0) { R.rf = .5; W.refreshNear(p.x, p.z); }
    if ((sayT -= dt) < 0 && !say.hidden) say.hidden = true; if ((noteT -= dt) < 0 && note.className) note.className = ''; if ((factT -= dt) < 0 && !fact.hidden) fact.hidden = true; if ((wordT -= dt) < 0 && !word.hidden) word.hidden = true; $('rway').style.setProperty('--p', cl(R.u / (R.pax[2].s + AT.drop + 14), 0, 1)); $('rbk').classList.toggle('hint', !!(R.deed && R.deed.st < 2 && !R.brk));
  };

  /* ---------- the camera, and photos for the newspaper ---------- */
  const cam = G.cam, cp = new THREE.Vector3(), lk = new THREE.Vector3(), tp = new THREE.Vector3(), tl = new THREE.Vector3(); let ci = 0;
  const aim = (a, d, up, ahead, ly, P0, L0) => { const p = P(R.u, R.o), fx = p.tx, fz = p.tz, c = Math.cos(a), s = Math.sin(a); P0.set(p.x - fx * c * d - fz * s * d, up + R.y * .4, p.z - fz * c * d + fx * s * d); L0.set(p.x + fx * ahead, ly + R.y * .5, p.z + fz * ahead); };
  const film = dt => {
    const pt = innerHeight > innerWidth, low = innerHeight < 480, z = G.zoom || 1; R.viewT += (R.view - R.viewT) * (1 - Math.exp(-dt * (NS.still ? 30 : 3.2))); const v = R.viewT; aim(-2.35 * v, (pt ? 9.6 : 8.4) * (1 - v) * z + (pt ? 6.6 : 5.6) * v, (pt ? 5.1 : 4) * (1 - v) * z + 2.3 * v, 7 * (1 - v), (pt ? 2.6 : low ? 2.7 : 2.1) * (1 - v) + (pt ? 2 : 1.7) * v, tp, tl); if (R.look) { tl.lerp(cp.set(R.look[0], R.look[1], R.look[2]), .55); }
    const e = ci ? 1 - Math.exp(-dt * 7) : 1; if (!ci) { R.cam = tp.clone(); lk.copy(tl); ci = 1; } R.cam.lerp(tp, e); lk.lerp(tl, ci ? 1 - Math.exp(-dt * 9) : 1); cam.position.copy(R.cam); if (R.shake > 0) { R.shake -= dt; cam.position.y += Math.sin(R.t * 60) * R.shake * .4; } cam.lookAt(lk);
    { const f = (pt ? 74 : 58) + (NS.still ? 0 : cl((R.v - 9) * 1.1, 0, 20)) * (1 - v); R.fv = R.fv ? R.fv + (f - R.fv) * Math.min(1, dt * 4) : f; cam.fov = R.fv; cam.updateProjectionMatrix(); }
    if (R.snap) { const s = R.snap; R.snap = null; photo(s); }
  };
  const shoot = k => { const x = inside(); if (!x || R.shots[k + x.i]) return; R.snap = { k, id: k + x.i, p: x.p }; };
  const photo = s => { const pt = innerHeight > innerWidth, sc = W.o.scene, b = [cam.position.clone(), cam.quaternion.clone()], a = s.k === 'hi' ? -2.3 : s.k === 'duck' ? -.55 : -2.6; try { aim(a, s.k === 'duck' ? (pt ? 11 : 8) : pt ? 8.6 : 5.4, s.k === 'jump' ? 1.3 : 2.1, s.k === 'duck' ? 3 : .2, 1.35 + (s.k === 'jump' ? .4 : 0), cam.position, tl); cam.lookAt(tl); kit.dates.visible = false; G.rd.render(sc, cam); const c = document.createElement('canvas'), v = G.rd.domElement, w = Math.min(v.width, v.height * 1.6), h = w / 1.6; c.width = 800; c.height = 500; c.getContext('2d').drawImage(v, (v.width - w) / 2, (v.height - h) / 2, w, h, 0, 0, 800, 500); R.shots[s.id] = { c, p: s.p, k: s.k }; } catch (e) { } kit.dates.visible = true; cam.position.copy(b[0]); cam.quaternion.copy(b[1]); };
  const rainM = NS.CITY && NS.CITY.drops, bp = new THREE.Vector3(), frame = NS.frame; NS.frame = dt => { frame(dt); if (!R.on) return; if (W.cars.length) { R.cars = W.cars; W.cars.forEach(c => c.m.visible = false); W.cars = []; } if (!$('hud').hidden) $('hud').hidden = true; bp.copy(cam.position); film(G.paused ? 0 : dt); /* the rain falls around this camera, not the old one */ if (rainM) rainM.position.copy(cam.position).sub(bp); };

  /* ---------- start, finish, leave ---------- */
  let busy = 0; NS.ride = async () => {
    if (busy) return; busy = 1; try { A.init(); NS.prep(); const near = W.id === 'desh'; if (near) await G.fade(() => { }); else await G.world('desh'); begin(); } catch (e) { if (e !== 'stop' && e !== 'next') { console.error(e); NS.goHome(); } } finally { busy = 0; }
  };
  const begin = () => {
    R.inp = {}; R.learned = []; R.dir = rs.n % 2 ? -1 : 1; make(); R.on = 1; ci = 0; R.viewT = 0; G.mode = 'ride'; G.setMode('ride'); $('hud').hidden = true; $('title').hidden = true; box.hidden = false; document.body.classList.add('riding'); G.car.visible = G.person.root.visible = G.abbu.root.visible = false; G.target = null; G.cycle = 0; G.tod = G.todT = TOD[rs.n % TOD.length]; NS.applyTOD(G.tod, W.o); if (R.rain) G.tod = G.todT = 1.5;
    R.off = []; W.dates.forEach((d, i) => { if (d.on) { R.off.push(i); W.setDate(i, false); } }); A.engine(null, 0); G.each = step; step(.001);
  };
  /* what was earned is always kept, also when a child leaves half way */
  const keep = () => { if (R.saved) return R.saved; const L = F ? F.level().l : 0, date = R.c.date || 0; rs.sm += R.sm; const nur = Math.round(R.sm / 6) + (R.over ? 10 : 0), out = { sm: R.sm, date, nur, c: R.c, pax: R.done.slice(), words: R.learned, best: R.sm > rs.best, shots: R.shots, dir: R.dir, n: rs.n }; rs.best = Math.max(rs.best, R.sm); R.done.forEach(x => rs.pax[x.p.id] = (rs.pax[x.p.id] || 0) + 1); sv.dates += date; if (R.over) { rs.n++; rs.last = R.pax.map(x => x.p.id); } if (NS.NEWS) out.tasks = NS.NEWS.count(R.c); if (F && nur) F.earn(nur); out.up = F && F.level().l > L ? F.level().l : 0; G.save(); return R.saved = out; };
  const finish = () => { R.over = 1; tell(TX.end, 3); A.fx('mission-done', .9) || A.star(); after(1.5, () => { const o = keep(); R.over = 2; box.classList.add('end'); NS.NEWS.show(o); }); };
  const stop = () => {
    if (!R.on) return; keep(); R.on = 0; R.saved = null; timers = []; box.hidden = true; box.classList.remove('end'); document.body.classList.remove('riding'); G.each = null; NS.CITY && NS.CITY.shower(0); if (rainM) rainM.position.set(0, 0, 0); if (kit && kit.root.parent) kit.root.parent.remove(kit.root); R.pax.forEach(x => { x.body.root.parent && x.body.root.parent.remove(x.body.root); x.body.root.traverse(m => m.isMesh && m.material !== NS.M.shadow && m.geometry.dispose()); });
    if (W.id === 'desh') { if (R.cars) W.cars = R.cars; R.off.forEach(i => W.setDate(i, true)); } R.cars = null; G.car.visible = true; act.hidden = true; $('hud').hidden = G.mode === 'title'; if (G.mode === 'ride') G.mode = 'drive';
  };
  const oc = G.cancel; G.cancel = () => { stop(); oc(); };
  /* back to the first screen, from anywhere */
  NS.goHome = async () => { NS.prep(); try { await G.world('safar'); } catch (e) { return; } W.back = 0; const s = NS.SCENE; G.place(s.x, s.z, s.h); G.person.root.visible = G.abbu.root.visible = false; G.goal(''); G.tod = G.todT = 2.72; G.td = W.dates.map((d, i) => d.on && Math.hypot(d.p[0] - s.x, d.p[2] - s.z) < 60 ? i : -1).filter(i => i >= 0); G.td.forEach(i => W.setDate(i, false)); G.setMode('title'); $('title').hidden = false; NS.menu(); };
  const pause = () => { if (!R.on || !$('modal').hidden || R.over) return; A.tap(); const s = NS.sheet(`<h2>একটু থামলাম</h2>${NS.NEWS ? NS.NEWS.list() : ''}<div class="list"><div><span>শব্দ<small>কথা, দোয়া আর হর্ন</small></span><button class="tog ${sv.sound ? 'on' : ''}" id="ps" aria-label="শব্দ"></button></div></div><p class="src">বাড়ি ফিরলেও এ পর্যন্ত যা পেয়েছ, সব জমা থাকবে।</p><div class="btns"><button class="g" id="dk">চালিয়ে যাও</button><button class="alt" id="pq">বাড়ি ফিরি</button></div>`); s.querySelector('#dk').onclick = () => { A.tap(); G.modal(null); }; s.querySelector('#pq').onclick = () => { A.tap(); G.modal(null); NS.goHome(); }; s.querySelector('#ps').onclick = e => { sv.sound = !sv.sound; A.set(sv.sound); e.target.classList.toggle('on', sv.sound); G.save(); }; };

  /* ---------- hands: buttons, a finger drawn sideways, keys ---------- */
  R.inp = {}; const hold = (id, k) => { const b = $(id), up = () => { R.inp[k] = 0; b.classList.remove('on'); }; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } R.inp[k] = 1; b.classList.add('on'); A.init(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, up); }; hold('rlt', 'l'); hold('rrt', 'r'); hold('rbk', 'b'); $('rhn').onclick = horn; $('rps').onclick = pause;
  const pad = $('rpad'); let drag = null; pad.addEventListener('pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, o: R.o }; try { pad.setPointerCapture(e.pointerId); } catch (x) { } A.init(); }); pad.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId || !R.on) return; const d = e.clientX - drag.x; if (Math.abs(d) < 5 && R.want == null) return; R.want = cl(drag.o + d * 15 / Math.min(innerWidth, 620), -5.6, 5.6); R.moved = 1; }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, () => { drag = null; R.want = null; });
  addEventListener('blur', () => { R.inp = {}; });
  addEventListener('keydown', e => { if (!R.on || !$('modal').hidden || e.ctrlKey || e.metaKey || e.altKey) return; const k = G.kn(e); if ((k === 'e' || k === 'Enter') && !tapB.hidden) { e.stopImmediatePropagation(); if (!e.repeat) told(e); return; } if (k === 'Escape' || k === 'p' || k === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) pause(); } else if (k === 'h') { e.stopImmediatePropagation(); if (!e.repeat) horn(); } else if ((k === 'Enter' || k === 'e') && !e.repeat && !act.hidden) { e.preventDefault(); e.stopImmediatePropagation(); act.click(); } else if (/^[1-3]$/.test(k) && R.gateNow) { e.stopImmediatePropagation(); cards.children[k - 1].click(); } else if (/^[mnkrv1-9]$/.test(k)) e.stopImmediatePropagation(); }, true);
  Object.assign(R, { step, stop, pause, open, P });
})();
