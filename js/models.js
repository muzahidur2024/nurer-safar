/* Buildings, trees, animals, car and people. People have no facial features on purpose. */
(function () {
  const GB = NS.GB, STONE = '#F3E7D0', TRIM = '#D8C29A', DARK = '#6C5644', MARB = '#F7F4EC';
  const S = {}; NS.S = S;
  const arcade = (g, x, y, z, len, n, w, h, ry, k) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n * len - len / 2; g.arch(x + t * Math.cos(ry), y, z - t * Math.sin(ry), w, h, ry, k || DARK); } };
  S.arcade = arcade;
  S.mosqueBox = (g, x, z, w, h, d, k, n, nd, aw, ah) => {
    g.box(x, 0, z, w, h, d, k); g.box(x, h, z, w + .8, .9, d + .8, TRIM); g.box(x, 0, z, w + .6, 1, d + .6, TRIM);
    arcade(g, x, 1, z + d / 2, w, n, aw, ah, 0); arcade(g, x, 1, z - d / 2, w, n, aw, ah, Math.PI);
    arcade(g, x + w / 2, 1, z, d, nd, aw, ah, Math.PI / 2); arcade(g, x - w / 2, 1, z, d, nd, aw, ah, -Math.PI / 2);
  };
  /* Al-Masjid an-Nabawi, simplified. Centre (0,0), front court toward +z. */
  S.nabawi = () => {
    const g = new GB();
    S.mosqueBox(g, 0, -20, 130, 11, 74, '#EFE0C6', 16, 9, 4.6, 7.6);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = -50 + i * 20, z = -44 + j * 16; if (x > 15 && j === 2) continue; g.cyl(x, 11.6, z, 4.2, 4.2, 1.4, 12, STONE); g.dome(x, 13, z, 4.1, .8, 12, '#C9B48A'); }
    g.cyl(36, 11.6, 4, 6.4, 6.2, 4, 12, STONE); g.dome(36, 15.6, 4, 6.3, 1.02, 16, '#2E8B57'); g.crescent(36, 21.6, 4, 1.7); // the green dome
    g.cyl(20, 11.6, 6, 4.4, 4.2, 2, 12, STONE); g.dome(20, 13.6, 6, 4.3, .8, 14, '#B9BEC0'); g.crescent(20, 16.9, 6, 1.1);
    for (const [x, z, h] of [[-66, 18, 46], [66, 18, 46], [-66, -58, 46], [66, -58, 46], [-22, -58, 46], [22, -58, 46], [48, 12, 34], [-66, -20, 40], [66, -20, 40]]) g.minaret(x, z, h, 2, '#F1E5CE');
    g.flat(-100, 18, 100, 62, .1, '#F2EDE2');
    for (let i = -9; i <= 9; i++) g.flat(i * 10 - .4, 18, i * 10 + .4, 62, .12, '#D9CDB4');
    return g;
  };
  S.umbrella = () => { const g = new GB(); g.cyl(0, 0, 0, .55, .4, 1.2, 8, '#C9A24B'); g.cyl(0, 1.2, 0, .28, .24, 8, 8, MARB); g.cyl(0, 9, 0, 7.2, .4, -2.2, 4, '#FBF5E6', 0, Math.PI / 4); g.cyl(0, 6.8, 0, .4, 7.2, 2.21, 4, '#EBDDBE', 0, Math.PI / 4); g.crescent(0, 9, 0, .7); return g; };
  S.quba = () => { const g = new GB(); S.mosqueBox(g, 0, 0, 36, 8, 34, '#FBFAF5', 6, 5, 3.6, 5.6); for (const [x, z] of [[-14, 13], [14, 13], [-14, -13], [14, -13]]) g.minaret(x * 1.27, z * 1.3, 30, 1.35, '#FCFBF7', '#E1DDD0'); g.cyl(0, 8.8, 0, 6.6, 6.4, 2.4, 14, '#FBFAF5'); g.dome(0, 11.2, 0, 6.5, .95, 16, '#FFFFFF'); g.crescent(0, 17.2, 0, 1.4); for (const [x, z] of [[-11, 9], [11, 9], [-11, -9], [11, -9], [0, 11], [0, -11]]) g.dome(x, 8.8, z, 3.1, .9, 10, '#F4F1E8'); return g; };
  S.miqat = () => { const g = new GB(); S.mosqueBox(g, 0, 0, 58, 8, 52, '#E8D3AC', 9, 8, 3.8, 5.6); g.flat(-19, -16, 19, 16, 8.95, '#CDB187'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g.dome(-22 + i * 11, 8.8, s * 21, 3.3, .85, 10, '#F0E2C4'); // stepped square tower
    for (let i = 0; i < 5; i++) g.box(34, i * 7, 20, 7 - i * 1.1, 7, 7 - i * 1.1, i % 2 ? '#DCC293' : '#E8D3AC', i * .28); g.dome(34, 35, 20, 1.6, 1.6, 8, TRIM); g.crescent(34, 37.2, 20, 1.2); return g; };
  S.smallMosque = () => { const g = new GB(); S.mosqueBox(g, 0, 0, 22, 7, 18, '#F6EBD6', 4, 3, 3, 5); g.cyl(0, 7.8, 0, 5, 4.8, 1.6, 12, '#F6EBD6'); g.dome(0, 9.4, 0, 4.9, 1, 14, '#2F9E8F'); g.crescent(0, 14.2, 0, 1.2); g.minaret(-14, 7, 24, 1.2, '#F6EBD6', '#2F9E8F'); return g; };
  S.gas = () => { const g = new GB(); g.box(0, 5, 0, 18, 1.1, 10, '#1E8A7A'); g.box(0, 5.2, 0, 18.3, .35, 10.3, '#F5B82E'); for (const x of [-6, 6]) { g.box(x, 0, 0, .7, 5, .7, MARB); g.box(x, 0, 2.4, 1, 1.7, .7, '#E4572E'); g.box(x, 1.7, 2.4, 1.05, .3, .75, MARB); } g.box(0, 0, -11, 14, 4, 6, '#F6E9CF'); g.box(0, 4, -11, 14.4, .5, 6.4, '#1E8A7A'); g.box(-3, 0, -7.95, 6, 2.8, .1, '#5E7F8C'); g.box(4, 0, -7.95, 2, 2.6, .1, '#7A4A2A'); return g; };
  S.taps = () => { const g = new GB(); g.box(0, 0, 0, 9, 1.5, .8, '#BFE3E0'); g.box(0, 1.5, 0, 9.2, .15, 1, '#2F9E8F'); g.box(0, 0, 1.4, 9, .12, 1.6, '#8FC9C6'); for (let i = -3; i <= 3; i++) { g.box(i * 1.2, 1, .5, .12, .12, .3, '#D9A93C'); g.box(i * 1.2, 0, 2.7, .6, .4, .6, MARB); } g.box(-4.6, 0, .6, .25, 3.4, .25, MARB); g.box(4.6, 0, .6, .25, 3.4, .25, MARB); g.box(0, 3.4, .8, 10.4, .2, 4, '#2F9E8F'); return g; };
  /* outer look of Al-Masjid al-Haram: car never goes in */
  S.haramOut = () => {
    const g = new GB(), W = 176, D = 176, T = 30;
    for (const [x, z, w, d] of [[0, D / 2 - T / 2, W, T], [0, -D / 2 + T / 2, W, T], [W / 2 - T / 2, 0, T, D - 2 * T], [-W / 2 + T / 2, 0, T, D - 2 * T]]) { g.box(x, 0, z, w, 20, d, '#EDE6DA'); g.box(x, 20, z, w + .6, 1.4, d + .6, '#D9CDB8'); g.box(x, 9.6, z, w + .5, .8, d + .5, '#CFC1A8'); }
    for (let f = 0; f < 4; f++) { const ry = f * Math.PI / 2, s = Math.sin(ry), c = Math.cos(ry); for (const y of [1, 11]) for (let i = 0; i < 14; i++) { const t = (i + .5) / 14 * W - W / 2; if (Math.abs(t) < 12 && f === 2) continue; g.arch(t * c + W / 2 * s, y, -t * s + W / 2 * c, 6.6, 8, ry, '#8B7A68'); } }
    for (const [x, z] of [[-24, -88], [24, -88], [-88, -88], [88, -88], [-88, 88], [88, 88], [-24, 88], [24, 88], [-88, 0]]) g.minaret(x, z, 66, 2.6, '#F4EFE6', '#CDB68A');
    g.box(0, 0, -90, 24, 26, 8, '#F1EADF'); g.box(0, 26, -90, 25, 1.4, 9, '#CDB68A'); g.arch(0, 0, -94, 13, 21, Math.PI, '#CDB68A'); g.arch(0, 0, -94, 10.5, 18.5, Math.PI, '#54483C', .12);
    return g;
  };
  S.towers = () => { const g = new GB(), F = '#E9D7B8'; const t = (x, z, w, h) => { g.box(x, 0, z, w, h, w * .8, F, 0, [7, 7], TRIM); g.box(x, h, z, w * .7, 6, w * .56, F, 0, [7, 7], TRIM); g.dome(x, h + 6, z, w * .2, 1.8, 8, '#C9A24B'); }; t(-58, 4, 26, 92); t(-28, 10, 24, 82); t(30, 10, 24, 82); t(60, 4, 26, 92); g.box(0, 0, 14, 110, 26, 24, F, 0, [7, 7], TRIM); return g; };
  S.clock = () => { const g = new GB(), F = '#E9D7B8'; g.box(0, 0, 0, 30, 126, 30, F, 0, [7, 7], TRIM); return g; };
  S.clockTop = () => { const g = new GB(); g.box(0, 126, 0, 31, 3, 31, '#C9A24B'); g.box(0, 129, 0, 27, 27, 27, '#F4E7CB'); for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); const P = (u, v, o) => [u * c + (13.5 + o) * s, 142.5 + v, -u * s + (13.5 + o) * c]; for (let i = 0; i < 24; i++) { const p = i / 24 * 6.283, q = (i + 1) / 24 * 6.283; g.tri(P(0, 0, .2), P(Math.cos(p) * 11.5, Math.sin(p) * 11.5, .2), P(Math.cos(q) * 11.5, Math.sin(q) * 11.5, .2), '#2E8B57'); } g.quad(P(-.6, -1, .4), P(.6, -1, .4), P(.4, 8.5, .4), P(-.4, 8.5, .4), '#FFFFFF'); g.quad(P(-1, -.6, .4), P(6.5, 2.4, .4), P(6.2, 3.2, .4), P(-1.2, .5, .4), '#FFFFFF'); }
    g.box(0, 156, 0, 29, 2, 29, '#C9A24B'); g.cyl(0, 158, 0, 12, 7, 12, 8, '#EBDDBE'); g.cyl(0, 170, 0, 6.5, .8, 22, 8, '#D9A93C'); g.crescent(0, 190, 0, 5); return g; };
  S.tent = () => { const g = new GB(); g.box(0, 0, 0, 7.6, 2.4, 7.6, '#FBFAF4'); g.cyl(0, 2.4, 0, 5.7, .5, 2.5, 4, '#FFFFFF', 0, Math.PI / 4); g.cyl(0, 4.9, 0, .5, .3, .7, 4, '#E8E3D2', 0, Math.PI / 4); g.arch(0, 0, 3.8, 2, 2.1, 0, '#CDBE9E'); g.arch(0, 0, -3.8, 2, 2.1, Math.PI, '#CDBE9E'); return g; };
  S.jamarat = () => { const g = new GB(); for (const y of [0, 9]) { g.box(0, y ? y : 0, 0, 112, y ? 1.2 : .15, 26, '#D8D3C8'); } for (let i = -5; i <= 5; i++) for (const z of [-12, 12]) g.box(i * 11, 0, z, 1.6, 9, 1.6, '#E9E4DA'); g.box(0, 10.2, 12.6, 112, 1.4, .5, '#F5F1E8'); g.box(0, 10.2, -12.6, 112, 1.4, .5, '#F5F1E8'); for (const x of [-36, 0, 36]) { g.cyl(x, 10.2, 0, 7, 8, 1.4, 16, '#C9C2B2'); g.box(x, 10.2, 0, 7.5, 8, 1.3, '#A99B84'); g.cyl(x, 19.5, 0, 9, 1, 3.5, 10, '#F7F3E8'); } return g; };
  S.pillarWall = () => { const g = new GB(); g.cyl(0, 0, 0, 5.4, 5.8, .9, 18, '#CFC6B4'); g.cyl(0, .02, 0, 5, 5, .5, 18, '#8D8270', 1); g.box(0, .3, 0, 7, 5.6, 1.2, '#B4A58C'); g.box(0, 5.9, 0, 7.2, .25, 1.4, '#9A8B72'); return g; };
  S.namirah = () => { const g = new GB(); S.mosqueBox(g, 0, 0, 64, 9, 34, '#F2E4C8', 10, 5, 3.8, 6.4); for (const x of [-30, -10, 10, 30]) g.minaret(x, 18, 32, 1.4, '#F2E4C8'); for (const x of [-18, 0, 18]) { g.dome(x, 9.8, 0, 5, .8, 12, '#E9D9B6'); g.crescent(x, 13.8, 0, 1); } return g; };
  S.rahmah = () => { const g = new GB(), r = NS.rng(5); for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 30, h = Math.max(1, (1 - d / 32) * 19), s = 3 + r() * 4; g.box(Math.cos(a) * d, h - s * .9, Math.sin(a) * d, s, s, s, ['#9C7A5B', '#A98663', '#8A6B50', '#B8936C'][r() * 4 | 0], r() * 3); } g.cyl(0, 0, 0, 34, 4, 18.4, 12, '#A98663', 1); g.box(0, 18.4, 0, 9, .5, 9, '#EDE6DA'); g.box(0, 18.9, 0, 2, 7.6, 2, '#FFFFFF'); for (let i = 0; i < 14; i++) g.box(0, i * 1.32, 33 - i * 2.2, 4, 1.35, 2.3, '#D8CCB8'); return g; };
  S.oldHouse = (g, x, z, w, h, d, r) => { const k = ['#F4EAD8', '#EFE0C6', '#F8F2E6'][r() * 3 | 0], wood = ['#7A4A2A', '#2C7A78', '#8C5A32'][r() * 3 | 0]; g.box(x, 0, z, w, h, d, k); g.box(x, h, z, w + .5, .6, d + .5, TRIM); for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), L = f % 2 ? d : w, o = f % 2 ? w / 2 : d / 2; for (let y = 4; y < h - 3; y += 4.4) for (const t of [-L / 4, L / 4]) { g.box(x + t * c + (o + .5) * s, y, z - t * s + (o + .5) * c, 2.6, 3.1, 1.2, wood, a); g.box(x + t * c + (o + .5) * s, y + 3.1, z - t * s + (o + .5) * c, 3, .25, 1.6, '#5B2E1A', a); } g.arch(x + o * s, 0, z + o * c, 2.2, 3.2, a, wood); } };
  S.seaMosque = () => { const g = new GB(); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) g.cyl(i * 6, -8, j * 6, .7, .7, 9, 6, '#DADFDD'); g.box(0, 1, 0, 32, 1, 32, MARB); g.box(0, 2, 0, 22, 8, 22, '#FFFFFF'); for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2; for (const t of [-7, 0, 7]) g.arch(t * Math.cos(a) + 11 * Math.sin(a), 2, -t * Math.sin(a) + 11 * Math.cos(a), 4, 6, a, '#3F7F92'); } g.box(0, 10, 0, 22.6, .7, 22.6, '#E3E9E7'); g.cyl(0, 10.7, 0, 6.4, 6.2, 2, 14, '#FFFFFF'); g.dome(0, 12.7, 0, 6.3, 1.05, 16, '#4FA6B8'); g.crescent(0, 19.2, 0, 1.4); g.minaret(13, 13, 34, 1.3, '#FFFFFF', '#4FA6B8', 2); g.box(24, 1, 0, 22, .8, 5, MARB); return g; };
  S.palm = () => { const g = new GB(); for (let i = 0; i < 4; i++) g.cyl(i * .12, i * 1.5, 0, .32 - i * .04, .27 - i * .04, 1.5, 5, i % 2 ? '#8A6440' : '#77543A'); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, s = Math.sin(a), c = Math.cos(a), x = .42, y = 6, k = i % 2 ? '#3F8F4A' : '#57A84F'; const P = (d, h, w) => [x + s * d + c * w, y + h, c * d - s * w]; const A = P(0, 0, 0), B = P(1.5, .75, .5), C = P(1.5, .75, -.5), D = P(3.3, -.7, 0); g.tri(A, B, C, k); g.tri(B, D, C, k); g.tri(A, C, B, k); g.tri(B, C, D, k); } for (let i = 0; i < 3; i++) g.cyl(.42 + Math.sin(i * 2.1) * .42, 5.1, Math.cos(i * 2.1) * .42, .12, .27, .7, 5, '#9C4A1C'); return g; };
  S.tree = () => { const g = new GB(); g.cyl(0, 0, 0, .3, .2, 2.4, 5, '#7A5A3C'); g.dome(0, 3.4, 0, 1.9, .8, 7, '#4E9A4C', true); g.dome(.8, 4.2, .4, 1.3, .8, 6, '#6BB259', true); return g; };
  S.lamp = () => { const g = new GB(); g.cyl(0, 0, 0, .16, .1, 7.5, 5, '#8D9AA0'); g.box(.8, 7.4, 0, 1.8, .16, .4, '#8D9AA0'); return g; };
  S.lampGlow = () => { const g = new GB(); g.box(1.3, 7.25, 0, .8, .16, .36, '#FFE9B0'); return g; };
  S.rock = () => { const g = new GB(); g.dome(0, 0, 0, 1, .7, 6, '#A5764F'); g.dome(.7, 0, .4, .6, .8, 5, '#B98A5E'); return g; };
  S.shrub = () => { const g = new GB(); g.dome(0, 0, 0, .7, .8, 5, '#8A9A4E'); g.dome(.5, 0, .3, .5, .8, 5, '#9DAA5C'); return g; };
  S.camel = k => { const g = new GB(), a = k || '#C8924F', b = '#A87339'; for (const [x, z] of [[-.35, .9], [.35, .9], [-.35, -.9], [.35, -.9]]) { g.cyl(x, 0, z, .11, .16, 1.35, 5, b); g.box(x, 0, z + .05, .3, .14, .38, '#7A4F25'); } g.dome(0, 1.85, 0, .62, .95, 8, a, true); g.box(0, 1.35, 0, .85, .9, 2.1, a); g.dome(0, 2.1, -.1, .5, 1.5, 7, b, true); g.cyl(0, 1.9, 1.25, .3, .2, 1.2, 6, a, 0); g.box(0, 2.9, 1.65, .36, .42, .85, a); g.box(0, 2.85, 2.05, .3, .3, .3, b); g.box(-.17, 3.28, 1.35, .08, .2, .08, b); g.box(.17, 3.28, 1.35, .08, .2, .08, b); g.box(0, 2.25, .15, 1.1, .12, .9, '#C2352B'); return g; };
  S.date = () => { const g = new GB(); for (const [x, y, z] of [[0, 0, 0], [.22, .12, .1], [-.2, .1, -.08], [.05, .3, 0]]) g.dome(x, y, z, .2, 1.5, 6, y > .2 ? '#B5561F' : '#7E3412', true); g.box(.03, .55, 0, .06, .35, .06, '#5E8E3E'); return g; };
  S.cat = () => { const g = new GB(), k = '#E9A24B', d = '#B9742A'; g.dome(0, .42, 0, .3, .8, 8, k, true); g.box(0, .2, -.12, .42, .42, .75, k); for (const [x, z] of [[-.14, .2], [.14, .2], [-.14, -.4], [.14, -.4]]) g.cyl(x, 0, z, .06, .06, .26, 5, d); g.dome(0, .72, .32, .22, .95, 8, k, true); for (const s of [-1, 1]) g.cyl(s * .12, .87, .3, .07, .01, .16, 4, d); g.cyl(0, .45, -.5, .05, .04, .6, 5, d); return g; };
  S.bowl = () => { const g = new GB(); g.cyl(0, 0, 0, .22, .32, .16, 10, '#2C6EA6'); g.cyl(0, .12, 0, .28, .28, .01, 10, '#8FD6E8', 1); return g; };
  S.box = k => { const g = new GB(); g.box(0, 0, 0, .7, .45, .55, k || '#E4572E'); g.box(0, .45, 0, .76, .1, .6, '#F5B82E'); g.box(0, 0, 0, .12, .56, .58, '#FFF3D3'); return g; };
  S.bone = () => { const g = new GB(); g.quad([-.5, .1, .3], [.5, .1, .42], [.42, .14, -.35], [-.3, .14, -.25], '#F7F0DC'); g.quad([-.3, .13, -.25], [.42, .13, -.35], [.5, .09, .42], [-.5, .09, .3], '#E3D8BC'); for (let i = 0; i < 3; i++) g.box(0, .13, -.12 + i * .16, .55, .02, .04, '#5B2E1A'); g.dome(.55, .12, 0, .13, 1, 6, '#F7F0DC', true); return g; };
  S.pebble = () => { const g = new GB(); g.dome(0, .06, 0, .13, .75, 6, '#8C8375', true); return g; };

  /* paints and roof loads for the garage; index 0 of each is free */
  S.PAINT = [['সবুজাভ নীল', '#0FA3A3', '#0B6E74'], ['কমলা', '#F07F2E', '#B5541A'], ['লাল', '#D9402F', '#98261A'], ['হলুদ', '#F2BE2E', '#B98A14'], ['আকাশি', '#4FB4E8', '#2B7DAA'], ['সাদা', '#F6F3EA', '#C9C2B0'], ['গোলাপি', '#F08BA8', '#B9577A'], ['গাঢ় সবুজ', '#2E7D4F', '#1D5435']];
  S.TOPS = ['ব্যাগ', 'রমজানের লণ্ঠন', 'ছোট উট', 'বইয়ের গাদা', 'তাঁবু', 'ঘুড়ি'];
  const load = (g, t) => {
    if (t === 1) { for (const [x, z] of [[-.55, .3], [.55, .3], [0, -1.1]]) { g.box(x, 2.2, z, .46, .1, .46, '#8A5A12'); g.cyl(x, 2.3, z, .2, .24, .5, 6, '#FFD84D'); g.cyl(x, 2.8, z, .27, .04, .34, 6, '#D9402F'); g.crescent(x, 3.12, z, .28); } }
    else if (t === 2) { const c = S.camel('#E0A85A'), s = .5; for (let i = 0; i < c.p.length; i += 3) g.p.push(c.p[i] * s, c.p[i + 1] * s + 2.2, c.p[i + 2] * s - .5); g.c.push(...c.c); g.u.push(...c.u); }
    else if (t === 3) { ['#C2352B', '#2C6EA6', '#E9B44C', '#2E8B57', '#7A4A8C'].forEach((k, i) => { g.box((i % 2) * .12 - .06, 2.22 + i * .2, -.45, 1.2, .19, .9, k, i * .16); g.box((i % 2) * .12 - .02, 2.25 + i * .2, -.42, 1.22, .13, .86, '#FBF6E8', i * .16); }); }
    else if (t === 4) { g.cyl(0, 2.22, -.45, 1.15, .06, 1.15, 4, '#F3E3BF', 0, Math.PI / 4); g.arch(0, 2.22, .37, .6, .7, 0, '#8C5A32', .06); g.box(0, 3.3, -.45, .06, .5, .06, '#7A4A2A'); g.box(.22, 3.6, -.45, .4, .24, .03, '#D9402F'); }
    else if (t === 5) { const K = ['#D9402F', '#F2BE2E']; const P = [[0, 5.1, -1.6], [.95, 4.2, -1.6], [0, 3, -1.6], [-.95, 4.2, -1.6]], m = [0, 4.2, -1.45]; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; g.tri(a, m, b, K[i % 2]); g.tri(b, m, a, K[i % 2]); } g.box(0, 2.2, -1.6, .05, .9, .05, '#F6F3EA'); for (let i = 0; i < 3; i++) g.box((i % 2) * .16 - .08, 2.9 - i * .22, -1.72, .3, .12, .03, K[i % 2]); }
    else { g.box(-.2, 2.24, -.9, 1.1, .45, .8, '#C2562C'); g.box(.45, 2.24, -.1, .7, .36, .7, '#E9B44C'); g.box(-.35, 2.24, .2, .8, .3, .6, '#5B7F4B'); }
  };
  S.car = (paint, top) => {
    const G = new THREE.Group(), g = new GB(), [, k, d] = S.PAINT[paint || 0] || S.PAINT[0], w = '#24323A';
    g.box(0, .55, 0, 2.05, .75, 4.5, k); g.box(0, .45, 0, 2.12, .25, 4.6, '#2F3A40'); g.box(0, 1.3, -.45, 1.86, .8, 2.9, w); g.box(0, 2.08, -.45, 1.9, .14, 2.95, '#F8F4E8');
    for (const z of [.98, -.35, -1.86]) for (const x of [-.93, .93]) g.box(x, 1.3, z, .1, .8, .14, k);
    g.box(0, 1.22, 1.55, 1.9, .14, 1.35, d); g.box(-.7, .85, 2.27, .42, .28, .08, '#FFF3C4'); g.box(.7, .85, 2.27, .42, .28, .08, '#FFF3C4'); g.box(0, .8, 2.27, .8, .22, .06, '#1C262B');
    g.box(-.78, .9, -2.27, .32, .3, .08, '#E03A2F'); g.box(.78, .9, -2.27, .32, .3, .08, '#E03A2F'); g.box(0, .78, -2.28, .6, .22, .06, '#FFFFFF');
    load(g, top || 0); g.box(0, 2.19, -.45, 1.7, .05, 2.5, '#4A3A2E');
    G.add(g.mesh()); const wg = new GB(); wg.cyl(0, -.16, 0, .42, .42, .32, 12, '#23282B', 1); wg.cyl(0, .165, 0, .2, .2, .01, 8, '#D8DCDD', 1); const wl = [];
    for (const [x, z] of [[-.98, 1.42], [.98, 1.42], [-.98, -1.42], [.98, -1.42]]) { const h = new THREE.Group(), m = new THREE.Mesh(wg.geo(), NS.M.flat); m.rotation.z = x < 0 ? Math.PI / 2 : -Math.PI / 2; const sp = new THREE.Group(); sp.add(m); h.add(sp); h.position.set(x, .42, z); G.add(h); wl.push([h, sp]); }
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.2).rotateX(-Math.PI / 2), NS.M.shadow); sh.position.y = .1; sh.renderOrder = 2; G.add(sh); G.wheels = wl; return G;
  };
  S.traffic = k => { const g = new GB(); g.box(0, .4, 0, 1.9, .7, 4.2, k); g.box(0, 1.1, -.2, 1.65, .62, 2.2, '#26343B'); g.box(0, 1.72, -.2, 1.6, .08, 2, k); for (const [x, z] of [[-.85, 1.3], [.85, 1.3], [-.85, -1.3], [.85, -1.3]]) g.box(x, 0, z, .3, .7, .7, '#20262A'); g.box(-.6, .7, 2.1, .4, .2, .06, '#FFF3C4'); g.box(.6, .7, 2.1, .4, .2, .06, '#FFF3C4'); g.box(-.6, .7, -2.1, .4, .2, .06, '#E03A2F'); g.box(.6, .7, -2.1, .4, .2, .06, '#E03A2F'); return g.geo(); };

  /* jointed person: who = boy | girl | abbu; look = normal | ihram */
  NS.Person = class {
    constructor(who, look) { this.root = new THREE.Group(); this.who = who; this.t = 0; this.build(look || 'normal'); this.root.add(NS.blob(.42)); if (who === 'abbu') this.root.scale.setScalar(1.32); this.pose('stand', 1); }
    build(look) {
      if (this.hip) this.root.remove(this.hip); this.look = look; const who = this.who, skin = who === 'abbu' ? '#B27B52' : '#C68E62', ih = look !== 'normal', girl = who === 'girl';
      const top = girl ? (ih ? '#F1EEF6' : '#E8604C') : ih ? '#FFFFFF' : who === 'abbu' ? '#F2EBDD' : '#19A7A0', leg = girl ? (ih ? '#E4DFEC' : '#C94A3B') : ih ? '#F6F6F2' : who === 'abbu' ? '#E2D8C4' : '#F5F0E4', scarf = ih ? '#FFFFFF' : '#FFD166';
      const M = g => { const m = new THREE.Mesh(g.geo(), NS.M.flat); m.castShadow = true; return m; }, J = (p, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); p.add(o); return o; };
      const hip = this.hip = new THREE.Group(); this.root.add(hip); const tor = this.tor = J(hip, 0, 0, 0); let g = new GB();
      g.cyl(0, -.05, 0, .2, .17, .47, 8, top, 1); if (!girl && ih) { g.cyl(0, .0, 0, .205, .2, .06, 8, '#D9D4C6'); if (look === 'idtiba') { g.box(.13, .3, .02, .16, .13, .3, skin); } } if (!girl && !ih && who === 'boy') g.box(0, .02, .165, .16, .36, .03, '#F5F0E4'); if (!girl && !ih && who === 'boy') g.box(0, -.02, .17, .05, .4, .035, '#F2B632'); tor.add(M(g));
      const head = this.head = J(tor, 0, .44, 0); g = new GB(); g.cyl(0, -.04, 0, .06, .06, .1, 6, skin); g.dome(0, .2, 0, .17, 1.08, 10, skin, true);
      if (girl) { g.dome(0, .21, -.02, .2, 1.08, 10, scarf, true); g.dome(0, .19, .055, .145, 1.05, 10, skin, true); g.cyl(0, -.14, 0, .26, .13, .2, 8, scarf); }
      else if (ih) { g.dome(0, .235, -.02, .172, .95, 10, look === 'done' ? '#6A4A34' : '#2B201A'); } else { g.dome(0, .225, -.025, .175, 1, 10, '#2B201A'); g.cyl(0, .3, 0, .165, .14, .1, 10, '#FFFFFF', 1); } if (who === 'abbu') g.dome(0, .11, .07, .12, .95, 8, '#2B201A', true); head.add(M(g));
      this.arm = [-1, 1].map(s => { const sh = J(tor, s * .2, .36, 0), a = new GB(), bare = !girl && ih && (s === 1 && look === 'idtiba'); a.cyl(0, -.22, 0, .055, .07, .24, 6, bare ? skin : top, 1); sh.add(M(a)); const el = J(sh, 0, -.22, 0), b = new GB(); b.cyl(0, -.17, 0, .045, .055, .19, 6, ih && !girl ? skin : top, 1); b.dome(0, -.2, 0, .052, 1.1, 6, skin, true); el.add(M(b)); return [sh, el]; });
      this.leg = [-1, 1].map(s => { const th = J(hip, s * .09, 0, 0), a = new GB(); a.cyl(0, -.31, 0, .085, .11, .33, 6, leg, 1); th.add(M(a)); const kn = J(th, 0, -.3, 0), b = new GB(); b.cyl(0, -.27, 0, .07, .085, .28, 6, leg, 1); b.box(0, -.33, .04, .1, .07, .2, ih && !girl ? '#8C5A32' : '#5B2E1A'); kn.add(M(b)); return [th, kn]; });
      g = new GB(); if (girl) g.cyl(0, -.58, 0, .3, .19, .62, 9, leg); else if (ih) g.cyl(0, -.5, 0, .235, .2, .54, 9, '#FBFBF7'); else g.cyl(0, -.26, 0, .235, .2, .28, 9, top); this.skirt = M(g); hip.add(this.skirt);
      if (ih && !girl && look !== 'idtiba') { g = new GB(); g.cyl(0, .12, 0, .235, .16, .3, 8, '#FFFFFF'); tor.add(M(g)); } if (look === 'idtiba' && !girl) { g = new GB(); g.quad([-.21, .42, .1], [-.21, .05, .21], [.2, .05, .21], [.06, .34, .19], '#F3F0E6'); g.quad([.2, .05, -.21], [-.21, .05, -.21], [-.21, .42, -.1], [.06, .34, -.19], '#F3F0E6'); g.box(-.17, .32, 0, .16, .14, .3, '#FFFFFF'); tor.add(M(g)); }
      if (this.cur) this.pose(this.curName, 1);
    }
    pose(n, k) {
      const P = { stand: {}, takbir: { sh: -.35, shz: .5, el: -2.3 }, qiyam: { sh: -.25, shz: -.1, el: -1.75, elz: .85, hd: .3 }, ruku: { to: 1.5, sh: -1.35, el: 0, hd: -.1 }, sujud: { y: .36, to: 1.95, kn: 1.62, th: -.1, sh: -2.5, el: -1.05, hd: -.2, shz: .16 }, sit: { y: .17, to: .1, th: -1.62, kn: 2.85, sh: -.6, el: -.45, hd: .25 }, salamR: { y: .17, to: .1, th: -1.62, kn: 2.85, sh: -.6, el: -.45, hy: -1.1 }, salamL: { y: .17, to: .1, th: -1.62, kn: 2.85, sh: -.6, el: -.45, hy: 1.1 }, dua: { sh: -.75, el: -1.55, shz: .02, hd: .1 }, point: { sh: -.1, el: -.1, one: -1.5 }, drink: { sh: -.2, el: -.2, one: -1.05, one2: -1.9, hd: -.15 }, bend: { to: 1.1, sh: -1.1, th: -.2, kn: .4, hd: 0 } }[n] || {};
      this.curName = n; const T = { y: P.y || .64, to: P.to || 0, th: P.th || 0, kn: P.kn || 0, sh: P.sh || 0, shz: P.shz || .08, el: P.el || -.12, elz: P.elz || 0, hd: P.hd || 0, hy: P.hy || 0, one: P.one, one2: P.one2 }; this.tar = T; if (!this.cur || k === 1) this.cur = Object.assign({}, T); this.set(this.cur, 0);
    }
    set(c, sw) {
      this.hip.position.y = c.y; this.tor.rotation.x = c.to; this.head.rotation.set(c.hd, c.hy, 0);
      for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, w = sw * s; this.arm[i][0].rotation.set((i === 0 && this.tar.one != null ? c.one : c.sh) - w * .7, 0, s * c.shz); this.arm[i][1].rotation.set(i === 0 && this.tar.one2 != null ? this.tar.one2 : c.el, 0, -s * c.elz); this.leg[i][0].rotation.x = c.th + w * .75; this.leg[i][1].rotation.x = c.kn + Math.max(0, -w) * .8; }
      this.skirt.visible = c.y > .55; this.skirt.rotation.x = 0;
    }
    update(dt, speed, run) { const c = this.cur, T = this.tar, k = 1 - Math.exp(-dt * 7); for (const n in T) if (T[n] != null) c[n] = (c[n] == null ? 0 : c[n]) + (T[n] - (c[n] || 0)) * k; this.t += dt * (3 + speed * 1.7); const sw = speed > .2 && this.curName === 'stand' ? Math.sin(this.t) * Math.min(1, .35 + speed * .1) : 0; this.set(c, sw); this.rn = (this.rn || 0) + ((run && sw ? 1 : 0) - (this.rn || 0)) * k; if (this.rn > .02) { this.tor.rotation.x += .22 * this.rn; for (const a of this.arm) a[1].rotation.x -= 1.25 * this.rn; } if (sw) this.hip.position.y += Math.abs(Math.cos(this.t)) * .035; }
  };
})();
