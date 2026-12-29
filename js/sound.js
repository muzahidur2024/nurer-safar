/* Sound: no musical instruments. Engine, wind, water and soft taps are made in code.
   The Bangla guide uses the phone's own Bangla voice when it has one.
   Arabic is never read by a machine voice: it plays only from real recordings. */
(function () {
  let ac, eng, engG, engF, wind, windG, master; const A = NS.A = { on: true, voice: true, bnVoice: null, clips: {}, vol: { v: 1, r: .8, s: 1 }, duck: 1, syn: 1 };
  A.init = () => {
    if (!A.un) { A.un = 1; if (!kind) try { el.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; el.play().catch(() => { }); } catch (e) { } } if (ac) { ac.resume && ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      ac = new C(); master = ac.createGain(); master.gain.value = A.on ? A.vol.s : 0; master.connect(ac.destination);
      engF = ac.createBiquadFilter(); engF.type = 'lowpass'; engF.frequency.value = 220; engG = ac.createGain(); engG.gain.value = 0; eng = [1, 1.51].map(k => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.k = k; o.frequency.value = 42 * k; o.connect(engF); o.start(); return o; }); engF.connect(engG); engG.connect(master);
      const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 6; } A.noise = n; wind = ac.createBufferSource(); wind.buffer = n; wind.loop = true; windG = ac.createGain(); windG.gain.value = 0; wind.connect(windG); windG.connect(master); wind.start();
    } catch (e) { ac = null; }
  };
  A.set = v => { A.on = v; if (master) master.gain.value = v ? A.vol.s : 0; if (!v) A.hush(); };
  A.engine = (v, gas) => { if (!ac) return; const t = ac.currentTime; engG.gain.setTargetAtTime(v == null ? 0 : (.035 + .03 * gas) * A.syn * A.duck, t, .12); if (v != null) { const f = 38 + v * 3.4; eng.forEach(o => o.frequency.setTargetAtTime(f * o.k, t, .08)); engF.frequency.setTargetAtTime(180 + v * 24, t, .1); } windG.gain.setTargetAtTime((v == null ? .02 : .015 + v * .0035) * A.duck, t, .2); };
  const pip = (f, dur, g, type, when) => { if (!ac || !A.on) return; const t = ac.currentTime + (when || 0), o = ac.createOscillator(), q = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .72, t + dur); q.gain.setValueAtTime(g, t); q.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(q); q.connect(master); o.start(t); o.stop(t + dur); };
  const puff = (dur, g, f) => { if (!ac || !A.on) return; const s = ac.createBufferSource(), q = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = A.noise; b.type = 'bandpass'; b.frequency.value = f; q.gain.setValueAtTime(g, ac.currentTime); q.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur); s.connect(b); b.connect(q); q.connect(master); s.start(0, Math.random()); s.stop(ac.currentTime + dur); };
  A.pick = n => pip(620 * (1 + Math.min(n || 0, 12) * .055), .09, .16, 'triangle'); A.tap = () => pip(300, .06, .14, 'triangle'); A.good = () => { pip(520, .1, .15, 'triangle'); pip(780, .14, .15, 'triangle', .1); }; A.bad = () => pip(170, .2, .18, 'triangle'); A.star = () => [0, .1, .2].forEach((w, i) => pip(520 + i * 170, .16, .15, 'triangle', w)); A.step = () => puff(.07, .5, 700); A.water = () => puff(.7, 1.6, 1500); A.bump = () => { puff(.18, 2.4, 240); pip(90, .16, .3); }; A.belt = () => { pip(900, .04, .2, 'square'); pip(500, .06, .2, 'square', .05); };
  A.horn = () => { pip(392, .32, .12, 'square'); pip(494, .32, .09, 'square'); };
  /* Bangla guide voice */
  const pickV = () => { try { const v = speechSynthesis.getVoices(); A.bnVoice = v.find(x => /^bn/i.test(x.lang)) || null; } catch (e) { } }; if ('speechSynthesis' in window) { pickV(); try { speechSynthesis.onvoiceschanged = pickV; } catch (e) { } }
  /* one voice at a time. Recorded guide lines (voice/<name>.mp3) come first; a phone voice is used only while the game has no recorded lines at all.
     low = goals, short praise and button words: they wait until the voice is free, and are dropped when they come too late */
  const el = new Audio(); el.preload = 'none'; let kind = '', next = null, low = [], vset = null; const have = () => vset || (vset = new Set((NS.VOICE || '').split(/\s+/).filter(Boolean)));
  const busy = () => !!(kind && !el.paused && !el.ended), start = (src, k, nx) => { kind = k; next = nx || null; el.src = src; el.play().catch(() => { kind = ''; }); };
  el.onended = el.onerror = () => { kind = ''; const n = next; next = null; if (n) n(); };
  A.key = t => { t = String(t || '').trim().normalize('NFC'); const M = NS.VMAP || {}; return M[t] || M[t.replace(/\s*[০-৯]+\/[০-৯]+$/, '')] || (M[(t.match(/^(সব জোড়া মিলেছে|পাসপোর্টে নতুন সিল)/) || [])[0]] || null); };
  A.canVoice = () => have().size > 0 || !!A.bnVoice; A.said = [];
  A.say = (t, lo) => { if (!A.on || !A.voice) return; const k = A.key(t); if (lo) { if (k && have().has(k) && !low.some(x => x[0] === k)) { low.push([k, Date.now()]); if (low.length > 2) low.shift(); } return; } low = []; try { speechSynthesis.cancel(); } catch (e) { }
    if (have().size) { if (k && have().has(k)) { A.said.push(k); start('voice/' + k + '.mp3', 'v'); } else if (kind === 'v') A.hush(); return; }
    if (!A.bnVoice || busy()) return; try { const u = new SpeechSynthesisUtterance(t.replace(/\(সা\.\)/g, 'সাল্লাল্লাহু আলাইহি ওয়া সাল্লাম')); u.voice = A.bnVoice; u.lang = A.bnVoice.lang; u.rate = .95; speechSynthesis.speak(u); } catch (e) { } };
  A.pump = open => { if (busy() || open || !low.length) return; const [k, t] = low.shift(); if (Date.now() - t < 7000 && A.on && A.voice) { A.said.push(k); start('voice/' + k + '.mp3', 'v'); } };
  /* recordings: shipped files first, or ones the family added on this phone */
  let db = null; const url = {};
  const openDB = () => new Promise(r => { try { const q = indexedDB.open('noor-audio', 1); q.onupgradeneeded = () => q.result.createObjectStore('c'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch (e) { r(null); } });
  A.ready = openDB().then(d => { db = d; if (!d) return; return new Promise(r => { const c = d.transaction('c').objectStore('c').openCursor(); c.onsuccess = () => { const k = c.result; if (k) { url[k.key] = URL.createObjectURL(k.value); k.continue(); } else r(); }; c.onerror = () => r(); }); }).catch(() => { });
  A.has = id => !!(url[id] || NS.AUDIO[id]); A.mine = id => !!url[id];
  A.add = (id, f) => { if (url[id]) URL.revokeObjectURL(url[id]); url[id] = URL.createObjectURL(f); if (db) try { db.transaction('c', 'readwrite').objectStore('c').put(f, id); } catch (e) { } };
  A.del = id => { delete url[id]; if (db) try { db.transaction('c', 'readwrite').objectStore('c').delete(id); } catch (e) { } };
  A.play = (id, nx) => { if (!A.on || !A.has(id)) return false; A.hush(); start(url[id] || NS.AUDIO[id], 'r', nx); return true; };
  A.playing = busy; A.waiting = () => low.length > 0; A.src = id => url[id] || NS.AUDIO[id] || null; A.hasVoice = k => have().has(k);
  A.setVol = (k, x) => { A.vol[k] = x; if (master) master.gain.value = A.on ? A.vol.s : 0; el.volume = A.vol.v; };
  A.graph = () => ac && { ac, master };
  /* a line chosen by its file name, for words that several people say */
  A.line = (k, lo) => { if (!A.on || !A.voice || !have().has(k)) return false; if (lo) { if (!low.some(x => x[0] === k)) low.push([k, Date.now()]); return true; } low = []; A.said.push(k); start('voice/' + k + '.mp3', 'v'); return true; };
  A.hush = () => { next = null; low = []; if (kind) { el.pause(); kind = ''; } try { speechSynthesis.cancel(); } catch (e) { } };
  addEventListener('visibilitychange', () => { if (document.hidden) { A.hush(); ac && ac.suspend(); } else ac && ac.resume(); });
})();
