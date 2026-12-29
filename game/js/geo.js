/* Small geometry builder: everything in the game is made here from code (no outside models). */
(function () {
  const C = {}; const col = h => C[h] || (C[h] = new THREE.Color(h));
  class GB {
    constructor() { this.p = []; this.c = []; this.u = []; }
    tri(a, b, c, k, ua, ub, uc) {
      const q = col(k);
      this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      for (let i = 0; i < 3; i++) this.c.push(q.r, q.g, q.b);
      if (ua) this.u.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]); else this.u.push(.02, .02, .02, .02, .02, .02);
    }
    quad(a, b, c, d, k, uv) { // counter-clockwise seen from the front
      if (uv) { this.tri(a, b, c, k, uv[0], uv[1], uv[2]); this.tri(a, c, d, k, uv[0], uv[2], uv[3]); }
      else { this.tri(a, b, c, k); this.tri(a, c, d, k); }
    }
    box(x, y, z, w, h, d, k, ry, tile, top) { // y is the bottom
      const s = Math.sin(ry || 0), c = Math.cos(ry || 0), W = w / 2, D = d / 2;
      const P = (a, b, e) => [x + a * c + e * s, y + b, z - a * s + e * c];
      const v = [P(-W, 0, D), P(W, 0, D), P(W, h, D), P(-W, h, D), P(-W, 0, -D), P(W, 0, -D), P(W, h, -D), P(-W, h, -D)];
      const uv = L => tile ? [[0, 0], [Math.max(1, Math.round(L / tile[0])), 0], [Math.max(1, Math.round(L / tile[0])), Math.max(1, Math.round(h / tile[1]))], [0, Math.max(1, Math.round(h / tile[1]))]] : 0;
      this.quad(v[0], v[1], v[2], v[3], k, uv(w)); this.quad(v[5], v[4], v[7], v[6], k, uv(w));
      this.quad(v[1], v[5], v[6], v[2], k, uv(d)); this.quad(v[4], v[0], v[3], v[7], k, uv(d));
      this.quad(v[3], v[2], v[6], v[7], top || k); return this;
    }
    cyl(x, y, z, r0, r1, h, n, k, cap, rot) {
      for (let i = 0; i < n; i++) {
        const a = (rot || 0) + i / n * 6.28318, b = (rot || 0) + (i + 1) / n * 6.28318;
        const A = [x + Math.sin(a) * r0, y, z + Math.cos(a) * r0], B = [x + Math.sin(b) * r0, y, z + Math.cos(b) * r0];
        const D = [x + Math.sin(a) * r1, y + h, z + Math.cos(a) * r1], E = [x + Math.sin(b) * r1, y + h, z + Math.cos(b) * r1];
        if (r1 > .001) this.quad(A, B, E, D, k); else this.tri(A, B, [x, y + h, z], k);
        if (cap && r1 > .001) this.tri(D, E, [x, y + h, z], k);
      } return this;
    }
    dome(x, y, z, r, hs, n, k, full) {
      const m = full ? 6 : 4, a0 = full ? -Math.PI / 2 : 0;
      for (let j = 0; j < m; j++) {
        const a = a0 + (Math.PI / 2 - a0) * j / m, b = a0 + (Math.PI / 2 - a0) * (j + 1) / m;
        const ra = Math.cos(a) * r, rb = Math.cos(b) * r, ya = y + Math.sin(a) * r * hs, yb = y + Math.sin(b) * r * hs;
        for (let i = 0; i < n; i++) {
          const s = i / n * 6.28318, t = (i + 1) / n * 6.28318;
          const A = [x + Math.sin(s) * ra, ya, z + Math.cos(s) * ra], B = [x + Math.sin(t) * ra, ya, z + Math.cos(t) * ra];
          const D = [x + Math.sin(s) * rb, yb, z + Math.cos(s) * rb], E = [x + Math.sin(t) * rb, yb, z + Math.cos(t) * rb];
          if (j === m - 1) this.tri(A, B, [x, yb, z], k); else if (full && j === 0) this.tri(A, E, D, k); else this.quad(A, B, E, D, k);
        }
      } return this;
    }
    arch(x, y, z, w, h, ry, k, off) { // pointed arch shape lying on a wall that faces direction ry
      const s = Math.sin(ry), c = Math.cos(ry), o = off == null ? .06 : off, W = w / 2, sh = h - W * 1.1;
      const P = (a, b) => [x + a * c + o * s, y + b, z - a * s + o * c];
      this.quad(P(-W, 0), P(W, 0), P(W, sh), P(-W, sh), k);
      const top = P(0, h), L = [P(-W, sh), P(-W * .82, sh + W * .55), top], R = [P(W, sh), P(W * .82, sh + W * .55), top], m = P(0, sh);
      this.tri(m, R[0], R[1], k); this.tri(m, R[1], top, k); this.tri(m, top, L[1], k); this.tri(m, L[1], L[0], k); return this;
    }
    flat(x0, z0, x1, z1, y, k, uv) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], k, uv); return this; }
    crescent(x, y, z, s) { // gold finial with a small crescent
      const k = '#F2B632'; this.cyl(x, y, z, .08 * s, .05 * s, 1.1 * s, 5, k);
      this.dome(x, y + .35 * s, z, .2 * s, 1, 6, k, true);
      for (let i = 0; i < 8; i++) {
        const a = -0.9 + i / 8 * 4.9, b = -0.9 + (i + 1) / 8 * 4.9, R = .5 * s, cy = y + 1.65 * s;
        const th = t => .2 * s * Math.sin((t + .9) / 4.9 * Math.PI) + .01, f = (t, r) => [x + Math.sin(t + 1.55 + .8) * r, cy + Math.cos(t + 1.55 + .8) * r, z];
        const q = [f(a, R - th(a)), f(b, R - th(b)), f(b, R), f(a, R)];
        this.quad(q[0], q[1], q[2], q[3], k); this.quad(q[3], q[2], q[1], q[0], k);
      } return this;
    }
    minaret(x, z, h, r, k, trim, y) {
      const Y = y || 0; trim = trim || '#CDB58B';
      this.box(x, Y, z, r * 2.4, h * .26, r * 2.4, k); this.cyl(x, Y + h * .26, z, r * 1.1, r, h * .28, 8, k);
      this.cyl(x, Y + h * .54, z, r * 1.2, r * 1.6, h * .02, 8, trim, 1); this.cyl(x, Y + h * .56, z, r * 1.6, r * 1.6, h * .015, 8, trim, 1);
      this.cyl(x, Y + h * .57, z, r * .8, r * .72, h * .2, 8, k); this.cyl(x, Y + h * .77, z, r * .85, r * 1.25, h * .02, 8, trim, 1);
      this.cyl(x, Y + h * .79, z, r * .55, r * .5, h * .1, 8, k); this.dome(x, Y + h * .89, z, r * .68, 1.7, 8, trim);
      this.crescent(x, Y + h * .89 + r * 1.1, z, Math.max(.7, r * .7)); return this;
    }
    add(o, x, y, z, ry, s) { // copy another builder in
      const S = Math.sin(ry || 0), Q = Math.cos(ry || 0); s = s || 1;
      for (let i = 0; i < o.p.length; i += 3) { const a = o.p[i] * s, e = o.p[i + 2] * s; this.p.push(x + a * Q + e * S, y + o.p[i + 1] * s, z - a * S + e * Q); }
      for (const v of o.c) this.c.push(v); for (const v of o.u) this.u.push(v); return this;
    }
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
    }
    mesh(mat, sh) { const m = new THREE.Mesh(this.geo(), mat || NS.M.flat); m.castShadow = sh !== 0; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); return m; }
  }
  NS.GB = GB; NS.col = col;
  NS.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* a computer screen: sharper picture, roads and shadows */
  NS.big = matchMedia('(hover:hover) and (pointer:fine)').matches && Math.min(screen.width, screen.height) >= 700;
  NS.canvasTex = (w, h, draw, rep) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = NS.big ? 16 : 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  NS.initMaterials = () => {
    const facade = NS.canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe6d8'; g.fillRect(0, h - 10, w, 10);
      for (const x of [64, 192]) {
        g.fillStyle = '#d8cbb6'; g.beginPath(); g.moveTo(x - 38, 214); g.lineTo(x - 38, 92); g.quadraticCurveTo(x - 36, 52, x, 34); g.quadraticCurveTo(x + 36, 52, x + 38, 92); g.lineTo(x + 38, 214); g.fill();
        g.fillStyle = '#4b6473'; g.beginPath(); g.moveTo(x - 27, 206); g.lineTo(x - 27, 96); g.quadraticCurveTo(x - 25, 66, x, 52); g.quadraticCurveTo(x + 25, 66, x + 27, 96); g.lineTo(x + 27, 206); g.fill();
        g.fillStyle = '#7f9aa6'; g.beginPath(); g.moveTo(x - 27, 150); g.lineTo(x + 6, 62); g.lineTo(x + 20, 76); g.lineTo(x - 27, 200); g.fill();
        g.strokeStyle = '#d8cbb6'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 52); g.lineTo(x, 206); g.moveTo(x - 27, 120); g.lineTo(x + 27, 120); g.stroke();
      }
    }, 1);
    const glow = NS.canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      for (const x of [64, 192]) { g.fillStyle = x < 100 ? '#ffc766' : '#6b4a18'; g.fillRect(x - 25, 70, 50, 134); }
    }, 1);
    const road = NS.canvasTex(128, 256, (g, w, h) => {
      g.fillStyle = '#54575c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { const v = 70 + Math.random() * 40 | 0; g.fillStyle = `rgba(${v},${v},${v + 4},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      g.fillStyle = '#f4f1e6'; g.fillRect(5, 0, 3, h); g.fillRect(w - 8, 0, 3, h); g.fillStyle = '#f7c02e'; g.fillRect(w / 2 - 2, 0, 4, h * .55);
    }, 1);
    /* wet: roads get darker and pick up the colour of the sky at a low angle */
    NS.WET = { uWet: { value: 0 }, uSky: { value: new THREE.Color('#FF9A56') } };
    const wet = m => { m.onBeforeCompile = s => { s.uniforms.uWet = NS.WET.uWet; s.uniforms.uSky = NS.WET.uSky; s.fragmentShader = 'uniform float uWet;uniform vec3 uSky;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float fw=pow(1.-clamp(dot(normalize(vViewPosition),normalize(normal)),0.,1.),3.);outgoingLight=mix(outgoingLight*(1.-.5*uWet),uSky,fw*uWet*.8);\n#include <opaque_fragment>'); }; return m; };
    const L = o => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true, flatShading: true }, o));
    NS.M = {
      flat: L({}), two: L({ side: THREE.DoubleSide }), facade: L({ map: facade, emissiveMap: glow, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 }),
      road: wet(new THREE.MeshLambertMaterial({ map: road, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })),
      street: wet(L({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })),
      lamp: new THREE.MeshBasicMaterial({ vertexColors: true }),
      shadow: new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
    };
  };
  NS.blob = r => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 18).rotateX(-Math.PI / 2), NS.M.shadow); m.position.y = .08; m.renderOrder = 2; return m; };
  NS.inst = (geo, mat, list, shadow) => { // list of [x,y,z,ry,s]
    const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D();
    list.forEach((e, i) => { o.position.set(e[0], e[1], e[2]); o.rotation.set(0, e[3] || 0, 0); o.scale.setScalar(e[4] || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = !!shadow; m.computeBoundingSphere(); return m;
  };
  /* sky dome with sun, stars; one per scene */
  NS.makeSky = R => {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 1, 0) }, sc: { value: new THREE.Color() }, st: { value: 0 }, m: { value: new THREE.Color() }, k: { value: 0 } },
      vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 a,b,sun,sc,m;uniform float st,k;varying vec3 v;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
        void main(){vec3 d=normalize(v);float y=clamp(d.y,0.,1.);vec3 c=mix(b,a,pow(y,.55));float q=(y-.16)/.15;c=mix(c,m,k*exp(-q*q));float s=max(dot(d,sun),0.);c+=sc*(pow(s,900.)*2.+pow(s,60.)*.35+pow(s,8.)*.18);
        vec3 g=floor(d*90.);float r=h(g);vec3 f=fract(d*90.)-.5;if(r>.985&&d.y>.05)c+=st*smoothstep(.22,.0,length(f))*(.5+r*.5);gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }`
    });
    const s = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 16), m); s.frustumCulled = false; s.renderOrder = -1; return s;
  };
  /* time of day: 0 morning, 1 noon, 2 late afternoon, 3 maghrib, 4 night */
  /* the Haram keeps this quiet light; the open world has its own, warmer table below */
  const CALM = [
    { a: '#3E9BD6', b: '#FFE3B8', sc: '#FFD890', st: 0, li: 2.3, lc: '#FFE6BF', hs: '#CFE8FF', hg: '#C99A62', hi: 1.75, dir: [.55, .5, -.45], glow: 0 },
    { a: '#1F86D0', b: '#D9EEF7', sc: '#FFF3CF', st: 0, li: 2.5, lc: '#FFF6E3', hs: '#DDF1FF', hg: '#D6AE74', hi: 1.8, dir: [.3, .9, .25], glow: 0 },
    { a: '#3C8CC4', b: '#FFD49A', sc: '#FFC25E', st: 0, li: 2.5, lc: '#FFD9A0', hs: '#D3E4F2', hg: '#C98F56', hi: 1.4, dir: [-.7, .42, .2], glow: .1 },
    { a: '#3A3F86', b: '#FF9A5A', sc: '#FF9E45', st: .25, li: 1.5, lc: '#FFB27A', hs: '#A9A0D6', hg: '#B06A4A', hi: 1.3, dir: [-.85, .14, .3], glow: .7 },
    { a: '#0B1640', b: '#33457F', sc: '#000000', st: 1, li: .9, lc: '#B9CBFF', hs: '#7C93D8', hg: '#4A4560', hi: 1.35, dir: [.4, .7, .4], glow: 1 }
  ];
  const TOD = [
    { a: '#4C8FD6', m: '#FFC9A8', b: '#FFDDB0', sc: '#FFD890', st: 0, li: 2.4, lc: '#FFE0B4', hs: '#D4DEFF', hg: '#C99A62', hi: 1.7, dir: [.55, .5, -.45], glow: 0, k: .3 },
    { a: '#2B7FD0', m: '#A9D4F2', b: '#E2EEF2', sc: '#FFF3CF', st: 0, li: 2.5, lc: '#FFF4DE', hs: '#DDF1FF', hg: '#D6AE74', hi: 1.75, dir: [.3, .9, .25], glow: 0, k: .3 },
    { a: '#4A63B8', m: '#F7A08C', b: '#FFC583', sc: '#FFB75A', st: 0, li: 2.6, lc: '#FFC88C', hs: '#D9C6EE', hg: '#C9805A', hi: 1.35, dir: [-.78, .34, .22], glow: .15, k: .7 },
    { a: '#2C1F6B', m: '#E2558F', b: '#FF9A56', sc: '#FF7A3C', st: .3, li: 1.75, lc: '#FF9E74', hs: '#B58FDC', hg: '#A85A62', hi: 1.3, dir: [-.88, .1, .3], glow: .85, k: .95 },
    { a: '#0D0A2C', m: '#3A2370', b: '#4B2F7C', sc: '#000000', st: 1, li: .85, lc: '#B4B6FF', hs: '#8C84E0', hg: '#4C3A66', hi: 1.35, dir: [.4, .7, .4], glow: 1, k: .8 }
  ];
  NS.applyTOD = (t, sc) => { const T = sc.calm ? CALM : TOD;
    t = Math.max(0, Math.min(4, t)); const i = Math.min(3, Math.floor(t)), f = t - i, A = T[i], B = T[i + 1], mix = k => col(A[k]).clone().lerp(col(B[k]), f), n = k => A[k] + (B[k] - A[k]) * f;
    const u = sc.sky.material.uniforms; u.a.value.copy(mix('a')); u.b.value.copy(mix('b')); u.sc.value.copy(mix('sc')); u.st.value = n('st'); if (sc.calm) u.k.value = 0; else { u.k.value = n('k'); u.m.value.copy(mix('m')); }
    const d = new THREE.Vector3(...[0, 1, 2].map(j => A.dir[j] + (B.dir[j] - A.dir[j]) * f)).normalize(); u.sun.value.copy(d); sc.sunDir = d;
    sc.sun.color.copy(mix('lc')); sc.sun.intensity = n('li'); sc.hemi.color.copy(mix('hs')); sc.hemi.groundColor.copy(mix('hg')); sc.hemi.intensity = n('hi');
    if (sc.scene.fog) sc.scene.fog.color.copy(mix('b')); NS.M.facade.emissiveIntensity = n('glow') * .9; sc.night = n('glow');
  };
  NS.makeScene = (near, far) => {
    const o = { scene: new THREE.Scene() }; o.scene.fog = new THREE.Fog('#fff', near, far); o.sky = NS.makeSky(far * 1.25); o.scene.add(o.sky);
    o.hemi = new THREE.HemisphereLight('#fff', '#aaa', 1); o.sun = new THREE.DirectionalLight('#fff', 1); o.scene.add(o.hemi, o.sun, o.sun.target);
    const c = o.sun.shadow; c.mapSize.set(NS.big ? 2048 : 1024, NS.big ? 2048 : 1024); c.camera.left = c.camera.bottom = -55; c.camera.right = c.camera.top = 55; c.camera.near = 1; c.camera.far = 260; c.bias = -.0006; c.normalBias = .4; return o;
  };
})();
