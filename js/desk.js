/* Playing on a computer: keyboard, mouse and the key hints.
   body.kb = keyboard and mouse in use: the on-screen wheel and pedals step aside. A touch brings them back. */
(function () {
  const $ = id => document.getElementById(id), G = NS.G, A = NS.A; if (!G) return; const sv = G.sv, B = document.body.classList, vis = id => !$(id).hidden;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches; NS.kbd = fine;
  let kb = fine, open = sv.hints !== 0, left = 45, kind = '';
  const desk = NS.desk = () => { B.toggle('kb', kb && !sv.pad); kind = ''; }; const use = v => { if (kb !== v) { kb = v; if (v) NS.kbd = true; desk(); } };
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') use(false); }, true);

  /* ---------- the hint list: every line can also be clicked ---------- */
  const full = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => { }); };
  const play = () => !vis('modal') && !vis('talk') && !$('fade').classList.contains('on') && G.mode !== 'title';
  const phone = () => { if (play()) $('bmenu').click(); }, map = () => { if (play()) { A.init(); A.fx('ui-open', .6) || A.tap(); NS.openMap(); } };
  const H = {
    drive: [[['W', 'A', 'S', 'D'], 'চালাও'], [['Space'], 'ব্রেক'], [['H'], 'হর্ন', () => A.horn()], [['R'], 'রাস্তায় ফেরো', () => G.reset()], [['N'], 'রেডিও বদলাও', () => $('rn').click()], [['M'], 'ম্যাপ', map], [['Tab'], 'ফোন', phone], [['F'], 'পুরো পর্দা', full]],
    walk: [[['W', 'A', 'S', 'D'], 'হাঁটো'], [['মাউস'], 'টেনে চারপাশ দেখো'], [['M'], 'ম্যাপ', map], [['Tab'], 'ফোন', phone], [['F'], 'পুরো পর্দা', full]]
  };
  const hints = $('keys'), draw = k => {
    hints.innerHTML = `<button class="kt"><kbd>K</kbd><span>${open ? 'লুকাও' : 'কি-বোর্ড'}</span></button>` + (open ? H[k].map((h, i) => `<button data-i="${i}"${h[2] ? '' : ' tabindex="-1"'}>${h[0].map(x => `<kbd>${x}</kbd>`).join('')}<span>${h[1]}</span></button>`).join('') : '');
    hints.querySelector('.kt').onclick = toggle; hints.querySelectorAll('[data-i]').forEach(b => { const f = H[k][b.dataset.i][2]; if (f) b.onclick = f; else b.disabled = true; });
  };
  const toggle = () => { open = !open; left = 1e9; sv.hints = open ? 1 : 0; G.save(); kind = ''; };

  /* ---------- choosing with the arrows in menus ---------- */
  const move = (dx, dy) => {
    const root = vis('call') ? $('call') : G.mode === 'title' && !vis('modal') ? $('menu') : $('modal'), L = [...root.querySelectorAll('button,input[type=range]')].filter(b => !b.disabled && b.offsetParent); if (!L.length) return false; const a = document.activeElement;
    if (!L.includes(a)) { (L.find(b => b.id === 'dk') || L.find(b => !b.classList.contains('x')) || L[0]).focus(); return true; }
    const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, bd = 1e9;
    for (const b of L) { if (b === a) continue; const q = b.getBoundingClientRect(), u = q.left + q.width / 2 - cx, v = q.top + q.height / 2 - cy, along = u * dx + v * dy, off = Math.abs(u * dy) + Math.abs(v * dx); if (along < 6) continue; const d = along + off * 2.2; if (d < bd) { bd = d; best = b; } }
    if (best) best.focus(); return !!best;
  };
  const pickN = n => { const L = [...document.querySelectorAll(vis('modal') ? '#sheet .opt button, #sheet .chips button' : '#ask button')].filter(b => b.offsetParent); const b = L[n - 1]; if (b && !b.disabled) { b.click(); return true; } return false; };
  const DRIVE = /^(Arrow|[wasd ]$)/;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = G.kn(e); if (k !== 'Escape' && k !== 'Enter' || fine) use(true); if (e.target.tagName === 'INPUT') { if (k === 'Escape') e.target.blur(); else if (/^Arrow(Left|Right)/.test(k)) return; }
    if (vis('call') && !vis('modal')) { if (k === 'Enter' || k === 'e') { e.preventDefault(); $('ca').click(); return; } if (k === 'Escape') { $('cl').click(); return; } }
    const menu = vis('modal') || G.mode === 'title' && vis('menu');
    if (menu && /^Arrow/.test(k)) { e.preventDefault(); const y = k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0, x = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0; if (!move(x, y) && y) $('sheet').scrollBy(0, y * 90); return; }
    if (k === 'Escape') { if (vis('modal')) { const x = $('sheet').querySelector('.x'); if (x) x.click(); else if (G.ph) G.modal(null); } else phone(); return; }
    if (e.repeat) return; if (/^[1-9]$/.test(k) && pickN(+k)) return; if (k === 'f') return full(); if (k === 'Tab' && play()) { e.preventDefault(); return phone(); } if (G.mode === 'title' && !vis('modal') && k === 'Enter' && document.activeElement === document.body && vis('menu')) return ($('mrace') || $('start')).click();
    if (!play()) return; if (k === 'm') map(); else if (k === 'k') toggle(); else if (k === 'r' && G.mode === 'drive') G.reset(); else if (k === 'n' && G.mode === 'drive') $('rn').click(); else if (k === 'v') $('vo').click();
  });
  /* after a mouse click a button must not keep the keyboard, or Space would press it again */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && e.detail > 0 && document.activeElement === b) b.blur(); });
  /* the wheel of the mouse moves the camera nearer or farther */
  addEventListener('wheel', e => { if (play() && !e.ctrlKey) G.zoom = Math.max(.75, Math.min(1.6, (G.zoom || 1) * (e.deltaY > 0 ? 1.08 : .925))); }, { passive: true });

  const frame = NS.frame; NS.frame = dt => {
    frame(dt); const on = B.contains('kb') && (G.mode === 'drive' || G.mode === 'walk' || G.mode === 'haram') && !vis('act') && !$('ask').firstElementChild; const k = on ? G.mode === 'drive' ? 'drive' : 'walk' : ''; if (hints.hidden === on) hints.hidden = !on;
    if (on && open && !G.paused && left < 1e8) { left -= dt; if (left < 0) { open = false; left = 1e9; kind = ''; } } if (on && k !== kind) { kind = k; draw(k); }
  };
  desk();
})();
