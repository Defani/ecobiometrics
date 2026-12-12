// ===== Hero: dasbor produk (KPI, INP, kelas diameter) + profil 3D tegakan (three.js) dengan palet Tableau 10 =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const V = '0.160.0';
  const P = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf']; // tab10
  const SP = [['Shorea leprosula', 86.4], ['Castanopsis argentea', 62.8], ['Schima wallichii', 44.2], ['Altingia excelsa', 31.5], ['Litsea firma', 22.9]];

  function dashHTML() {
    const kpi = [[tt('Spesies', 'Species'), '87', '+6'], ['Shannon H′', '2,77', '+0,12'], [tt('Kerapatan', 'Density'), '412', 'ind/ha'], [tt('Biomassa', 'Biomass'), '312', 'Mg/ha']];
    const dc = [148, 96, 61, 38, 22, 13, 7];
    const max = 148;
    return `<div class="hd-win" aria-hidden="true">
      <div class="hd-bar"><span class="hd-dot"></span><b>${tt('Ringkasan tegakan', 'Stand summary')}</b><span class="hd-sub">TN Gunung Ciremai · 2026</span><span class="hd-sp"></span><span class="hd-chip">${tt('Tingkat', 'Stage')}: ${tt('Semua', 'All')} ▾</span><span class="hd-chip">${tt('Zona', 'Zone')}: ${tt('Semua', 'All')} ▾</span></div>
      <div class="hd-kpi">${kpi.map(([l, v, d], i) => `<div><small>${l}</small><b>${v}</b><em class="${i < 2 ? 'up' : ''}">${d}</em><svg viewBox="0 0 60 18"><path d="M0 ${14 - i}L10 ${12 - i} 20 ${13 - i} 30 ${9 - i} 40 ${10 - i} 50 ${6 - i} 60 ${4 - i}" fill="none" stroke="${P[i]}" stroke-width="1.6"/></svg></div>`).join('')}</div>
      <div class="hd-row">
        <div class="hd-card"><h4>${tt('INP 5 spesies teratas', 'Top 5 species by IVI')}</h4>${SP.map(([n, v], i) => `<div class="hd-hb"><span class="i">${n}</span><span class="tr"><i style="width:${v / 90 * 100}%;background:${P[i]}"></i></span><b>${String(v).replace('.', ',')}</b></div>`).join('')}</div>
        <div class="hd-card hd-3d"><h4>${tt('Profil 3D tegakan · plot 20 × 20 m', '3D stand profile · 20 × 20 m plot')}</h4><div class="hd-gl" id="hd-gl"></div><div class="hd-lg">${SP.map(([n], i) => `<span><i style="background:${P[i]}"></i>${n.split(' ')[0][0]}. ${n.split(' ')[1]}</span>`).join('')}</div></div>
      </div>
      <div class="hd-card hd-dc"><h4>${tt('Sebaran kelas diameter', 'Diameter class distribution')} <small>(ind/ha)</small></h4>
        <svg viewBox="0 0 520 92" class="hd-hist"><rect x="30" y="8" width="482" height="70" fill="none" stroke="var(--hd-ax)"/>${[0, .5, 1].map(f => `<path d="M26 ${78 - f * 66}H30" stroke="var(--hd-ax)"/><text x="24" y="${81 - f * 66}" text-anchor="end">${Math.round(f * max)}</text>`).join('')}${dc.map((v, i) => `<rect x="${40 + i * 67}" y="${78 - v / max * 66}" width="58" height="${v / max * 66}" fill="${P[i % 10]}" stroke="var(--hd-ax)" stroke-width=".6"/><text x="${67 + i * 67}" y="90" text-anchor="middle">${10 + i * 10}–${20 + i * 10}</text>`).join('')}<path d="M67 ${78 - 66}C 140 50, 260 66, 470 74" fill="none" stroke="var(--hd-ax)" stroke-width="1.4" stroke-dasharray="5 4"/></svg></div>
    </div>`;
  }

  async function gl3d(host) {
    let THREE; try { THREE = await import(`https://esm.sh/three@${V}`); } catch (e) { host.classList.add('off'); return; }
    const W = () => host.clientWidth, H = () => host.clientHeight;
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); r.setClearColor(0, 0); host.appendChild(r.domElement);
    const scene = new THREE.Scene();
    const asp = W() / H(), S = 12.5;
    const cam = new THREE.OrthographicCamera(-S * asp, S * asp, S, -S, .1, 200); cam.position.set(30, 20, 30); cam.lookAt(0, 7, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c2cc, 1.25));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(12, 30, 8); scene.add(sun);
    const g = new THREE.Group(); scene.add(g);
    // lereng: bidang 20×20 m sedikit miring, grid 5 m
    const slope = (x, z) => x * .12 + Math.sin(z * .25) * .4;
    const pg = new THREE.PlaneGeometry(20, 20, 20, 20); pg.rotateX(-Math.PI / 2);
    const pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) pp.setY(i, slope(pp.getX(i), pp.getZ(i))); pg.computeVertexNormals();
    g.add(new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: 0xeef1f4, roughness: 1, side: THREE.DoubleSide })));
    const lineM = new THREE.LineBasicMaterial({ color: 0xc3cad2 }), edgeM = new THREE.LineBasicMaterial({ color: 0x57606a });
    const ln = (pts, m) => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => new THREE.Vector3(x, slope(x, z) + .03, z))), m));
    for (let k = -10; k <= 10; k += 5) { const a = [], b = []; for (let s = -10; s <= 10; s += 1) { a.push([k, s]); b.push([s, k]); } ln(a, k === -10 || k === 10 ? edgeM : lineM); ln(b, k === -10 || k === 10 ? edgeM : lineM); }
    // pohon: batang (tinggi bebas cabang) + tajuk elipsoid berwarna menurut spesies
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
    const stemM = new THREE.MeshStandardMaterial({ color: 0x7a6a5c, roughness: .9 });
    const crowns = [];
    for (let i = 0; i < 22; i++) {
      const x = (rnd() - .5) * 18.5, z = (rnd() - .5) * 18.5, sp = Math.min(4, Math.floor(rnd() * rnd() * 6)), h = 6 + rnd() * 14, d = .18 + h / 70, y0 = slope(x, z);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(d * .8, d, h * .62, 8), stemM); stem.position.set(x, y0 + h * .31, z); g.add(stem);
      const cw = .9 + h * .09;
      const cr = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshStandardMaterial({ color: P[sp], roughness: .75, transparent: true, opacity: .92 }));
      cr.scale.set(cw, h * .17, cw); cr.position.set(x, y0 + h * .7, z); cr.userData = { y: cr.position.y, ph: rnd() * 6 }; g.add(cr); crowns.push(cr);
    }
    // sumbu tinggi dengan tanda tiap 5 m
    const ax = []; ax.push(new THREE.Vector3(-10, slope(-10, -10), -10), new THREE.Vector3(-10, 22, -10)); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ax), edgeM));
    for (let y = 5; y <= 20; y += 5) g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-10, y, -10), new THREE.Vector3(-10.8, y, -10)]), edgeM));
    let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(host);
    new ResizeObserver(() => { if (!W() || !H()) return; r.setSize(W(), H()); const a = W() / H(); cam.left = -S * a; cam.right = S * a; cam.updateProjectionMatrix(); }).observe(host);
    let drag = null, rotV = .0025;
    host.addEventListener('pointerdown', e => { drag = e.clientX; host.setPointerCapture(e.pointerId); });
    host.addEventListener('pointermove', e => { if (drag != null) { g.rotation.y += (e.clientX - drag) * .01; drag = e.clientX; } });
    host.addEventListener('pointerup', () => drag = null);
    const clock = new THREE.Clock();
    (function loop() {
      requestAnimationFrame(loop);
      if (!vis || document.hidden || !document.body.classList.contains('landing')) return;
      const t = clock.getElapsedTime();
      if (drag == null) g.rotation.y += rotV;
      crowns.forEach(c => { c.position.y = c.userData.y + Math.sin(t * 1.2 + c.userData.ph) * .06; });
      r.render(scene, cam);
    })();
    host.classList.add('on');
  }

  function mount() {
    const hero = document.querySelector('#pg-landing .lp-hero'); if (!hero) return setTimeout(mount, 300);
    hero.querySelector('#lp-3d')?.remove();
    if (hero.querySelector('#lp-dash')) return;
    const d = document.createElement('div'); d.id = 'lp-dash'; d.innerHTML = dashHTML();
    const hg = hero.querySelector('.lp-hg') || hero; hg.appendChild(d);
    hero.classList.add('has-dash');
    try { const c = document.createElement('canvas'); if (c.getContext('webgl2') || c.getContext('webgl')) { const go = () => gl3d(d.querySelector('#hd-gl')); 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 400); } } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
