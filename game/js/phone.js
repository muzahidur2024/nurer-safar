/* The phone: apps, the full map, calls and the radio page */
(function () {
  const $ = id => document.getElementById(id), G = NS.G, A = NS.A, W = NS.W, bn = NS.bn; if (!G) return; const sv = G.sv, ap = NS.apps, L = NS.LINES;
  sv.calls = sv.calls || []; sv.rung = sv.rung || {};
  const I = {
    isle: '<path d="M3 15q9-4 18 0q-2 5-9 6q-7-1-9-6zM12 13V6M12 6q-4-3-7 0M12 6q4-3 7 0M12 6q-1-3-4-3.500M12 6q1-3 4-3.500"/>',
    map: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14"/>', star: '<path d="M12 3l2.700 5.800 6.300.7-4.700 4.300 1.300 6.200L12 16.900 6.400 20l1.300-6.200L3 9.500l6.300-.7z"/>', road: '<path d="M8 3L4 21M16 3l4 18M12 4v3M12 11v3M12 18v3"/>', lib: '<path d="M5 4h4v16H5zM9 4h4v16H9zM14.500 5l3.800-1 3.200 15-3.800 1z"/>',
    dua: '<path d="M12 6c-2-1.800-5-2-8-1.500V18c3-.5 6-.3 8 1.500 2-1.800 5-2 8-1.500V4.500C17 4 14 4.200 12 6zM12 6v13.500"/>', pass: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3.500"/><path d="M9 17h6"/>', car: '<path d="M3 16v-4l2-1 2-5h9l3 5 2 1v4zM7 11h11"/><circle cx="7.500" cy="16.500" r="1.800"/><circle cx="16.500" cy="16.500" r="1.800"/>', call: '<path d="M6 3l3 1 1 4-2 2c1 2.500 3 4.500 5.500 5.500l2-2 4 1 1 3c-.5 2-2 3-4 3C9.500 20 4 14 3.500 7c0-2 .8-3.500 2.500-4z"/>',
    good: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C9 7 7 5.500 8 4s3.500 0 4 3c.5-3 3-4.500 4-3s-1 3-4 3z"/>', radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="8.500" cy="14" r="2.800"/><path d="M14 12h4M14 16h4M6 8l11-5"/>', set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>'
  };
  const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
  const free = () => W.id === 'ilm' ? NS.ilmFree() : NS.free();
  const APPS = [['map', 'ম্যাপ', () => map()], ['star', 'মিশন', ap.chapters], ['road', 'জ্ঞানের পথ', () => NS.ilmMenu()], ['isle', 'নূর দ্বীপ', () => NS.FUN.open()], ['call', 'কল', () => calls()], ['radio', 'রেডিও', () => radio()], ['dua', 'দোয়ার বই', ap.book], ['lib', 'লাইব্রেরি', () => NS.library()], ['pass', 'পাসপোর্ট', ap.passport], ['car', 'গ্যারেজ', () => NS.garage()], ['good', 'ভালো কাজ', () => NS.daily()], ['set', 'সেটিংস', ap.settings]];
  const missed = () => sv.calls.filter(c => c[1]).length, badge = () => { $('bd').hidden = !missed(); };
  function home() {
    G.ph = 1; const d = new Date(), s = G.modal(`<div class="pbar"><b>${bn(d.getHours() % 12 || 12)}:${bn(String(d.getMinutes()).padStart(2, '0'))}</b><span>নূর</span></div><div class="apps">${APPS.map((a, i) => `<button data-a="${i}" class="a-${a[0]}"><i>${svg(a[0])}${a[0] === 'call' && missed() ? `<u>${bn(missed())}</u>` : ''}</i><span>${a[1]}</span></button>`).join('')}</div><div class="dock"><button id="pb">খেলায় ফেরো</button><button id="pf">ঘুরে দেখি</button><button id="ph">আটকে গেছি</button></div>`);
    $('hb').hidden = true; s.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { A.fx('phone-tap', .7) || A.tap(); APPS[b.dataset.a][2](); }); $('pb').onclick = () => { A.tap(); G.modal(null); }; $('pf').onclick = () => { G.modal(null); free(); }; $('ph').onclick = ap.help;
  }
  NS.phone = home; $('bmenu').onclick = () => { A.init(); A.fx('ui-open', .6) || A.tap(); home(); }; $('hb').onclick = () => { A.tap(); A.hush(); home(); };
  NS.openMap = () => { G.ph = 1; map(); };

  /* ---------- full map: tap a place to drive there ---------- */
  function map() {
    const ilm = W.id === 'ilm', P = ilm ? NS.PLACES2 : W.id === 'safar' ? NS.PLACES : [], c = G.carS; let a = 1e9, b = -1e9, y = 1e9, z = -1e9; const add = (u, v) => { a = Math.min(a, u); b = Math.max(b, u); y = Math.min(y, v); z = Math.max(z, v); };
    for (const k in W.roads) for (const p of W.roads[k]) add(p.x, p.z); for (const p of P) add(p.x, p.z); a -= 130; b += 130; y -= 90; z += 190; const w = 320, k = w / (b - a), h = Math.max(180, Math.round((z - y) * k));
    const s = NS.sheet(`<h2>ম্যাপ</h2><p class="sub">${P.length ? 'যেখানে যেতে চাও, সেখানে চাপ দাও' : 'তুমি এখন সবুজ বাংলায়'}</p><div class="mapw"><div class="fmap" style="aspect-ratio:${w}/${h}"><canvas id="fm" width="${w * 2}" height="${h * 2}"></canvas>${P.map((p, i) => `<button data-p="${i}" class="${(p.x - a) * k > w * .62 || p.id === 'makkah' ? 'l' : ''} p-${p.id}" style="left:${((p.x - a) * k / w * 100).toFixed(1)}%;top:${((p.z - y) * k / h * 100).toFixed(1)}%"><i class="${sv.stamps[p.id] ? 'on' : ''}"></i><span>${p.n}</span></button>`).join('')}</div>${P.length ? `<div class="list pl">${P.map((p, i) => `<button data-p="${i}"><span class="n">${sv.stamps[p.id] ? '✓' : bn(i + 1)}</span><span>${p.n}</span></button>`).join('')}</div>` : ''}</div>`);
    const g = $('fm').getContext('2d'), X = u => (u - a) * k * 2, Z = v => (v - y) * k * 2; g.fillStyle = W.id === 'desh' ? '#1D2F3A' : '#2A1D45'; g.fillRect(0, 0, w * 2, h * 2); if (W.seaX) { g.fillStyle = '#17507A'; g.fillRect(0, Z(1950), X(-668), h * 2); }
    g.lineCap = g.lineJoin = 'round'; for (const [q, col] of [[9, '#120B26'], [5, '#A79BC4']]) for (const n in W.roads) { g.strokeStyle = col; g.lineWidth = q; g.beginPath(); W.roads[n].forEach((p, i) => i ? g.lineTo(X(p.x), Z(p.z)) : g.moveTo(X(p.x), Z(p.z))); g.stroke(); }
    const R = G.target && G.mode === 'drive' ? G.routeLine() : []; if (R.length > 1) { g.strokeStyle = '#23D5C5'; g.lineWidth = 6; g.beginPath(); R.forEach((p, i) => i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1]))); g.stroke(); }
    const m = G.mode === 'walk' ? G.me : c; if (G.mode !== 'haram') { g.fillStyle = '#FF5FA2'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(X(m.x), Z(m.z), 9, 0, 7); g.fill(); g.stroke(); }
    s.querySelectorAll('[data-p]').forEach(q => q.onclick = () => { const p = P[q.dataset.p], go = () => { G.modal(null); ilm ? NS.ilmFree(p.id.slice(2)) : NS.free(p); }; A.tap(); if (!NS.playing && !NS.side) return go(); const s2 = NS.sheet(`<h2>${p.n}</h2><p class="mn">সেখানে গেলে এখনকার মিশন থেমে যাবে। পরে আবার শুরু করতে পারবে।</p><div class="btns"><button class="g" id="dk">চলো যাই</button><button class="alt" id="nb">মিশনেই থাকি</button></div>`); $('dk').onclick = go; $('nb').onclick = () => G.modal(null); });
  }

  /* ---------- radio page ---------- */
  function radio() {
    const now = NS.stationNow(), D = { quran: 'আসল কারীর কণ্ঠে তিলাওয়াত', dua: 'সফরের দোয়া', story: 'যাঁদের গল্প তুমি জেনেছ', road: 'পথের খবর আর জায়গার কথা', off: 'চুপচাপ গাড়ি চালাই' };
    const s = NS.sheet(`<h2>নূর এফএম</h2><p class="sub">এখানে কোনো বাজনা নেই</p><div class="list">${Object.keys(NS.STATIONS).map(k => `<button data-k="${k}" class="${k === now ? 'on' : ''}"><span>${NS.STATIONS[k]}<small>${D[k]}</small></span>${k === now ? '<i class="tk">✓</i>' : ''}</button>`).join('')}</div><h3>তিলাওয়াত যোগ করো</h3><p class="mn vs">বড়রা অনুমতি আছে এমন কারীর রেকর্ডিং যোগ করতে পারেন।</p><div class="chip2">${NS.SURAH.map(q => `<button data-q="${q[0]}" class="${A.has('q-' + q[0]) ? 'on' : ''}">${q[1]}${A.has('q-' + q[0]) ? ' ✓' : ''}</button>`).join('')}</div><input type="file" id="qf" accept="audio/*" hidden>`);
    s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { NS.station(b.dataset.k); radio(); }); let id = null; s.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { id = b.dataset.q; $('qf').click(); }); $('qf').onchange = e => { const f = e.target.files[0]; if (f && id) { A.add('q-' + id, f); radio(); } };
  }

  /* ---------- calls: at most one after a mission, never during a lesson ---------- */
  const N = { ammu: 'আম্মু', nanu: 'নানু', bilal: 'বিলাল' }, CALL = { 'x-ph-01': ['ammu'], 'x-ph-02': ['ammu'], 'x-ph-03': ['ammu'], 'x-ph-04': ['ammu', 'deeds'], 'x-ph-05': ['nanu'], 'x-ph-06': ['nanu'], 'x-ph-07': ['bilal', 'play'], 'x-ph-08': ['bilal'] };
  const AFTER = { c0: 'x-ph-01', c1: 'x-ph-06', c2: 'x-ph-02', c3: 'x-ph-05', c4: 'x-ph-03', c5: 'x-ph-03', deeds: 'x-ph-03', play: 'x-ph-08', ramadan: 'x-ph-04', eid: 'x-ph-07', aam: 'x-ph-08', chagol: 'x-ph-04', nouka: 'x-ph-03', tara: 'x-ph-07', ghuri: 'x-ph-08', luko: 'x-ph-08', mach: 'x-ph-03', saf: 'x-ph-03', horof: 'x-ph-03', ut: 'x-ph-05', jonaki: 'x-ph-05', minar: 'x-ph-03' };
  let due = null, wait = 0, ring = 0, buzz = 0;
  NS.callAfter = k => { const id = AFTER[k]; if (id && sv.rung[id] !== k) { due = [id, k]; wait = 7; } };
  const log = (id, miss) => { sv.calls = [[id, miss ? 1 : 0], ...sv.calls.filter(c => c[0] !== id)].slice(0, 12); G.save(); badge(); };
  const idle = () => G.mode === 'drive' && !G.paused && !G.askDone && $('act').hidden && $('talk').hidden && $('modal').hidden && !$('fade').classList.contains('on') && !A.playing() && !A.waiting() && !W.direct && (!G.target || Math.hypot(G.target.x - G.carS.x, G.target.z - G.carS.z) > 110);
  const talk = async (id, old) => { const [w, m] = CALL[id]; log(id, 0); try { await G.say(w, L[id], id); if (m && !old && NS.SIDE[m]) { const s = NS.sheet(`<h2>${NS.SIDE[m].n}</h2><p class="mn">${N[w]} তোমাকে একটি কাজ দিয়েছে। এখনই যাবে?</p><div class="btns"><button class="g" id="dk">হ্যাঁ, চলো</button><button class="alt" id="nb">পরে যাব</button></div>`); $('dk').onclick = () => { G.modal(null); NS.sideRun(m); }; $('nb').onclick = () => G.modal(null); } } catch (e) { } };
  const stop = miss => { $('call').hidden = true; const d = due; due = null; if (d) { sv.rung[d[0]] = d[1]; miss ? log(d[0], 1) : talk(d[0]); G.save(); } };
  $('ca').onclick = () => { A.tap(); stop(0); }; $('cl').onclick = () => { A.tap(); stop(1); };
  NS.callTick = dt => {
    if (!$('call').hidden) { if (G.mode !== 'drive' || G.askDone || !$('modal').hidden || !$('talk').hidden || !$('act').hidden) return stop(1); ring += dt; buzz -= dt; if (buzz < 0) { buzz = 3; A.fx('phone-ring', .8) || A.good(); } if (ring > 14) stop(1); return; }
    if (!due) return; if (!idle()) { wait = Math.max(wait, 2.5); return; } wait -= dt; if (wait > 0) return; const w = CALL[due[0]][0]; $('call').querySelector('.who').innerHTML = G.face(w); $('call').querySelector('b').textContent = N[w]; $('call').hidden = false; ring = 0; buzz = 0;
  };
  NS.callNow = id => { due = [id, 'x']; wait = 0; };
  function calls() {
    const s = NS.sheet(`<h2>কল</h2>${sv.calls.length ? `<div class="list">${sv.calls.map(c => `<button data-c="${c[0]}"><span class="who">${G.face(CALL[c[0]][0])}</span><span>${N[CALL[c[0]][0]]}<small>${c[1] ? 'ধরা হয়নি। চাপ দিয়ে শোনো' : L[c[0]]}</small></span></button>`).join('')}</div>` : '<p class="mn">এখনো কেউ কল করেনি। মিশন শেষ করলে আম্মু, নানু বা বিলাল কল করবে।</p>'}`);
    s.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { G.modal(null); talk(b.dataset.c, 1); });
  }
  badge();
})();
