/* All WebGL for the portfolio: hero medallion, skills globe, project models, server rack.
   Every scene is optional: if WebGL is missing, the page keeps its photo and SVG drawings. */
if (window.THREE) try {
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const col = h => new THREE.Color(h).convertSRGBToLinear();

/* ---------- studio light, reflected by every metal surface ---------- */
const studio = r => {
  const s = new THREE.Scene(), m = (c, k) => new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide });
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), m(0x6b2a35, .55)));
  for (const [x, y, z, w, h, c, k] of [[0, 14, 4, 16, 7, 0xffffff, 7], [-14, 3, 6, 5, 14, 0xffe3b0, 5], [14, 1, 7, 4, 12, 0xffffff, 4], [0, -13, 5, 18, 5, 0xf2a922, 1.6], [4, 6, 16, 5, 3, 0xffffff, 5]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m(c, k)); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p);
  }
  const g = new THREE.PMREMGenerator(r), t = g.fromScene(s, .03).texture; g.dispose(); return t;
};
const setup = r => { r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; };
const tex = (n, m, draw) => { const c = document.createElement('canvas'); c.width = n; c.height = m; const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; draw(c.getContext('2d'), t); return t; };
const logo = (k, n = 192) => tex(n, n, (g, t) => { const i = new Image; i.onload = () => { const a = i.width || n, b = i.height || n, r = Math.min(n / a, n / b); g.drawImage(i, (n - a * r) / 2, (n - b * r) / 2, a * r, b * r); t.needsUpdate = true; if (still) redraw(); }; i.src = ICONS[k]; });
const round = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
/* rounded slab, thick along z, centred */
const slab = (w, h, d, r, b = .03) => { const g = new THREE.ExtrudeGeometry(round(w - 2 * b, h - 2 * b, r), { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -d / 2 + b); return g; };
const redraws = [], redraw = () => redraws.forEach(f => f());
const tileGeo = slab(.74, .74, .22, .15, .04), faceGeo = new THREE.PlaneGeometry(.5, .5);

/* ================= hero ================= */
{
  const el = document.getElementById('stage'), tip = document.getElementById('tip');
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); setup(R);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, .1, 100); sc.environment = studio(R);
  const sun = new THREE.DirectionalLight(0xfff0d8, 1.1); sun.position.set(-4, 6, 8); sc.add(sun);
  const spark = new THREE.PointLight(0xffc04a, 2.2, 9); sc.add(spark);
  const world = new THREE.Group(); sc.add(world);
  const gold = new THREE.MeshStandardMaterial({ color: col(0xf0aa35), metalness: 1, roughness: .2 }), rose = new THREE.MeshStandardMaterial({ color: col(0xd8405f), metalness: .55, roughness: .22 });
  const enamel = new THREE.MeshPhysicalMaterial({ color: col(0xfff8ec), roughness: .28, clearcoat: 1, clearcoatRoughness: .08 });
  const glow = (s, c, o) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col(c), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); p.scale.set(s, s, 1); return p; };
  const glowTex = tex(128, 128, g => { const a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, '#fff'); a.addColorStop(.25, 'rgba(255,255,255,.45)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); });
  const halo = glow(8.6, 0xd8405f, .5); halo.position.z = -1.4; world.add(halo);

  /* medallion: coin, jewelled bezel, counter-turning crown */
  const med = new THREE.Group(); world.add(med);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, .34, 90), gold); disc.rotation.x = PI / 2; med.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.56, .11, 24, 120), gold); rim.position.z = .17; med.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.48, 80), new THREE.MeshBasicMaterial({ map: logo('me', 512), toneMapped: false })); face.position.z = .18; med.add(face);
  const crown = new THREE.Group(); med.add(crown); crown.position.z = .05;
  crown.add(new THREE.Mesh(new THREE.TorusGeometry(1.79, .05, 14, 120), gold));
  const gem = new THREE.OctahedronGeometry(.085), bead = new THREE.SphereGeometry(.05, 14, 10);
  for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2, m = new THREE.Mesh(i % 2 ? bead : gem, i % 2 ? gold : rose); m.position.set(cos(a) * 1.93, sin(a) * 1.93, 0); m.rotation.z = a; if (!(i % 2)) m.scale.set(1.35, .8, 1); crown.add(m); }

  /* orbits, tiles and comets */
  const names = { laravel: 'Laravel', php: 'PHP', python: 'Python', next: 'Next.js', react: 'React', mysql: 'MySQL', node: 'Node.js', js: 'JavaScript', html: 'HTML', css: 'CSS', tailwind: 'Tailwind CSS', bootstrap: 'Bootstrap', aws: 'AWS EC2', linux: 'Linux', git: 'Git', firebase: 'Firebase', stripe: 'Stripe' };
  const tiles = [], comets = [], pick = [];
  for (const o of [{ r: 2.62, e: [.62, 0, .5], v: .2, k: ['laravel', 'php', 'python', 'next', 'react', 'mysql', 'node'] }, { r: 3.4, e: [.56, .28, -.5], v: -.15, k: ['js', 'html', 'css', 'tailwind', 'bootstrap', 'aws', 'linux', 'git', 'firebase', 'stripe'] }]) {
    const e = new THREE.Euler(...o.e), ring = new THREE.Mesh(new THREE.TorusGeometry(o.r, .022, 10, 180), gold); ring.rotation.copy(e); world.add(ring);
    o.k.forEach((k, i) => { const h = new THREE.Group(), b = new THREE.Mesh(tileGeo, enamel), p = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: logo(k), transparent: true, toneMapped: false })), q = new THREE.Mesh(faceGeo, p.material); p.position.z = .116; q.position.z = -.116; q.rotation.y = PI; h.add(b, p, q); world.add(h); b.userData.t = { h, e, o, i, a: i / o.k.length * PI * 2, k, up: 0, spin: 0 }; tiles.push(b.userData.t); pick.push(b); });
    for (let j = 0; j < 2; j++) { const tail = []; for (let i = 0; i < 16; i++) { const g = glow(.42 * (1 - i / 17), 0xffc45a, .8 * (1 - i / 16)); world.add(g); tail.push(g); } comets.push({ tail, e, r: o.r, a: j * PI, v: -o.v * 5 }); }
  }
  /* gold dust in three depths */
  const N = 320, dp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { dp[i * 3] = (Math.random() - .5) * 13; dp[i * 3 + 1] = (Math.random() - .5) * 11; dp[i * 3 + 2] = (Math.random() - .5) * 9; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: glowTex, color: col(0xffcf73), size: .13, transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending })); sc.add(dust);

  let T = 0, ry = 0, rx = 0, ty = 0, tx = 0, drag = null, seen = true, last = 0, hot = null, base = 12, moved = 0;
  const v = new THREE.Vector3(), mouse = new THREE.Vector2(9, 9), ray = new THREE.Raycaster();
  const frame = dt => {
    T += dt; ry += (ty - ry) * .07; rx += (tx - rx) * .07;
    const away = Math.min(1, scrollY / (el.clientHeight || 1)), born = still ? 1 : 1 - Math.pow(1 - Math.min(1, T / 2.2), 4);
    world.rotation.set(rx + away * .7, ry + away * .5, 0); cam.position.z = base + (1 - born) * 5 - away * 2;
    med.rotation.set(-rx * .5, sin(T * .6) * .26 - ry * .7 + (1 - born) * PI * 4, 0); med.position.y = sin(T * .9) * .06; crown.rotation.z = -T * .16; halo.material.opacity = .42 + sin(T * 1.3) * .1;
    for (const t of tiles) {
      const a = t.a + T * t.o.v + (1 - born) * 5; v.set(cos(a) * t.o.r, sin(a) * t.o.r, 0).multiplyScalar(1 + (1 - born) * 1.6).applyEuler(t.e);
      t.up += ((t === hot) - t.up) * .14; t.spin *= .95; t.h.position.copy(v); t.h.position.z += t.up * .7; t.h.scale.setScalar(.2 + born * .8 + t.up * .3);
      t.h.rotation.set(-rx + sin(T + t.i) * .16 * (1 - t.up), -ry + sin(T * .8 + t.i * 1.7) * .5 * (1 - t.up) + t.spin, 0);
    }
    for (const c of comets) c.tail.forEach((g, i) => { const a = c.a + T * c.v - i * .035 * Math.sign(c.v); g.position.set(cos(a) * c.r, sin(a) * c.r, 0).applyEuler(c.e); });
    spark.position.copy(comets[0].tail[0].position); dust.rotation.set(rx * .4, T * .035 + ry * .4, 0);
    if (!drag && mouse.x < 2) { ray.setFromCamera(mouse, cam); const x = ray.intersectObjects(pick)[0]; hot = x ? x.object.userData.t : null; }
    R.domElement.style.cursor = drag ? 'grabbing' : hot ? 'pointer' : 'grab';
    if (hot) { hot.h.getWorldPosition(v).project(cam); tip.textContent = names[hot.k]; tip.style.transform = `translate(-50%,0) translate(${(v.x + 1) / 2 * el.clientWidth}px,${(1 - v.y) / 2 * el.clientHeight + 52}px)`; }
    tip.style.opacity = hot ? 1 : 0; R.render(sc, cam);
  };
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; base = Math.max(12.6, 12.6 / Math.min(1, w / h)); cam.updateProjectionMatrix(); frame(0); };
  el.prepend(R.domElement); el.classList.add('on'); R.domElement.setAttribute('role', 'img'); R.domElement.setAttribute('aria-label', 'Portrait of Arjun L in a gold medallion with technology logos orbiting it');
  const ro = new ResizeObserver(size); ro.observe(el); const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); io.observe(el);
  const aim = e => { const b = el.getBoundingClientRect(); mouse.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); };
  el.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, ty, tx]; moved = 0; aim(e); });
  el.addEventListener('pointerleave', () => { mouse.x = 9; hot = null; });
  addEventListener('pointercancel', () => { drag = null; });
  addEventListener('pointerup', () => { if (drag && moved < 6 && !still) { ray.setFromCamera(mouse, cam); const x = ray.intersectObjects(pick)[0]; if (x) { hot = x.object.userData.t; hot.spin = PI * 4; } } drag = null; });
  addEventListener('pointermove', e => { if (el.contains(e.target)) aim(e); if (drag) { moved = Math.hypot(e.clientX - drag[0], e.clientY - drag[1]); ty = drag[2] + (e.clientX - drag[0]) * .008; tx = Math.max(-.8, Math.min(.8, drag[3] + (e.clientY - drag[1]) * .005)); if (still) { ry = ty; rx = tx; frame(0); } } else if (e.pointerType === 'mouse' && !still && seen) { ty = (e.clientX / innerWidth - .5) * .6; tx = (e.clientY / innerHeight - .5) * .4; } });
  redraws.push(() => frame(0));
  if (!still) requestAnimationFrame(function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; if (seen && !document.hidden) frame(dt); requestAnimationFrame(loop); });
}

