/* Joy: quick, honest feedback all through the drive. Date trails on every road to a goal, chains, one level for the whole game,
   a finish screen that shows what you just earned and what is near, and a gift after every third mission.
   The gift is always known beforehand. Nothing is luck, nothing is lost, and long play ends with a kind word to rest.
   In the calm places (Haram, prayer, calm missions) all of this stays quiet. */
(function () {
  const $ = id => document.getElementById(id), G = NS.G, A = NS.A, W = NS.W, bn = NS.bn, F = NS.FUN; if (!G || !F) return; const sv = G.sv, car = G.carS, T = s => s;
  const j = sv.joy = Object.assign({ m: 0, g: 0 }, sv.joy), TX = { ten: T('মাশাআল্লাহ! একটানা দশটি খেজুর!'), gift: T('মাশাআল্লাহ! তিনটি মিশন শেষ। এই নাও তোমার উপহার!') };
  const calm = () => G.mode === 'haram' || G.mode === 'pray' || G.mode === 'title' || G.mode === 'fun';
  const pop = (t, c) => { [...document.getElementsByClassName('jpop')].forEach(x => x.remove()); const e = document.createElement('b'); e.className = 'fpop jpop ' + (c || ''); e.textContent = t; e.style.left = '50%'; document.body.append(e); setTimeout(() => e.remove(), 1300); };

  /* ---------- chains: each date soon after the last one sounds a little higher ---------- */
  let chain = 0, ct = -9, had = sv.dates; const pick = A.pick; A.pick = n => { if (G.mode !== 'drive') return pick(n); chain = G.t - ct < 3 && G.t >= ct ? chain + 1 : 1; ct = G.t; pick(chain); };
  const count = G.count; G.count = () => { count(); const d = sv.dates - had; had = sv.dates; if (d <= 0 || d > 30 || calm() || !$('modal').hidden && !G.askDone) return; const run = G.mode === 'drive' && G.t - ct < .1 && chain > 2; pop('+' + bn(d) + (run ? '  ×' + bn(chain) : ''), 'dt'); const c = $('cnt'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); if (run && chain % 10 === 0) { sv.dates += 5; had = sv.dates; count(); A.star(); G.toast(TX.ten, 0, 1900); pop('+' + bn(6) + '  ×' + bn(chain), 'dt'); } };

  /* ---------- one level for the whole game ---------- */
  let got = null; const fresh = () => { got = { d: sv.dates, s: Object.keys(sv.stars).length, n: 0, dua: 0, q: 0, ups: [], pet: '' }; }; fresh();
  const raw = F.earn, earn = F.earn = n => { const r = raw(n); got.n += n; if (r.up) { got.ups.push(r.up); if (r.pet) got.pet = r.pet; } return r; };
  const star = G.star; G.star = id => { const neu = !sv.stars[id]; star(id); if (neu) earn(10); if (/^q-/.test(id)) got.q++; }; const dua = G.dua; G.dua = async (...a) => { const r = await dua(...a); got.dua++; earn(3); return r; };
  const cancel = G.cancel; G.cancel = () => { cancel(); fresh(); trail(null); };

  /* ---------- a trail of dates on the way to a goal ---------- */
  const N = 60, dates = [], o = new THREE.Object3D(); let im = null, key = null;
  const hide = i => { o.position.set(0, -500, 0); o.scale.setScalar(1.25); o.updateMatrix(); im.setMatrixAt(i, o.matrix); };
  const trail = t => {
    key = t; dates.length = 0; if (im) { for (let i = 0; i < N; i++) hide(i); im.instanceMatrix.needsUpdate = true; } if (!t) return; const L = G.routeLine(); let len = 0; for (let i = 1; i < L.length; i++) len += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (len < 80) return;
    if (!im) { im = new THREE.InstancedMesh(W.G.date, NS.M.flat, N); im.frustumCulled = false; for (let i = 0; i < N; i++) hide(i); } if (im.parent !== W.o.scene) W.o.scene.add(im); const gap = Math.max(42, (len - 60) / (N / 5) - 24);
    for (let m = 30; m < len - 34 && dates.length < N; m += 24 + gap) for (let k = 0; k < 5 && dates.length < N; k++) { const a = G.ahead(m + k * 6), b = G.ahead(m + k * 6 + 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .5) continue; const x = a[0] - (b[1] - a[1]) / l * 3.2, z = a[1] + (b[0] - a[0]) / l * 3.2; if (W.hit(x, z, 1.2) || W.dates.some(d => d.on && Math.hypot(d.p[0] - x, d.p[2] - z) < 9)) continue; dates.push({ x, z, y: W.ground(x, z) + 1, on: 1 }); }
  };
  const roll = dt => {
    const t = G.target, ok = t && G.mode === 'drive' && !t.quiet && !W.direct && !(NS.KID && NS.KID.mount) && !(NS.side && NS.side.k === 'horof'); if (ok && (!key || key.x !== t.x || key.z !== t.z)) trail({ x: t.x, z: t.z }); if (!dates.length || G.mode !== 'drive' || G.paused) return; if (im.parent !== W.o.scene) return trail(null);
    dates.forEach((d, i) => { if (!d.on) return; if (Math.abs(d.x - car.x) < 2.7 && Math.abs(d.z - car.z) < 2.7) { d.on = 0; hide(i); sv.dates++; A.pick(); G.count(); return; } o.position.set(d.x, d.y, d.z); o.rotation.set(0, G.t * 1.8 + i * .4, 0); o.scale.setScalar(1.25); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true;
  };
  const frame = NS.frame; let on = 0; NS.frame = dt => { frame(dt); roll(dt); if (!G.paused && G.mode !== 'title') on += dt; }; F.joy = { dates, trail, get got() { return got; } };

  /* ---------- the finish screen ---------- */
  const gift = () => { const L = []; NS.S.PAINT.forEach((p, i) => i && !sv.own['p' + i] && L.push(['p' + i, 'গাড়ির নতুন রং: ' + p[0]])); NS.S.TOPS.forEach((p, i) => i && i !== 5 && !sv.own['t' + i] && L.push(['t' + i, 'গাড়ির ছাদে: ' + p])); const g = L[(j.k = (j.k || 0) + 1) % 2 ? L.length - 1 : 0]; if (g) { sv.own[g[0]] = 1; return g[1] + '। গ্যারেজে রাখা আছে।'; } sv.dates += 25; return bn(25) + 'টি খেজুর'; };
  NS.joyWin = c => {
    const before = F.level(), was = got.ups.length ? 0 : Math.max(0, before.x - got.n) / before.n; earn(30); j.m++; const g3 = !c && j.m - j.g >= 3 ? (j.g = j.m, gift()) : '', L = F.level(), s = Object.keys(sv.stars).length - got.s, r = { cells: [['তারা', s], ['খেজুর', Math.max(0, sv.dates - got.d)], ['নূর', got.n]].filter(x => x[1]), html: '' }; if (g3) had = sv.dates; const nx = F.next(L.l), did = [got.dua && bn(got.dua) + 'টি দোয়া পড়েছ', got.q && bn(got.q) + 'টি প্রশ্নের উত্তর শিখেছ'].filter(Boolean).join(', ');
    if (!c) r.html = `${did ? `<p class="did">এই মিশনে তুমি ${did}। মাশাআল্লাহ!</p>` : ''}${got.ups.length ? `<p class="lup">নতুন ধাপ ${bn(L.l)}: ${F.title(L.l)}${got.pet ? '<br>নতুন প্রাণী বন্ধু: ' + got.pet + '! নূর দ্বীপে তোমার জন্য অপেক্ষা করছে।' : ''}</p>` : ''}<div class="jlv"><i>${bn(L.l)}</i><div><s><u style="--a:${(got.ups.length ? 0 : was) * 100}%;--b:${L.x / L.n * 100}%"></u></s><span>আর ${bn(L.n - L.x)} নূর পেলে ধাপ ${bn(L.l + 1)}${nx && nx.at === L.l + 1 ? ', সঙ্গে নতুন বন্ধু ' + nx.n : ''}</span></div></div>${g3 ? `<p class="jg on">উপহার! ${g3}</p>` : `<p class="jg">${'●'.repeat(j.m - j.g)}${'○'.repeat(3 - j.m + j.g)} আর ${bn(3 - j.m + j.g)}টি মিশন পরে উপহার</p>`}${on > 1500 ? '<p class="jr">অনেকক্ষণ খেলা হলো। এবার একটু বিশ্রাম নাও, পানি খাও, নামাজের সময় দেখো। তোমার সব কিছু জমা থাকবে।</p>' : ''}`;
    if (!c && !NS.still) r.html += `<div class="jcf" aria-hidden="true">${Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${['#FF5FA2', '#FFD166', '#23D5C5', '#FFF6E0', '#FF9A56'][i % 5]};--t:${(2.4 + i % 5 * .4).toFixed(1)}s;--w:${(i % 7 * .13).toFixed(2)}s;--r:${i % 2 ? 340 : -290}deg"></i>`).join('')}</div>`;
    if (on > 1500) on = 0; if (g3 && !c) setTimeout(() => A.say(TX.gift, 1), 2600); count(); had = sv.dates; G.save(); fresh(); return r;
  };
  /* the next mission that is still new, so nobody has to search a list */
  NS.nextSide = () => { const L = [...(NS.KIDSN || []).map(k => k[0]), ...Object.keys(NS.SIDE)]; return L.find(k => !sv.side[k]); };
  /* the first screen says how near the next step is */
  const menu = NS.menu, strip = () => { const L = F.level(), n = F.next(L.l), e = $('misl').querySelector('span'); if (F.state.xp > 0) e.textContent = `ধাপ ${bn(L.l)}, ${F.title(L.l)}। আর ${bn(L.n - L.x)} নূর পেলে ` + (n && n.at === L.l + 1 ? 'নতুন বন্ধু ' + n.n : 'ধাপ ' + bn(L.l + 1)); }; NS.menu = () => { menu(); strip(); }; if (G.ready) strip(); const cl = F.close; F.close = () => { cl(); had = sv.dates; strip(); };
})();
