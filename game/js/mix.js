/* Sound effects from sfx/, the sound of each place, and the engine.
   A sound that is not in the folder falls back to the one sound.js makes in code. */
(function () {
  const A = NS.A, names = new Set((NS.SFX || '').split(/\s+/).filter(Boolean)), buf = {}, asked = {}, chan = {};
  const load = k => {
    if (asked[k] || !names.has(k) || !A.graph()) return; asked[k] = 1; const { ac } = A.graph();
    fetch('sfx/' + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((a, e) => ac.decodeAudioData(b, a, e))).then(b => { buf[k] = b; }).catch(() => { buf[k] = 'el'; }); // opened as a plain file: no fetch, so use an audio tag
  };
  A.fx = (k, g, rate) => {
    if (!A.on || !names.has(k) || !A.graph()) return false; const b = buf[k]; if (!b) { load(k); return false; }
    if (b === 'el') { const e = new Audio('sfx/' + k + '.mp3'); e.volume = Math.min(1, (g || 1) * A.vol.s); e.play().catch(() => { }); return true; }
    const { ac, master } = A.graph(), s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; v.gain.value = g || 1; s.connect(v); v.connect(master); s.start(); return true;
  };
  /* one loop per channel, with a slow change from one sound to the next */
  A.loop = (ch, k, g, rate) => {
    const G = A.graph(); if (!G) return false; let c = chan[ch]; const t = G.ac.currentTime;
    if (c && c.k !== k) { if (c.e) c.e.pause(); else { c.v.gain.setTargetAtTime(0, t, .5); const s = c.s; setTimeout(() => { try { s.stop(); } catch (e) { } }, 2500); } c = chan[ch] = null; }
    if (!k || !names.has(k)) return false; const b = buf[k]; if (!b) { load(k); return false; }
    if (!c) { if (b === 'el') { const e = new Audio('sfx/' + k + '.mp3'); e.loop = true; c = chan[ch] = { k, e }; } else { const s = G.ac.createBufferSource(), v = G.ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = .06; s.loopEnd = b.duration - .06; v.gain.value = 0; s.connect(v); v.connect(G.master); s.start(0, .06); c = chan[ch] = { k, s, v }; } }
    if (c.e) { c.e.volume = A.on ? Math.min(1, g * A.vol.s) : 0; if (A.on && c.e.paused) c.e.play().catch(() => { }); } else { c.v.gain.setTargetAtTime(g, t, .35); if (rate) c.s.playbackRate.setTargetAtTime(rate, t, .12); } return true;
  };
  addEventListener('visibilitychange', () => { for (const c of Object.values(chan)) if (c && c.e) document.hidden ? c.e.pause() : c.e.play().catch(() => { }); });
  const wrap = (n, k, g) => { const old = A[n]; A[n] = () => { A.fx(k, g) || old(); }; };
  wrap('horn', 'horn', .9); wrap('bump', 'bump', 1); wrap('belt', 'seatbelt', 1); wrap('water', 'wudu', .9); wrap('pick', 'coin', .8);
  const eng = A.engine; A.engine = (v, gas) => {
    if (v == null) { A.loop('eng', null); A.syn = 1; eng(v, gas); return; }
    const m = v > 2.5, ok = A.loop('eng', m ? 'engine-drive' : 'engine-idle', (m ? .26 + gas * .16 : .3) * A.duck, m ? .62 + v * .028 : 1 + gas * .15); A.syn = ok ? 0 : 1; eng(v, gas);
  };
  const init = A.init; A.init = () => { init(); if (A.graph()) for (const k of ['engine-idle', 'engine-drive', 'horn', 'bump', 'coin', 'seatbelt', 'ui-open', 'phone-tap', 'phone-ring', 'message', 'mission-done', 'radio-tune', 'tyre-skid', 'wudu']) load(k); A.radioUnlock && A.radioUnlock(); };
  let at = 0;
  /* which place are we in, and is it night? */
  NS.ambience = dt => {
    at -= dt; if (at > 0) return; at = .5; const G = NS.G, W = NS.W; if (!G || !W.o) return; const p = G.mode === 'walk' ? G.me : G.carS, night = W.o.night > .8, C = NS.CITY || {}; let k, g = .5;
    if (G.mode === 'haram' || G.mode === 'pray') { k = 'amb-haram'; g = .35; } else if (W.id === 'safar' && p.x < -520 && p.z > 2200 && p.z < 2680) { k = 'amb-sea'; g = .75; } else if (W.direct) { k = 'river'; g = .6; } else if (W.id === 'desh') k = night ? 'amb-night' : 'amb-village'; else if (night && !W.isCity(p.x, p.z)) k = 'amb-night'; else k = W.isCity(p.x, p.z) ? 'amb-city' : 'amb-desert';
    A.loop('amb', k, g * A.duck * (G.mode === 'drive' ? .7 : 1)); A.loop('rain', C.rain > .05 ? 'rain' : null, .7 * (C.rain || 0) * A.duck);
  };
})();