/* ================= models: one renderer paints every panel ================= */
{
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true }), PR = Math.min(devicePixelRatio, 1.75); setup(R); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setScissorTest(true);
  const env = studio(R), mats = {};
  const M = (c, k = {}) => { const id = c + JSON.stringify(k); return mats[id] || (mats[id] = new THREE.MeshStandardMaterial({ color: col(c), roughness: .55, metalness: 0, envMapIntensity: .38, ...k })); };
  const GOLD = { metalness: 1, roughness: .24, envMapIntensity: 1.1 }, W = 0xfff4de, RED = 0xd93a5e, YEL = 0xf2a922, TEAL = 0x14807f, DARK = 0x2a0512;
  const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const box = (g, w, h, d, m, x, y, z) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z);
  const plate = (g, w, d, h, m, r = .6) => { const o = add(g, slab(w, d, h, r, .06), m, 0, -h / 2, 0); o.rotation.x = -PI / 2; return o; };
  const flat = (g, w, d, m, x, z, y = .012) => { const o = add(g, new THREE.PlaneGeometry(w, d), m, x, y, z); o.rotation.x = -PI / 2; o.castShadow = false; return o; };
  const tree = (g, x, z, s = 1) => { add(g, new THREE.CylinderGeometry(.07, .1, .5, 8), M(0x6b3b20), x, .25, z); for (const [y, r] of [[.75, .46], [1.15, .34]]) add(g, new THREE.IcosahedronGeometry(r * s, 1), M(0x3a9b6a, { flatShading: true }), x, y, z); };
  const check = (g, s, m, x, y, z) => { const c = new THREE.CatmullRomCurve3([[-.42, 0], [-.12, -.32], [.46, .36]].map(p => new THREE.Vector3(p[0] * s, p[1] * s, 0)), false, 'catmullrom', .01); return add(g, new THREE.TubeGeometry(c, 40, .1 * s, 10), m, x, y, z); };
  const badge = t => tex(128, 128, g => { g.fillStyle = '#fff8ea'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#7d1532'; g.font = '700 78px Figtree,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (t === 'v') { g.strokeStyle = '#14807f'; g.lineWidth = 17; g.beginPath(); g.moveTo(32, 66); g.lineTo(56, 90); g.lineTo(98, 40); g.stroke(); } else g.fillText(t, 64, 69); });
  const pin = (g, c, t, x, y, z) => { const p = new THREE.Group(); g.add(p); p.position.set(x, y, z); const b = add(p, new THREE.CylinderGeometry(.52, .52, .24, 40), M(c, { roughness: .25 }), 0, 1.02, 0); b.rotation.x = PI / 2; const n = add(p, new THREE.ConeGeometry(.36, .78, 32), M(c, { roughness: .25 }), 0, .36, 0); n.rotation.x = PI; n.scale.z = .5; for (const s of [1, -1]) { const f = add(p, new THREE.CircleGeometry(.38, 36), new THREE.MeshBasicMaterial({ map: badge(t), toneMapped: false }), 0, 1.02, s * .126); f.rotation.y = s < 0 ? PI : 0; f.castShadow = false; } return p; };
  const shop = (g, c, x, z, turn = 0) => { const s = new THREE.Group(); g.add(s); s.position.set(x, 0, z); s.rotation.y = turn; box(s, 2, 1.35, 1.8, M(W), 0, 0, 0); box(s, 2.2, .22, 2, M(c), 0, 1.35, 0); box(s, 1.1, .3, .1, M(YEL, GOLD), 0, 1.5, .98); box(s, .5, .95, .06, M(0x4a1a2a), -.5, 0, .9); box(s, .8, .55, .06, M(0xffd98a, { emissive: col(0xffb52e), emissiveIntensity: .7 }), .4, .38, .9); for (let i = 0; i < 6; i++) { const a = box(s, .36, .07, .75, M(i % 2 ? W : c), -.9 + i * .36, 1.05, 1.2); a.rotation.x = .42; } return s; };
  const doc = (n, f) => tex(512, 700, g => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 512, 700); f(g); });
  const bars = (g, y, k, c, w = 400) => { g.fillStyle = c; for (let i = 0; i < k; i++) g.fillRect(56, y + i * 48, i % 3 === 2 ? w * .6 : w, 16); };

  const make = {
    warranty(g) {
      const base = add(g, new THREE.CylinderGeometry(3.7, 3.9, .5, 80), M(0x8c1d3f, { roughness: .3 }), 0, -.25, 0); base.receiveShadow = true; const r = add(g, new THREE.TorusGeometry(3.72, .07, 12, 120), M(YEL, GOLD), 0, 0, 0); r.rotation.x = PI / 2;
      const ph = new THREE.Group(); g.add(ph); ph.position.set(-1.25, 2.55, -.3); ph.rotation.set(-.12, .32, 0); add(ph, slab(2.5, 4.9, .3, .34, .06), M(DARK, { metalness: .8, roughness: .25 }));
      const ui = tex(512, 1010, c => { c.fillStyle = '#fdf4e4'; c.fillRect(0, 0, 512, 1010); c.fillStyle = '#14807f'; c.fillRect(0, 0, 512, 240); c.fillStyle = '#fff'; c.font = '700 50px Figtree,sans-serif'; c.fillText('My products', 44, 110); c.font = '500 32px Figtree,sans-serif'; c.fillText('Warranty tracker', 44, 168); ['#f2a922', '#d93a5e', '#14807f'].forEach((k, i) => { const y = 290 + i * 226; c.fillStyle = '#fff'; c.fillRect(36, y, 440, 190); c.fillStyle = k; c.fillRect(62, y + 30, 90, 90); c.fillStyle = '#4a1a2a'; c.fillRect(180, y + 38, 230, 20); c.fillStyle = '#d9bd8a'; c.fillRect(180, y + 78, 160, 15); c.fillStyle = '#eee0c6'; c.fillRect(62, y + 144, 388, 18); c.fillStyle = k; c.fillRect(62, y + 144, [300, 90, 220][i], 18); }); });
      const s = add(ph, new THREE.PlaneGeometry(2.24, 4.5), new THREE.MeshBasicMaterial({ map: ui, toneMapped: false }), 0, 0, .156); s.castShadow = false;
      const inv = new THREE.Group(); g.add(inv); const paper = doc('invoice', c => { c.fillStyle = '#7d1532'; c.font = '700 62px Figtree,sans-serif'; c.fillText('Invoice', 56, 104); c.fillStyle = '#f2a922'; c.fillRect(56, 136, 400, 8); bars(c, 190, 6, '#d6b9a0'); c.fillStyle = '#14807f'; c.fillRect(256, 560, 200, 54); }); add(inv, slab(2.15, 2.95, .06, .06, .015), M(0xfffaf0)); const f = add(inv, new THREE.PlaneGeometry(2.1, 2.88), new THREE.MeshBasicMaterial({ map: paper, toneMapped: false }), 0, 0, .034); f.castShadow = false;
      const beam = add(inv, new THREE.BoxGeometry(2.5, .05, .1), new THREE.MeshBasicMaterial({ color: 0xff2f55, toneMapped: false }), 0, 0, .1), veil = add(inv, new THREE.PlaneGeometry(2.3, .7), new THREE.MeshBasicMaterial({ color: 0xff2f55, transparent: true, opacity: .22, depthWrite: false }), 0, 0, .07); beam.castShadow = veil.castShadow = false;
      const sh = new THREE.Group(); g.add(sh); const p = new THREE.Shape(); p.moveTo(0, .95); p.quadraticCurveTo(.45, .68, .85, .68); p.quadraticCurveTo(.9, -.5, 0, -1); p.quadraticCurveTo(-.9, -.5, -.85, .68); p.quadraticCurveTo(-.45, .68, 0, .95); const e = new THREE.ExtrudeGeometry(p, { depth: .2, bevelSize: .09, bevelThickness: .09, bevelSegments: 5 }); e.translate(0, 0, -.1); add(sh, e, M(YEL, GOLD)); check(sh, 1, M(0x7d1532, { roughness: .3 }), 0, -.02, .24); check(sh, 1, M(0x7d1532, { roughness: .3 }), 0, -.02, -.24);
      return t => { ph.position.y = 2.6 + sin(t * .9) * .08; inv.position.set(1.35, 2.35 + sin(t * 1.1 + 1) * .14, 1.05); inv.rotation.set(-.08, -.3 + sin(t * .7) * .12, sin(t * .8) * .04); const y = sin(t * 1.7) * 1.3; beam.position.y = y; veil.position.y = y - Math.sign(cos(t * 1.7)) * .36; sh.position.set(1.7, 4.55 + sin(t * 1.4) * .12, -.2); sh.rotation.y = sin(t * .9) * .9; };
    },
    deals(g) {
      plate(g, 9, 9, .6, M(0x7cc7a8)); for (const a of [0, 1]) { const r = flat(g, 1.15, 8.9, M(0xfdf0d8), 0, 0, .012 + a * .004); r.rotation.z = a * PI / 2; }
      shop(g, RED, -2.6, -2.4); shop(g, YEL, 2.6, -2.4); shop(g, TEAL, -2.6, 2.1); shop(g, RED, 2.6, 2.1); for (const [x, z] of [[-4, -.9], [1, -3.7], [4, .85], [-1, 3.9], [4, 3.9], [-4, 3.9]]) tree(g, x, z);
      const pins = [[YEL, -2.6, -2.4], [RED, 2.6, -2.4], [RED, -2.6, 2.1], [YEL, 2.6, 2.1]].map(([c, x, z]) => pin(g, c, '%', x, 2, z));
      const me = add(g, new THREE.SphereGeometry(.26, 28, 20), M(RED, { roughness: .2 }), 0, .4, 0), rings = [0, 1, 2].map(() => { const r = add(g, new THREE.TorusGeometry(1, .035, 8, 90), new THREE.MeshBasicMaterial({ color: 0xffb52e, transparent: true, toneMapped: false }), 0, .08, 0); r.rotation.x = PI / 2; r.castShadow = false; return r; });
      const near = add(g, new THREE.CylinderGeometry(1, 1, .7, 60, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc24a, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false }), 0, .36, 0); near.castShadow = false;
      return t => { pins.forEach((p, i) => { p.position.y = 2 + Math.abs(sin(t * 1.5 + i * .8)) * .4; p.rotation.y = .4 + sin(t * .9 + i) * .7; }); me.position.y = .42 + Math.abs(sin(t * 2)) * .14; rings.forEach((r, i) => { const k = (t * .32 + i / 3) % 1; r.scale.set(.3 + k * 4, .3 + k * 4, 1); r.material.opacity = (1 - k) * .95; }); const q = 2.6 + sin(t) * .6; near.scale.set(q, 1, q); };
    },
    jobs(g) {
      const b = add(g, new THREE.CylinderGeometry(3.3, 3.5, .45, 80), M(0x0d5a5e, { roughness: .3 }), 0, -.22, 0), r = add(g, new THREE.TorusGeometry(3.32, .07, 12, 120), M(YEL, GOLD), 0, 0, 0); r.rotation.x = PI / 2;
      const cards = ['#14807f', '#f2a922', '#7d1532', '#14807f', '#d93a5e'].map((k, i) => { const h = new THREE.Group(); g.add(h); add(h, slab(2.25, 3.05, .12, .16, .03), M(W, { roughness: .35 })); const m = new THREE.MeshBasicMaterial({ toneMapped: false, map: tex(512, 700, c => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 512, 700); c.fillStyle = k; c.fillRect(0, 0, 512, 190); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(256, 196, 92, 0, 7); c.fill(); c.fillStyle = k; c.beginPath(); c.arc(256, 172, 34, 0, 7); c.fill(); c.beginPath(); c.arc(256, 268, 60, PI, 0); c.fill(); c.fillStyle = '#4a1a2a'; c.fillRect(136, 326, 240, 22); bars(c, 390, 4, '#dcc49c'); c.fillStyle = k; c.fillRect(156, 600, 200, 54); }) }); for (const s of [1, -1]) { const f = add(h, new THREE.PlaneGeometry(2.02, 2.8), m, 0, 0, s * .064); f.rotation.y = s < 0 ? PI : 0; f.castShadow = false; } return h; });
      const lens = new THREE.Group(); g.add(lens); add(lens, new THREE.TorusGeometry(.85, .13, 18, 70), M(YEL, GOLD)); const gl = add(lens, new THREE.CircleGeometry(.8, 50), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .22, roughness: .04, side: THREE.DoubleSide })); gl.castShadow = false; const ha = add(lens, new THREE.CylinderGeometry(.13, .17, 1.5, 20), M(0x7d1532, { roughness: .3 }), 1.12, -1.12, 0); ha.rotation.z = PI / 4;
      return t => { cards.forEach((h, i) => { const a = t * .45 + i / 5 * PI * 2; h.position.set(sin(a) * 2.35, 2.05 + sin(t + i) * .1, cos(a) * 2.35); h.rotation.y = a; }); lens.position.set(sin(t * .8) * .8, 2.6 + cos(t * 1.1) * .45, 3.5); };
    },
    estate(g) {
      plate(g, 9.4, 9, .6, M(0x9ccf86)); flat(g, 9.3, 1.3, M(0x6d5560), 0, .55); for (let i = 0; i < 8; i++) flat(g, .55, .08, M(0xfff4de), -4 + i * 1.15, .55, .02);
      const glass = []; const tower = (x, z, w, d, n, c, roof) => { const h = n * .92 + .3; box(g, w, h, d, M(c), x, 0, z); box(g, w + .25, .2, d + .25, M(roof), x, h, z); box(g, .6, .4, .6, M(W), x - .3, h + .2, z); for (let f = 0; f < n; f++) for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const lit = new THREE.MeshStandardMaterial({ color: col(0xffe2a0), emissive: col(0xffa929), emissiveIntensity: .5, roughness: .2, envMapIntensity: .8 }); glass.push(lit); const q = w / 3, u = d / 3; box(g, q * .55, .5, .05, lit, x + (i - 1) * q, .35 + f * .92, z + s * d / 2); box(g, .05, .5, u * .55, lit, x + s * w / 2, .35 + f * .92, z + (i - 1) * u); } };
      tower(-2.4, -2.3, 2.3, 2.3, 5, W, RED); tower(1.9, -2.5, 2.5, 2, 3, YEL, 0x7d1532);
      box(g, 2.7, 1.25, 2, M(W), -1.9, 0, 2.7); const p = new THREE.Shape(); p.moveTo(-1.35, 0); p.lineTo(1.35, 0); p.lineTo(0, 1.25); p.closePath(); const e = new THREE.ExtrudeGeometry(p, { depth: 3.1, bevelEnabled: false }); e.translate(0, 0, -1.55); const ro = add(g, e, M(RED), -1.9, 1.25, 2.7); ro.rotation.y = PI / 2; box(g, .5, .9, .06, M(0x7d1532), -2.2, 0, 3.72); for (const x of [-2.85, -1.2]) box(g, .5, .5, .06, M(0xffe2a0, { emissive: col(0xffa929), emissiveIntensity: .6 }), x, .45, 3.72);
      box(g, 2.6, .05, 1.5, M(0x3fb8c4, { roughness: .06, metalness: .2, envMapIntensity: 1.4 }), 2.3, 0, 3); for (const [x, z] of [[-4.2, -3.8], [-.2, -3.9], [4.1, -3.6], [-4.2, 2], [.4, 3.8], [4.2, 1.9], [4.2, 4], [-4.1, 4]]) tree(g, x, z);
      const car = new THREE.Group(); g.add(car); box(car, .95, .26, .48, M(RED, { metalness: .5, roughness: .25 }), 0, .1, 0); box(car, .52, .22, .42, M(DARK, { roughness: .1 }), -.04, .36, 0); const v = pin(g, TEAL, 'v', -1.9, 3, 2.7);
      return t => { glass.forEach((m, i) => { m.emissiveIntensity = .15 + .85 * +(sin(t * .5 + i * 2.4) > -.1); }); car.position.set((t * 1.3 % 9) - 4.5, .02, .82); car.scale.setScalar(Math.min(1, (4.5 - Math.abs(car.position.x)) * 3)); v.position.y = 2.95 + sin(t * 1.6) * .18; v.rotation.y = .5 + sin(t * .9) * .7; };
    },
    shop(g) {
      plate(g, 9.4, 9.4, .6, M(0xf0cd8c)); const road = M(0xfffaf0); flat(g, 1.1, 9.2, road, -2.6, 0); flat(g, 9.2, 1.1, road, 0, -.6, .016); flat(g, 1.1, 9.2, road, 2, 0, .02); flat(g, 9.2, 1.1, road, 0, 2.8, .024);
      const pts = [[-2.6, -3.4], [-2.6, -.6], [2, -.6], [2, 2.8], [3.9, 2.8]].map(p => new THREE.Vector3(p[0], .14, p[1])), path = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .06), line = add(g, new THREE.TubeGeometry(path, 200, .085, 10), M(RED, { emissive: col(RED), emissiveIntensity: .5 })), total = line.geometry.index.count, ghost = add(g, new THREE.TubeGeometry(path, 200, .05, 8), M(0xc98d9b));
      const zone = [[-3.7, -4], [3.4, -3.9], [4.3, .5], [4.35, 4.1], [-1, 4.2], [-4.1, 1.2]], wall = M(TEAL, { transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false, emissive: col(TEAL), emissiveIntensity: .6 }), rails = []; zone.forEach((a, i) => { const b = zone[(i + 1) % zone.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), an = -Math.atan2(dz, dx), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; const w = add(g, new THREE.PlaneGeometry(l, .9), wall, x, .45, z); w.rotation.y = an; w.castShadow = false; const r = add(g, new THREE.BoxGeometry(l, .05, .05), M(TEAL, { emissive: col(0x2be0d8), emissiveIntensity: .9 }), x, .9, z); r.rotation.y = an; rails.push(r); add(g, new THREE.CylinderGeometry(.08, .08, 1.05, 12), M(YEL, GOLD), a[0], .52, a[1]); });
      shop(g, RED, -.4, -2.6); shop(g, TEAL, -.3, 1.15); box(g, 1.5, 1.5, 1.5, M(W), 3.6, 0, -2.3); box(g, 1.7, .2, 1.7, M(YEL), 3.6, 1.5, -2.3); for (const [x, z] of [[-3.8, 2.8], [-1.6, 3.8], [3.4, 1.2], [.7, 3.9], [-3.7, -2.2]]) tree(g, x, z);
      const van = new THREE.Group(); g.add(van); box(van, .62, .62, .95, M(YEL, { roughness: .25 }), 0, .16, -.12); box(van, .58, .42, .4, M(DARK, { roughness: .12 }), 0, .16, .55); const wh = new THREE.CylinderGeometry(.14, .14, .7, 20); for (const z of [-.35, .5]) { const w = add(van, wh, M(DARK), 0, .14, z); w.rotation.z = PI / 2; } const end = pin(g, TEAL, 'v', 3.9, .15, 2.8), start = add(g, new THREE.CylinderGeometry(.3, .3, .1, 30), M(RED), -2.6, .08, -3.4);
      const q = new THREE.Vector3(); return t => { const k = Math.min(1, (t % 9) / 7.5), e = k * k * (3 - 2 * k) * .955; path.getPointAt(e, van.position); van.position.y = .04; path.getTangentAt(e, q); van.rotation.y = Math.atan2(q.x, q.z); line.geometry.setDrawRange(0, Math.floor(total * e / 60) * 60); end.position.y = .2 + (k === 1 ? Math.abs(sin(t * 5)) * .5 : Math.abs(sin(t * 1.6)) * .15); end.rotation.y = .5 + sin(t * .8) * .7; wall.opacity = .2 + sin(t * 2) * .08; };
    },
    meat(g) {
      add(g, new THREE.CylinderGeometry(3.7, 3.9, .5, 80), M(0xd93a5e, { roughness: .3 }), 0, -.25, 0); const r = add(g, new THREE.TorusGeometry(3.72, .07, 12, 120), M(YEL, GOLD)); r.rotation.x = PI / 2;
      const ph = new THREE.Group(); g.add(ph); ph.rotation.set(-.1, .3, 0); add(ph, slab(2.6, 5, .3, .34, .06), M(DARK, { metalness: .8, roughness: .25 }));
      /* bargaining chat: one more bubble each step, then it starts again */
      const says = [['bot', 'Fresh cut, ₹720 a kg'], ['me', '₹300?'], ['bot', 'That is far too low. Your best price?'], ['me', '₹650?'], ['bot', 'Deal at ₹680'], ['me', 'Order placed']]; let pen, shown = -1;
      const chat = tex(512, 1010, c => { pen = c; }), talk = n => { const c = pen; c.fillStyle = '#fdf4e4'; c.fillRect(0, 0, 512, 1010); c.fillStyle = '#14807f'; c.fillRect(0, 0, 512, 150); c.fillStyle = '#fff'; c.font = '700 42px Figtree,sans-serif'; c.fillText('Bargain bot', 40, 74); c.font = '500 28px Figtree,sans-serif'; c.fillText('Sample chat', 40, 118);
        let y = 186; says.slice(0, n).forEach(([who, t]) => { c.font = '600 33px Figtree,sans-serif'; const rows = []; let l = ''; for (const w of t.split(' ')) { if (c.measureText(l + w).width > 310) { rows.push(l); l = ''; } l += w + ' '; } rows.push(l); const h = rows.length * 42 + 36, w = Math.max(...rows.map(x => c.measureText(x.trim()).width)) + 48, x = who === 'me' ? 482 - w : 30; c.fillStyle = who === 'me' ? '#f2a922' : '#fff'; c.fillRect(x, y, w, h); c.fillStyle = '#2b0d16'; rows.forEach((q, i) => c.fillText(q, x + 24, y + 47 + i * 42)); y += h + 22; }); chat.needsUpdate = true; };
      add(ph, new THREE.PlaneGeometry(2.34, 4.6), new THREE.MeshBasicMaterial({ map: chat, toneMapped: false }), 0, 0, .156).castShadow = false;
      /* steak on a board */
      const bd = new THREE.Group(); g.add(bd); bd.position.set(1.55, .1, 1.15); const pl = add(bd, slab(2.9, 1.9, .2, .3, .04), M(0xb5733a, { roughness: .6 })); pl.rotation.x = -PI / 2; const hd = add(bd, slab(.8, .42, .16, .18, .03), M(0xb5733a, { roughness: .6 }), 1.75, 0, 0); hd.rotation.x = -PI / 2;
      const cut = k => { const q = new THREE.Shape(); q.moveTo(-.95 * k, 0); q.bezierCurveTo(-1.05 * k, .75 * k, -.1 * k, .85 * k, .35 * k, .6 * k); q.bezierCurveTo(.95 * k, .5 * k, 1.1 * k, -.1 * k, .7 * k, -.4 * k); q.bezierCurveTo(.2 * k, -.75 * k, -.85 * k, -.75 * k, -.95 * k, 0); return q; };
      const st = (k, d, m, y) => { const e = new THREE.ExtrudeGeometry(cut(k), { depth: d, bevelSize: .06, bevelThickness: .06, bevelSegments: 5, curveSegments: 24 }), o = add(bd, e, m, 0, y, 0); o.rotation.x = -PI / 2; return o; }; st(.92, .24, M(0xffe6d2, { roughness: .35 }), .16); st(.76, .28, M(0xb3202f, { roughness: .25 }), .18);
      const bone = add(bd, new THREE.TorusGeometry(.13, .06, 12, 30), M(W), -.3, .56, .05); bone.rotation.x = PI / 2; for (const [x, z, a] of [[.15, -.15, .5], [.3, .1, .3], [.05, .2, .7]]) { const f = add(bd, new THREE.CylinderGeometry(.025, .025, .34, 8), M(0xffd9c4), x, .52, z); f.rotation.set(PI / 2, 0, a); }
      /* price tag that never drops below its floor */
      const tag = new THREE.Group(); g.add(tag); add(tag, slab(1.75, 1, .14, .2, .04), M(YEL, GOLD)); for (const s of [1, -1]) { const f = add(tag, new THREE.PlaneGeometry(1.55, .8), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: tex(310, 160, c => { c.fillStyle = '#7d1532'; c.textAlign = 'center'; c.font = '700 44px Figtree,sans-serif'; c.fillText('Minimum', 155, 70); c.fillText('price', 155, 120); }) }), 0, 0, s * .075); f.rotation.y = s < 0 ? PI : 0; f.castShadow = false; }
      return t => { const n = Math.min(says.length, 1 + Math.floor(t * .8 % 8)); if (n !== shown) talk(shown = n); ph.position.set(-1.3, 2.62 + sin(t * .9) * .08, -.4); bd.position.y = .14 + Math.abs(sin(t * 1.2)) * .1; tag.position.set(1.75, 2.75 + Math.abs(sin(t * 1.5)) * .55, .3); tag.rotation.set(0, sin(t * .8) * .45, sin(t * 1.5) * .06); };
    },
    school(g) {
      plate(g, 9.4, 9, .6, M(0x9ccf86)); flat(g, 1.3, 4.3, M(0xfdf0d8), 0, 2.2); flat(g, 9.2, 1.2, M(0x6d5560), 0, 3.6, .02); for (let i = 0; i < 8; i++) flat(g, .55, .08, M(W), -4 + i * 1.15, 3.6, .03);
      const lit = M(0xffe2a0, { emissive: col(0xffa929), emissiveIntensity: .45, roughness: .2 }); box(g, 7.4, 2, 2.2, M(W), 0, 0, -1.9); box(g, 7.7, .22, 2.5, M(RED), 0, 2, -1.9); box(g, 2.1, 3.3, 2.6, M(0xffe9c4), 0, 0, -1.8);
      const roof = add(g, new THREE.ConeGeometry(1.85, 1.2, 4), M(RED), 0, 3.9, -1.8); roof.rotation.y = PI / 4; for (const x of [-3.1, -2.3, -1.5, 1.5, 2.3, 3.1]) for (const y of [.3, 1.2]) box(g, .5, .55, .06, lit, x, y, -.79); box(g, .8, 1.15, .08, M(0x7d1532), 0, 0, -.48); for (const x of [-.7, .7]) add(g, new THREE.CylinderGeometry(.09, .09, 1.6, 16), M(YEL, GOLD), x, .8, -.2); box(g, 1.8, .14, .7, M(YEL, GOLD), 0, 1.6, -.25);
      const ck = add(g, new THREE.CylinderGeometry(.45, .45, .1, 40), M(W), 0, 2.55, -.48); ck.rotation.x = PI / 2; const hand = (l, w) => { const h = new THREE.Group(); g.add(h); h.position.set(0, 2.55, -.41); box(h, w, l, .03, M(DARK), 0, 0, 0); return h; }, h1 = hand(.34, .05), h2 = hand(.24, .07);
      add(g, new THREE.CylinderGeometry(.05, .05, 3, 10), M(YEL, GOLD), 3.7, 1.5, .5); const fl = add(g, new THREE.PlaneGeometry(1.1, .65, 14, 1), new THREE.MeshStandardMaterial({ color: col(TEAL), side: THREE.DoubleSide, roughness: .5 }), 3.15, 2.6, .5), fp = fl.geometry.attributes.position;
      /* MCQ sheet that ticks itself */
      let pen, step = -1; const sheet = tex(400, 520, c => { pen = c; }), mark = n => { const c = pen; c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 400, 520); c.fillStyle = '#7d1532'; c.fillRect(0, 0, 400, 88); c.fillStyle = '#fff'; c.font = '700 44px Figtree,sans-serif'; c.fillText('MCQ exam', 34, 60); for (let i = 0; i < 4; i++) { const y = 126 + i * 96; c.strokeStyle = '#4a1a2a'; c.lineWidth = 6; c.strokeRect(36, y, 52, 52); c.fillStyle = '#dcc49c'; c.fillRect(116, y + 16, [230, 180, 240, 150][i], 20); if (i < n) { c.strokeStyle = '#14807f'; c.lineWidth = 12; c.beginPath(); c.moveTo(46, y + 26); c.lineTo(60, y + 42); c.lineTo(92, y - 2); c.stroke(); } } sheet.needsUpdate = true; };
      const mc = new THREE.Group(); g.add(mc); add(mc, slab(1.75, 2.25, .12, .12, .03), M(W)); for (const s of [1, -1]) { const f = add(mc, new THREE.PlaneGeometry(1.6, 2.08), new THREE.MeshBasicMaterial({ map: sheet, toneMapped: false }), 0, 0, s * .064); f.rotation.y = s < 0 ? PI : 0; f.castShadow = false; }
      const bell = new THREE.Group(); g.add(bell); const lp = [[0, .55], [.2, .5], [.3, .2], [.36, -.15], [.55, -.4], [.5, -.42]].map(p => new THREE.Vector2(...p)); add(bell, new THREE.LatheGeometry(lp, 40), new THREE.MeshStandardMaterial({ color: col(YEL), ...GOLD, side: THREE.DoubleSide })); add(bell, new THREE.SphereGeometry(.13, 18, 14), M(0x7d1532), 0, -.46, 0); bell.scale.setScalar(1.25);
      const waves = [0, 1].map(() => { const w = add(g, new THREE.TorusGeometry(1, .03, 8, 60), new THREE.MeshBasicMaterial({ color: 0x7d1532, transparent: true, toneMapped: false }), -2.9, 4.1, .4); w.castShadow = false; return w; });
      const bus = new THREE.Group(); g.add(bus); box(bus, 1.7, .72, .7, M(YEL, { roughness: .25 }), 0, .16, 0); box(bus, 1.5, .28, .73, M(DARK, { roughness: .1 }), -.05, .48, 0); const wh = new THREE.CylinderGeometry(.16, .16, .76, 20); for (const x of [-.5, .5]) { const w = add(bus, wh, M(DARK), x, .16, 0); w.rotation.x = PI / 2; } for (const [x, z] of [[-4.1, .6], [-1.6, .8], [1.7, .9], [-4.1, 2.3], [-4.2, -3.7], [4.2, -3.7], [2.2, 2.3]]) tree(g, x, z);
      return t => { const n = Math.floor(t * .9 % 6); if (n !== step) mark(step = n); h1.rotation.z = -t; h2.rotation.z = -t / 12; for (let i = 0; i < fp.count; i++) fp.setZ(i, sin(t * 4 + fp.getX(i) * 5) * .1); fp.needsUpdate = true; mc.position.set(2.7, 3.75 + sin(t * 1.2) * .14, 1.2); mc.rotation.y = .4 + sin(t * .7) * .5; bell.position.set(-2.9, 4.1, .4); bell.rotation.z = sin(t * 6) * .35 * (sin(t * .8) > -.2 ? 1 : .1); waves.forEach((w, i) => { const k = (t * .6 + i / 2) % 1; w.scale.setScalar(.6 + k * .9); w.material.opacity = (1 - k) * .7; w.rotation.y = .55; }); bus.position.set((t * 1.2 % 8.4) - 4.2, .02, 3.6); bus.scale.setScalar(Math.max(.01, Math.min(1, (4.2 - Math.abs(bus.position.x)) * 2))); };
    },
    mill(g) {
      plate(g, 9.6, 9, .6, M(0xf0cd8c)); const steel = M(0xdfe5e8, { metalness: .85, roughness: .3, envMapIntensity: .9 }), lit = M(0xffe2a0, { emissive: col(0xffa929), emissiveIntensity: .5, roughness: .2 });
      /* mill hall with a saw-tooth roof, silos and chimney */
      box(g, 5, 2.2, 2.6, M(W), -1.4, 0, -2.4); const p = new THREE.Shape(); p.moveTo(0, 0); p.lineTo(1.25, 0); p.lineTo(1.25, .95); p.closePath(); for (let i = 0; i < 4; i++) add(g, new THREE.ExtrudeGeometry(p, { depth: 2.7, bevelEnabled: false }), M(TEAL), -3.9 + i * 1.25, 2.2, -3.75);
      for (const x of [-3.3, -2.3, .1]) box(g, .6, .7, .06, lit, x, .95, -1.08); box(g, 1.1, 1.5, .08, M(0x7d1532), -1.1, 0, -1.07);
      for (const x of [2.1, 3.6]) { add(g, new THREE.CylinderGeometry(.68, .68, 3, 40), steel, x, 1.5, -2.6); add(g, new THREE.ConeGeometry(.76, .6, 40), M(YEL, GOLD), x, 3.3, -2.6); for (const y of [.6, 1.5, 2.4]) { const h = add(g, new THREE.TorusGeometry(.69, .035, 8, 50), M(YEL, GOLD), x, y, -2.6); h.rotation.x = PI / 2; } }
      /* gears */
      const gear = (R0, n, m) => { const q = new THREE.Shape(), st = PI * 2 / n; for (let i = 0; i < n; i++) for (const [f, k] of [[0, .82], [.22, .82], [.32, 1], [.68, 1], [.78, .82]]) { const a = (i + f) * st; i || f ? q.lineTo(cos(a) * R0 * k, sin(a) * R0 * k) : q.moveTo(cos(a) * R0 * k, sin(a) * R0 * k); } q.closePath(); const o = new THREE.Path(); o.absarc(0, 0, R0 * .3, 0, PI * 2, true); q.holes.push(o); return new THREE.Mesh(new THREE.ExtrudeGeometry(q, { depth: .22, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 24 }), m); };
      const g1 = gear(.95, 14, M(YEL, GOLD)), g2 = gear(.62, 9, M(RED, { metalness: .5, roughness: .28 })); for (const [o, x, y] of [[g1, -3.35, 1.25], [g2, -2.02, 1.75]]) { o.castShadow = true; o.position.set(x, y, .1); g.add(o); } box(g, 2.7, .3, .7, M(DARK, { metalness: .6, roughness: .35 }), -2.8, 0, .1);
      /* conveyor carrying grain sacks */
      box(g, 6.4, .16, 1, M(DARK, { roughness: .4 }), -1.2, .5, 2.2); for (const x of [-4, -1.2, 1.6]) for (const z of [1.85, 2.55]) box(g, .14, .5, .14, M(YEL, GOLD), x, 0, z); for (const z of [1.68, 2.72]) box(g, 6.4, .1, .06, M(YEL, GOLD), -1.2, .64, z);
      const sacks = [0, 1, 2, 3].map(() => { const k = new THREE.Group(); g.add(k); const b = add(k, new THREE.SphereGeometry(.42, 24, 18), M(0xe2b877, { roughness: .9 }), 0, .38, 0); b.scale.set(.95, 1.05, .8); const n = add(k, new THREE.ConeGeometry(.2, .32, 18), M(0xe2b877, { roughness: .9 }), 0, .9, 0); n.rotation.x = PI; const t = add(k, new THREE.TorusGeometry(.12, .035, 8, 24), M(RED), 0, .8, 0); t.rotation.x = PI / 2; return k; });
      /* auction: gavel and block */
      add(g, new THREE.CylinderGeometry(1.05, 1.15, .45, 50), M(0x7d1532, { roughness: .3 }), 3.3, .22, 1.7); add(g, new THREE.CylinderGeometry(.55, .6, .22, 40), M(0xb5733a), 3.05, .56, 1.7); const gv = new THREE.Group(); g.add(gv); gv.position.set(4.35, .95, 1.7); const ar = add(gv, new THREE.CylinderGeometry(.075, .1, 1.7, 16), M(0xb5733a, { roughness: .4 }), -.6, 0, 0); ar.rotation.z = PI / 2; add(gv, new THREE.CylinderGeometry(.31, .31, .85, 30), M(0x8a4f22, { roughness: .35 }), -1.3, 0, 0); for (const y of [-.28, .28]) add(gv, new THREE.CylinderGeometry(.33, .33, .1, 30), M(YEL, GOLD), -1.3, y, 0);
      const hit = add(g, new THREE.TorusGeometry(.6, .03, 8, 50), new THREE.MeshBasicMaterial({ color: 0x7d1532, transparent: true, toneMapped: false }), 3.05, .7, 1.7); hit.rotation.x = PI / 2; hit.castShadow = false;
      /* network of the four roles */
      const net = new THREE.Group(); g.add(net); const at4 = i => [cos(i * PI / 2) * 1.15, i % 2 ? .28 : -.1, sin(i * PI / 2) * 1.15], tube = (a, b) => add(net, new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), 1, .035, 8), M(W)); [YEL, TEAL, 0x7d1532, W].forEach((c, i) => { add(net, new THREE.SphereGeometry(.3, 28, 20), M(c, { roughness: .22 }), ...at4(i)); tube(at4(i), at4((i + 1) % 4)); tube(at4(i), [0, .1, 0]); }); add(net, new THREE.SphereGeometry(.2, 20, 16), M(YEL, GOLD), 0, .1, 0);
      for (const [x, z] of [[-4.2, 3.8], [4.2, 3.7], [1.2, 3.8], [4.3, -.7]]) tree(g, x, z);
      return t => { g1.rotation.z = t * .7; g2.rotation.z = -t * .7 * 14 / 9 + .2; sacks.forEach((k, i) => { const u = (t * .12 + i / 4) % 1; k.position.set(-4.1 + u * 5.8, .66, 2.2); k.scale.setScalar(Math.max(.01, Math.min(1, u * 9, (1 - u) * 9))); }); const c = t % 2.4, a = c < 1.5 ? .85 * sin(c / 1.5 * PI / 2) : c < 1.68 ? .85 * (1 - (c - 1.5) / .18) : 0; gv.rotation.z = -a; const w = Math.max(0, (c - 1.68) / .72); hit.scale.setScalar(1 + w * 1.3); hit.material.opacity = c > 1.68 ? 1 - w : 0; net.position.set(.6, 4.35 + sin(t * 1.2) * .12, -1); net.rotation.y = t * .5; };
    },
    globe(g) {
      const ks = Object.keys(ICONS).filter(k => k !== 'me'), sh = new THREE.MeshPhysicalMaterial({ color: col(0xffffff), roughness: .25, clearcoat: 1, envMap: null }), hs = [];
      add(g, new THREE.SphereGeometry(1.55, 60, 40), M(YEL, { ...GOLD, roughness: .3 })); add(g, new THREE.IcosahedronGeometry(2.5, 2), new THREE.MeshBasicMaterial({ color: col(0xb0762a), wireframe: true, transparent: true, opacity: .3 })).castShadow = false;
      ks.forEach((k, i) => { const y = 1 - 2 * (i + .5) / ks.length, r = Math.sqrt(1 - y * y), a = i * 2.39996, h = new THREE.Group(); h.position.set(cos(a) * r, y, sin(a) * r).multiplyScalar(2.95); add(h, tileGeo, sh); const f = add(h, faceGeo, new THREE.MeshBasicMaterial({ map: logo(k), transparent: true, toneMapped: false }), 0, 0, .116); f.castShadow = false; h.scale.setScalar(1.12); g.add(h); hs.push(h); });
      const o = new THREE.Object3D; return t => { hs.forEach((h, i) => { o.position.copy(h.position); o.lookAt(h.position.x * 2, h.position.y * 2, h.position.z * 2); h.quaternion.copy(o.quaternion); h.scale.setScalar(1.1 + sin(t * 1.4 + i) * .06); }); };
    },
    rack(g) {
      plate(g, 6, 5, .4, M(0x094347)); box(g, 3.2, 5.1, 2.4, M(DARK, { metalness: .7, roughness: .35 }), 0, 0, 0); for (const x of [-1.62, 1.62]) box(g, .1, 5.2, 2.5, M(YEL, GOLD), x, 0, 0); box(g, 3.34, .1, 2.5, M(YEL, GOLD), 0, 5.12, 0);
      const leds = []; for (let i = 0; i < 6; i++) { const y = .3 + i * .78; box(g, 2.9, .62, .16, M(0x5b2436, { metalness: .6, roughness: .3 }), 0, y, 1.24); for (let j = 0; j < 7; j++) box(g, .1, .36, .03, M(DARK), -1.2 + j * .2, y + .13, 1.33); for (let j = 0; j < 4; j++) { const m = new THREE.MeshBasicMaterial({ toneMapped: false }); leds.push(m); add(g, new THREE.SphereGeometry(.07, 14, 10), m, .55 + j * .24, y + .31, 1.34).castShadow = false; } }
      const ts = ['linux', 'aws', 'laravel', 'python'].map(k => { const h = new THREE.Group(); g.add(h); add(h, tileGeo, M(0xffffff, { roughness: .25 })); for (const s of [1, -1]) { const f = add(h, faceGeo, new THREE.MeshBasicMaterial({ map: logo(k), transparent: true, toneMapped: false }), 0, 0, s * .116); f.rotation.y = s < 0 ? PI : 0; f.castShadow = false; } h.scale.setScalar(1.45); return h; });
      const c1 = col(0x55ffb0), c2 = col(0xffb52e), c0 = col(0x3a1522); return t => { leds.forEach((m, i) => { const k = sin(t * (2 + i % 5) + i * 3.1); m.color.copy(k > .2 ? c1 : k > -.4 ? c2 : c0); }); ts.forEach((h, i) => { const a = t * .5 + i * PI / 2; h.position.set(cos(a) * 3, 2.6 + sin(t + i * 2) * .8, sin(a) * 3); h.rotation.y = sin(t + i) * .5; }); };
    }
  };
  const view = { warranty: [0, 2.05, 15.6, 0xf2a922, .14], deals: [0, .1, 21.5, 0x0d5a5e, .62], jobs: [0, 1.65, 14.5, 0xd93a5e, .2], estate: [0, 1.35, 22, 0x7fc7cf, .5], shop: [0, -.1, 22, 0xfbe9c8, .72], meat: [0, 2.1, 16, 0x0d5a5e, .16], school: [0, 1.5, 22, 0xf2a922, .4], mill: [0, 1.4, 22, 0xd93a5e, .42], globe: [0, 0, 13, null, .15], rack: [0, 2.4, 14.6, null, .22] };
  const panels = []; let CW = 0, CH = 0;
  document.querySelectorAll('[data-m]').forEach((el, n) => {
    const k = el.dataset.m, [vx, vy, vz, bg, tilt] = view[k], sc = new THREE.Scene(), g = new THREE.Group(), cam = new THREE.PerspectiveCamera(32, 1, 1, 60); sc.environment = env; if (bg !== null) el.style.background = '#' + bg.toString(16).padStart(6, '0'); sc.add(g);
    sc.add(new THREE.HemisphereLight(0xfff6e6, 0xb98a70, .28)); const s = new THREE.DirectionalLight(0xfff1d8, 1.35); s.position.set(-6, 11, 8); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -.0006; s.shadow.normalBias = .03; s.shadow.radius = 4; Object.assign(s.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 32 }); sc.add(s);
    if (bg !== null) { const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .25 })); f.rotation.x = -PI / 2; f.position.y = -.62; f.receiveShadow = true; sc.add(f); }
    const c = document.createElement('canvas'); el.append(c); el.classList.add('live');
    const p = { el, c, x: c.getContext('2d'), sc, g, cam, up: make[k](g), T: n * 1.7 + 2, seen: false, ry: 0, ty: 0, rx: 0, tx: 0, drag: null, w: 0, h: 0, vx, vy, vz, tilt, spin: k === 'globe' ? .28 : 0 };
    el.addEventListener('pointerdown', e => { p.drag = [e.clientX, p.ty]; }); addEventListener('pointerup', () => { p.drag = null; }); addEventListener('pointercancel', () => { p.drag = null; });
    addEventListener('pointermove', e => { if (p.drag) { p.ty = p.drag[1] + (e.clientX - p.drag[0]) * .011; if (still) { p.ry = p.ty; paint(p, 0); } } else if (e.pointerType === 'mouse' && el.contains(e.target)) { const b = el.getBoundingClientRect(); p.tx = ((e.clientY - b.top) / b.height - .5) * .3; } });
    panels.push(p);
  });
  const paint = (p, dt) => {
    if (!p.w) return; p.T += dt; p.ry += (p.ty - p.ry) * .1; p.rx += (p.tx - p.rx) * .08; p.up(p.T);
    const b = p.el.getBoundingClientRect(), e = still ? 0 : Math.max(-1, Math.min(1, (b.top + b.height / 2 - innerHeight / 2) / innerHeight));
    p.g.rotation.y = -.55 * (p.spin ? 0 : 1) + (p.spin ? p.T * p.spin : sin(p.T * .35) * .28) + p.ry + e * .9; const a = Math.max(.04, p.tilt + p.rx + e * .12), z = p.vz * Math.max(1, 1.22 / (p.w / p.h)) * (1 + Math.abs(e) * .18);
    p.cam.position.set(p.vx, p.vy + sin(a) * z, cos(a) * z); p.cam.lookAt(p.vx, p.vy, 0);
    R.setViewport(0, 0, p.w, p.h); R.setScissor(0, 0, p.w, p.h); R.render(p.sc, p.cam); p.x.clearRect(0, 0, p.w, p.h); p.x.drawImage(R.domElement, 0, CH - p.h, p.w, p.h, 0, 0, p.w, p.h);
  };
  const fit = () => { CW = CH = 1; for (const p of panels) { p.w = Math.round(p.el.clientWidth * PR); p.h = Math.round(p.el.clientHeight * PR); if (!p.w) continue; p.c.width = p.w; p.c.height = p.h; p.cam.aspect = p.w / p.h; p.cam.updateProjectionMatrix(); CW = Math.max(CW, p.w); CH = Math.max(CH, p.h); } R.setSize(CW, CH, false); panels.forEach(p => { if (still || p.seen) paint(p, 0); }); };
  const ro = new ResizeObserver(fit); panels.forEach(p => ro.observe(p.el));
  const io = new IntersectionObserver(l => l.forEach(e => { const p = panels.find(q => q.el === e.target); p.seen = e.isIntersecting; if (still && p.seen) paint(p, 0); }), { rootMargin: '80px' }); panels.forEach(p => io.observe(p.el));
  redraws.push(() => panels.forEach(p => { if (p.seen) paint(p, 0); }));
  let last = 0; if (!still) requestAnimationFrame(function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; if (!document.hidden) for (const p of panels) if (p.seen) paint(p, dt); requestAnimationFrame(loop); });
}
} catch (e) { console.warn('3D unavailable', e); document.getElementById('stage').classList.remove('on'); }
