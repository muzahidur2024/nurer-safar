/* Noor FM. There is no music: the stations are Quran recitation, duas, stories and a travel host.
   Quran rules: only real recordings; nobody talks over it; it pauses and goes on from the same point. */
(function () {
  const $ = id => document.getElementById(id), G = NS.G, A = NS.A, bn = NS.bn; if (!G) return; const sv = G.sv, el = new Audio(); el.preload = 'none';
  NS.SURAH = [['001', 'ফাতিহা'], ['093', 'দুহা'], ['094', 'ইনশিরাহ'], ['103', 'আসর'], ['108', 'কাউসার'], ['109', 'কাফিরুন'], ['110', 'নাসর'], ['111', 'লাহাব'], ['112', 'ইখলাস'], ['113', 'ফালাক'], ['114', 'নাস']];
  const ST = NS.STATIONS = { quran: 'কুরআন', dua: 'দোয়া', story: 'গল্প', road: 'পথের সঙ্গী', off: 'বন্ধ' }, order = Object.keys(ST);
  const voice = k => k && A.hasVoice(k) ? 'voice/' + k + '.mp3' : null, line = k => ({ src: voice(k), t: 'নূর এফএম', p: NS.LINES[k], say: 1 });
  const surahs = () => NS.SURAH.filter(s => A.has('q-' + s[0]));
  let st = null, i = 0, cur = null, t = 0, hold = 0, started = 0, tune = 0, pass = 0;
  /* the next thing to play on each station */
  const NEXT = {
    quran: n => { const L = surahs(); if (!L.length) return { t: 'কুরআন', p: 'তিলাওয়াত এখনো যোগ হয়নি।', need: 1 }; if (n === 0) return line('x-rad-11'); const s = L[(n - 1) % L.length]; return { src: A.src('q-' + s[0]), t: 'সূরা ' + s[1], p: A.mine('q-' + s[0]) ? '' : 'কারী: মুহাম্মাদ ত্বহা আল-জুনাইদ', quran: 1, g: s[0] === '001' && !A.mine('q-001') ? .6 : 1 }; },
    dua: n => { const L = G.radio.list, d = NS.DUA[L[n % L.length]]; return { src: A.src(L[n % L.length]), t: d.t, ar: d.ar, p: d.bn, wait: 16 }; },
    story: n => { const L = NS.SCH_ORDER.filter(k => sv.books[k]); if (!L.length) return { t: 'গল্প', p: 'জ্ঞানের পথে একজন আলেমের গল্প শেষ করো। তারপর এখানে শুনতে পাবে।', wait: 20 }; if (n === 0) return line('x-rad-12'); const c = NS.SCH[L[((n - 1) / 4 | 0) % L.length]], p = c.p[(n - 1) % 4]; return { src: voice(A.key(p[2])), t: c.n, p: p[2], wait: 9 }; },
    road: n => { const o = NS.W.o, C = NS.CITY || {}; if (n % 2) { const L = NS.PLACES, p = L[(n >> 1) % L.length]; return { src: voice(A.key(p.f)), t: p.n, p: p.f, wait: 10 }; } if (C.rain > .3) return line('x-rad-07'); if (o && o.night > .85) return line('x-rad-06'); if (o && o.night > .5) return line('x-rad-05'); return line(['x-rad-01', 'x-rad-04', 'x-rad-02', 'x-rad-10'][(n >> 1) % 4]); }
  };
  const show = () => {
    const c = cur || {}, r = $('radio'); r.classList.toggle('calm', st === 'quran'); r.classList.toggle('sq', st === 'off'); $('rt').textContent = st === 'off' ? 'নূর এফএম বন্ধ' : ST[st] + (c.t && c.t !== ST[st] ? ': ' + c.t : ''); $('ra').textContent = c.ar || ''; $('rb').textContent = c.p || ''; r.classList.toggle('na', !c.ar); r.classList.toggle('np', !c.p);
  };
  const next = () => { el.pause(); el.removeAttribute('src'); started = 0; t = 0; cur = st === 'off' ? null : NEXT[st](i++); show(); };
  el.onended = () => { if (!started) return; hold = .8; next(); }; el.onerror = () => { if (el.getAttribute('src') && cur) { cur.src = null; started = 0; } };
  const go = s => { st = s; i = 0; next(); hold = Math.max(hold, .5); };
  /* the child's own choice is saved; after ihram the dua station comes on for the Talbiyah */
  NS.station = s => { sv.station = s; G.save(); A.fx('radio-tune', .5); go(s); }; NS.stationNow = () => st; NS.surahs = surahs;
  G.setRadio = l => { G.radio.list = l; const s = l.includes('talbiyah') && l.length < 6 ? 'dua' : sv.station || (surahs().length ? 'quran' : 'dua'); if (s !== st || s === 'dua') go(s); };
  const talking = () => A.playing() || A.waiting() || 'speechSynthesis' in window && speechSynthesis.speaking;
  const free = () => G.mode === 'drive' && !G.paused && A.on && !talking() && !$('fade').classList.contains('on') && $('call').hidden;
  G.radioTick = () => { };
  NS.radioTick = dt => {
    if (!st) go(sv.station || (surahs().length ? 'quran' : 'dua')); const ok = free(); el.volume = A.vol.r * (cur && cur.g || 1); const live = started && !el.paused;
    A.duck += ((live ? cur && cur.quran ? .28 : .55 : A.playing() ? .6 : 1) - A.duck) * Math.min(1, dt * 3);
    if (!ok) { if (live) el.pause(); hold = Math.max(hold, 1.1); return; } hold -= dt; if (hold > 0 || !cur) return;
    if (cur.src) { if (!started) { started = 1; el.src = cur.src; el.play().catch(() => { started = 0; hold = 3; }); } else if (el.paused && !el.ended) el.play().catch(() => { hold = 3; }); }
    else if (!cur.need) { t += dt; if (t > (cur.wait || 8)) next(); }
  };
  NS.radioState = () => ({ st, cur, playing: started && !el.paused, at: el.currentTime });
  A.radioUnlock = () => { if (A.ru) return; A.ru = 1; if (!started) { el.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; el.play().then(() => { if (!started) el.pause(); }).catch(() => { }); } };
  addEventListener('visibilitychange', () => { if (document.hidden) el.pause(); });
  /* small notes on the screen do not break into recitation: they are shown, not spoken */
  const toast = G.toast; G.toast = (x, bad, ms) => { const v = A.voice; if (started && !el.paused && cur && cur.quran) A.voice = false; try { toast(x, bad, ms); } finally { A.voice = v; } };
  $('rn').onclick = () => { A.init(); let k = order[(order.indexOf(st) + 1) % order.length]; NS.station(k); $('radio').classList.remove('min'); };
  $('rh').onclick = () => { $('radio').classList.toggle('min'); A.tap(); }; $('ra').onclick = $('rb').onclick = () => { A.tap(); if (st !== 'off') next(); };
  /* the azan: plays only from a real recording; everything else is quiet meanwhile */
  NS.azan = () => !A.has('azan') ? Promise.resolve() : G.P(ok => {
    const s = G.modal('<h2>আযান হচ্ছে</h2><p class="mn">চুপ করে শুনি।</p><div class="btns"><button class="g" id="dk">জবাব দিই</button></div>'); const end = () => { G.modal(null); ok(); }; A.play('azan', end); s.querySelector('#dk').onclick = end;
  });
})();
