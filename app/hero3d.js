// ===== Hero 3D (three.js): pulau hutan low-poly, plot bersarang bercahaya, batang data, serbuk melayang, gelombang pindai =====
(() => {
  'use strict';
  const V = '0.160.0';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let started = false;

  async function start(host) {
    if (started) return; started = true;
    let THREE;
    try {
      THREE = await import(`https://esm.sh/three@${V}`);
    } catch (e) { host.remove(); return; } // tanpa jaringan: hero tetap tulisan saja

    const W = () => host.clientWidth, H = () => host.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W(), H());
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(34, W() / H(), .1, 200);
    cam.position.set(13.6, 10.4, 15.4); cam.lookAt(0, 0, 0);

    // cahaya
    scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x5b7a3e, 1.05));
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.1); sun.position.set(9, 16, 6); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11 }); scene.add(sun);

    const world = new THREE.Group(); scene.add(world);

    // medan: cakram low-poly berbukit dengan sisi tanah
    const R = 8.2;
    const n2 = (x, z) => Math.sin(x * .55) * Math.cos(z * .45) * .55 + Math.sin(x * 1.3 + z * .9) * .18 + Math.cos(z * 1.7 - x * .4) * .12;
    const hAt = (x, z) => { const d = Math.hypot(x, z) / R; return n2(x, z) * (1 - d * d * .6) + .35; };
    const top = new THREE.CircleGeometry(R, 56, 0, Math.PI * 2); top.rotateX(-Math.PI / 2);
    const tg = top.toNonIndexed(); const p = tg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.hypot(x, z) > R - .01 ? .05 : hAt(x, z)); }
    tg.computeVertexNormals();
    const cols = []; const cA = new THREE.Color(0x8fd07a), cB = new THREE.Color(0x5fae55), cC = new THREE.Color(0xb7e08f);
    for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; const c = cB.clone().lerp(y > .6 ? cC : cA, Math.min(1, Math.abs(y - .35) * 1.6)); for (let k = 0; k < 3; k++) cols.push(c.r, c.g, c.b); }
    tg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const ground = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95 }));
    ground.receiveShadow = true; world.add(ground);
    const side = new THREE.Mesh(new THREE.CylinderGeometry(R, R * .86, 1.6, 56, 1, true), new THREE.MeshStandardMaterial({ color: 0x9c7a52, flatShading: true, roughness: 1 }));
    side.position.y = -.75; world.add(side);
    const under = new THREE.Mesh(new THREE.CircleGeometry(R * .86, 56), new THREE.MeshStandardMaterial({ color: 0x7d6142 })); under.rotation.x = Math.PI / 2; under.position.y = -1.55; world.add(under);

    // sungai kecil
    const river = new THREE.Mesh(new THREE.TorusGeometry(5.4, .16, 6, 80, 1.3), new THREE.MeshStandardMaterial({ color: 0x7cc7ef, emissive: 0x2f7fb5, emissiveIntensity: .35, roughness: .3 }));
    river.rotation.x = -Math.PI / 2; river.rotation.z = 2.6; river.position.y = .32; world.add(river);

    // pohon low-poly (instanced): batang + 2 lapis tajuk
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
    const spots = [];
    for (let i = 0; i < 260 && spots.length < 70; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (R - .7), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) < 2.3 && Math.abs(z) < 2.3) continue; // ruang untuk plot
      if (spots.some(s => Math.hypot(s.x - x, s.z - z) < .85)) continue;
      spots.push({ x, z, s: .6 + rnd() * .65, k: rnd() < .55 ? 0 : 1 });
    }
    const trunkG = new THREE.CylinderGeometry(.07, .1, .7, 6); trunkG.translate(0, .35, 0);
    const coneG = new THREE.ConeGeometry(.42, 1.05, 7); coneG.translate(0, 1.15, 0);
    const ballG = new THREE.IcosahedronGeometry(.48, 0); ballG.translate(0, 1.05, 0);
    const trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: 0x8a5f3f, flatShading: true }), spots.length);
    const cones = new THREE.InstancedMesh(coneG, new THREE.MeshStandardMaterial({ color: 0x3f8f4a, flatShading: true, roughness: .85 }), spots.length);
    const balls = new THREE.InstancedMesh(ballG, new THREE.MeshStandardMaterial({ color: 0x6dbb5e, flatShading: true, roughness: .85 }), spots.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
    const hide = new THREE.Matrix4().makeScale(0, 0, 0);
    spots.forEach((t, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6); sc.setScalar(t.s); pos.set(t.x, hAt(t.x, t.z) - .02, t.z);
      m4.compose(pos, q, sc); trunks.setMatrixAt(i, m4);
      if (t.k) { balls.setMatrixAt(i, m4); cones.setMatrixAt(i, hide); } else { cones.setMatrixAt(i, m4); balls.setMatrixAt(i, hide); }
    });
    [trunks, cones, balls].forEach(m => { m.castShadow = true; m.receiveShadow = true; world.add(m); });

    // plot bersarang bercahaya 20/10/5/2 m (skala 4:2:1:.4)
    const plot = new THREE.Group(); world.add(plot);
    const glow = c => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: .95 });
    const sq = (s, c) => { const h = s / 2, g = new THREE.BufferGeometry().setFromPoints([[-h, -h], [h, -h], [h, h], [-h, h], [-h, -h]].map(([x, z]) => new THREE.Vector3(x - (4 - s) / 2, 0, z - (4 - s) / 2))); return new THREE.Line(g, glow(c)); };
    [[4, 0xffb347], [2, 0xffd36e], [1, 0xfff08a], [.4, 0xffffff]].forEach(([s, c]) => plot.add(sq(s, c)));
    plot.position.y = hAt(0, 0) + .05;
    const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(.04, .04, .5, 6), new THREE.MeshStandardMaterial({ color: 0xff8a3d, emissive: 0xff6a00, emissiveIntensity: 1.2 }), 4);
    [[-2, -2], [2, -2], [2, 2], [-2, 2]].forEach(([x, z], i) => { m4.makeTranslation(x, .25, z); posts.setMatrixAt(i, m4); }); plot.add(posts);

    // batang data yang tumbuh dari titik pohon di dalam plot
    const pts = [[-1.4, -1.1, 1.6], [-.3, -1.5, 1.1], [.9, -.6, 2.1], [1.4, .9, .8], [-.9, .5, 1.4], [.2, 1.4, 1.0], [-1.6, 1.5, .6]];
    const barG = new THREE.BoxGeometry(.22, 1, .22); barG.translate(0, .5, 0);
    const bars = new THREE.InstancedMesh(barG, new THREE.MeshStandardMaterial({ color: 0x8ab4ff, emissive: 0x4f5fd9, emissiveIntensity: .9, transparent: true, opacity: .92 }), pts.length);
    plot.add(bars);
    const dotG = new THREE.SphereGeometry(.09, 10, 8);
    const dots = new THREE.InstancedMesh(dotG, new THREE.MeshBasicMaterial({ color: 0xffffff }), pts.length);
    pts.forEach(([x, z], i) => { m4.makeTranslation(x, .03, z); dots.setMatrixAt(i, m4); }); plot.add(dots);

    // gelombang pindai: cincin yang meluas dari plot
    const ringM = new THREE.MeshBasicMaterial({ color: 0x9dffb0, transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 96), ringM); ring.rotation.x = -Math.PI / 2; ring.position.y = hAt(0, 0) + .9; world.add(ring);

    // serbuk melayang
    const NP = 380, pg = new THREE.BufferGeometry(), pa = new Float32Array(NP * 3), sp = new Float32Array(NP);
    for (let i = 0; i < NP; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * R; pa[i * 3] = Math.cos(a) * r; pa[i * 3 + 1] = .5 + rnd() * 6; pa[i * 3 + 2] = Math.sin(a) * r; sp[i] = .2 + rnd() * .6; }
    pg.setAttribute('position', new THREE.BufferAttribute(pa, 3));
    const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,250,210,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const pollen = new THREE.Points(pg, new THREE.PointsMaterial({ size: .16, map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff3b0 }));
    world.add(pollen);

    // awan tipis
    const cloudM = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, transparent: true, opacity: .9 });
    const clouds = [[-5, 5.2, -3], [4.5, 5.6, 2], [1, 6, -6]].map(([x, y, z], i) => { const g = new THREE.Group(); [[0, 0, 0, .8], [.8, -.1, .2, .6], [-.8, -.15, -.1, .55]].forEach(([a, b, c, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), cloudM); m.position.set(a, b, c); g.add(m); }); g.position.set(x, y, z); g.userData.s = .15 + i * .05; scene.add(g); return g; });

    // interaksi: paralaks kursor
    let mx = 0, my = 0, tx = 0, ty = 0;
    addEventListener('pointermove', e => { mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
    const onResize = () => { if (!W() || !H()) return; renderer.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); };
    new ResizeObserver(onResize).observe(host);

    let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(host);
    const clock = new THREE.Clock(); const sp0 = reduce ? .45 : 1;
    function frame() {
      requestAnimationFrame(frame);
      if (!visible || document.hidden || !document.body.classList.contains('landing')) { clock.getDelta(); return; }
      const dt = Math.min(clock.getDelta(), .05) * sp0, t = clock.elapsedTime * sp0;
      world.rotation.y += dt * .12;
      tx += (mx - tx) * .04; ty += (my - ty) * .04;
      cam.position.set(13.6 + tx * 2, 10.4 - ty * 1.2, 15.4); cam.lookAt(0, 0, 0);
      // batang data naik-turun bergelombang
      pts.forEach(([x, z, h], i) => { const k = (Math.sin(t * 1.4 - i * .7) * .5 + .5); m4.compose(pos.set(x, 0, z), q.identity(), sc.set(1, .05 + h * (.35 + .65 * k), 1)); bars.setMatrixAt(i, m4); });
      bars.instanceMatrix.needsUpdate = true;
      // cincin pindai
      const r = (t * .9) % 1; ring.scale.setScalar(.6 + r * 8); ringM.opacity = .55 * (1 - r);
      // plot berdenyut
      plot.children.forEach((c, i) => { if (c.material?.opacity != null && c.isLine) c.material.opacity = .65 + .35 * Math.sin(t * 2.4 + i); });
      // serbuk naik pelan
      for (let i = 0; i < NP; i++) { let y = pa[i * 3 + 1] + dt * sp[i] * .5; if (y > 7) y = .4; pa[i * 3 + 1] = y; pa[i * 3] += Math.sin(t + i) * dt * .05; }
      pg.attributes.position.needsUpdate = true;
      clouds.forEach(c => { c.position.x += dt * c.userData.s; if (c.position.x > 9) c.position.x = -9; });
      renderer.render(scene, cam); // kanal alfa di kedua tema agar menyatu dengan latar halaman
    }
    host.classList.add('on'); frame();
  }

  function mount() {
    const hero = document.querySelector('#pg-landing .lp-hero'); if (!hero) return setTimeout(mount, 300);
    if (hero.querySelector('#lp-3d')) return;
    const c = document.createElement('div'); c.id = 'lp-3d'; c.setAttribute('aria-hidden', 'true'); hero.appendChild(c);
    // hanya bila WebGL tersedia
    try { const t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) { c.remove(); return; } } catch (e) { c.remove(); return; }
    const go = () => start(c);
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
