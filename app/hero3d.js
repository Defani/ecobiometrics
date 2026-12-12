// ===== Hero: profil tegakan 3D gaya kawat (model tajuk BiometTrics) + slideshow rumus ekologi =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);

  async function gl3d(host) {
    let n = 0; while (!window.ebProfil && n++ < 60) await new Promise(r => setTimeout(r, 150));
    const P = window.ebProfil; if (!P) return;
    let L; try { L = await P.lib(); } catch (e) { return; }
    const T = P.demo(); P.prime(T);
    const v = new P.Forest3D(host, L, { trees: T, plot: { w: 20, h: 20 }, mode: 'wire', wirePal: ['#27ae60', '#f2994a', '#2d9cdb', '#eb5757', '#9b51e0', '#d4a017'], parts: { crown: true, branches: true, leaves: false, roots: true }, rot: true, rotSpeed: 1, nat: true, transparent: true, zoom: false, camK: .74, gridColor: 0xb7c4a8, groundColor: 0xf3f5ef });
    host.classList.add('on');
    // gaya SExI-FS Studio: palet spesies berbasis hash nama, tanah krem + grid merah 1 m, akar merah
    const SXP = ['#6fcf97', '#f2c94c', '#56ccf2', '#eb5757', '#bb6bd9', '#f2994a', '#27ae60', '#2d9cdb', '#e0b0ff', '#a3d977', '#ffb4a2', '#9bc1bc', '#d4a373', '#8ecae6', '#ffafcc', '#cdb4db', '#b5e48c', '#ffd166'];
    v.o.wireFn = sp => { let h = 0; for (const c of String(sp)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return SXP[h % SXP.length]; };
    v.o.rootColor = 0xe02020;
    const MODES = [['wire', tt('KAWAT', 'WIREFRAME')], ['real', tt('REALISTIS', 'REALISTIC')]];
    const setMode = m => { v.o.mode = m; v.o.parts.leaves = m !== 'wire'; v.o.parts.roots = m === 'wire'; v.o.parts.branches = true; v.mats.clear(); v.update();
      v.gm?.material.color.setHex(m === 'wire' ? 0xe9d9a0 : 0xf3f5ef); v.gl?.material.color.setHex(m === 'wire' ? 0xd2405a : 0xb7c4a8); };
    const hud = document.getElementById('hd-hud'), n0 = T.length, hm = (T.reduce((a, t) => a + t.height, 0) / n0).toFixed(1).replace('.', ',');
    const top = Math.max(8, ...T.map(t => t.height)), R = Math.max(20, top * 1.25), k = .74, ty = top * .42;
    const VIEWS = [
      [tt('3D', '3D'), [R * 1.15 * k, R * .7 * k, R * 1.35 * k], [0, ty, 0], true],
      [tt('VERTIKAL', 'VERTICAL'), [0, ty, R * 2.05 * k], [0, ty, 0], false],
      [tt('HORIZONTAL', 'HORIZONTAL'), [0, R * 2.35 * k, .01], [0, 0, 0], false],
    ];
    let mi = 0; setMode('wire');
    const cam = v.camera, ctl = v.controls; let i = 0, tw = 0;
    const go = () => { const [l, P1, T1, rot] = VIEWS[i]; ctl.autoRotate = false; cancelAnimationFrame(tw);
      const p0 = cam.position.clone(), t0 = ctl.target.clone(), st = performance.now(), D = 850;
      const step = now => { const u = Math.min(1, (now - st) / D), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        cam.position.set(p0.x + (P1[0] - p0.x) * e, p0.y + (P1[1] - p0.y) * e, p0.z + (P1[2] - p0.z) * e);
        ctl.target.set(t0.x + (T1[0] - t0.x) * e, t0.y + (T1[1] - t0.y) * e, t0.z + (T1[2] - t0.z) * e); ctl.update();
        if (u < 1) tw = requestAnimationFrame(step); else ctl.autoRotate = rot; };
      tw = requestAnimationFrame(step);
      if (hud) hud.innerHTML = `<span>PLOT 20 × 20 m</span><span>N ${n0}</span><span class="on">${MODES[mi][1]}</span>${VIEWS.map((x, j) => `<span class="${j === i ? 'on' : ''}">${x[0]}</span>`).join('')}`; };
    go();
    setInterval(() => { if (!document.body.classList.contains('landing') || document.hidden) return; i = (i + 1) % VIEWS.length; if (!i) { mi = (mi + 1) % MODES.length; setMode(MODES[mi][0]); } go(); }, 3200);
  }

  // ---------- slideshow rumus ekologi ----------
  const F = () => [
    { w: 'Claude_Shannon', who: 'Claude E. Shannon', yr: '1916–2001', name: tt('Indeks keanekaragaman Shannon–Wiener', 'Shannon–Wiener diversity index'), f: 'H′ = −Σ p<sub>i</sub> ln p<sub>i</sub>', d: tt('Mengukur ketidakpastian memilih satu individu secara acak; makin tinggi, makin beragam komunitasnya. p<sub>i</sub> adalah proporsi individu spesies ke-i.', 'Measures the uncertainty of picking one individual at random; higher means a more diverse community. p<sub>i</sub> is the proportion of species i.'), ref: 'Shannon (1948), Bell System Technical Journal 27: 379–423' },
    { w: 'Edward_H._Simpson', who: 'Edward H. Simpson', yr: '1922–2019', name: tt('Indeks dominansi Simpson', 'Simpson dominance index'), f: 'D = Σ p<sub>i</sub><sup>2</sup> &nbsp;·&nbsp; 1 − D', d: tt('Peluang dua individu yang diambil acak berasal dari spesies yang sama. 1 − D dipakai sebagai indeks keanekaragaman.', 'Probability that two individuals drawn at random belong to the same species. 1 − D is used as a diversity index.'), ref: 'Simpson (1949), Nature 163: 688' },
    { w: 'John_T._Curtis', who: 'John T. Curtis', yr: '1913–1961', name: tt('Indeks Nilai Penting', 'Importance Value Index'), f: 'INP = KR + FR + DR', d: tt('Penjumlahan kerapatan relatif, frekuensi relatif, dan dominansi relatif; menunjukkan peranan suatu spesies dalam komunitas (maks. 300%).', 'Sum of relative density, frequency and dominance; shows a species’ role in the community (max. 300%).'), ref: 'Curtis & McIntosh (1951), Ecology 32: 476–496' },
    { w: 'E._C._Pielou', who: 'Evelyn C. Pielou', yr: '1924–2016', name: tt('Indeks kemerataan Pielou', 'Pielou evenness index'), f: 'J′ = H′ / ln S', d: tt('Membandingkan H′ dengan nilai maksimumnya; 1 berarti semua spesies sama melimpah.', 'Compares H′ with its maximum; 1 means all species are equally abundant.'), ref: 'Pielou (1966), Journal of Theoretical Biology 13: 131–144' },
    { w: 'Ramon_Margalef', who: 'Ramon Margalef', yr: '1919–2004', name: tt('Indeks kekayaan Margalef', 'Margalef richness index'), f: 'R = (S − 1) / ln N', d: tt('Kekayaan spesies yang dikoreksi terhadap jumlah individu N, sehingga plot berukuran berbeda dapat dibandingkan.', 'Species richness corrected for the number of individuals N, so plots of different size can be compared.'), ref: 'Margalef (1958), Information theory in ecology' },
    { w: 'Paul_Jaccard', who: 'Paul Jaccard', yr: '1868–1944', name: tt('Koefisien kemiripan Jaccard', 'Jaccard similarity coefficient'), f: 'J = a / (a + b + c)', d: tt('Proporsi spesies bersama (a) terhadap seluruh spesies di dua plot; dasar dendrogram kemiripan komunitas.', 'Share of species in common (a) among all species in two plots; the basis of community similarity dendrograms.'), ref: 'Jaccard (1912), New Phytologist 11: 37–50' },
    { w: 'Thorvald_Sørensen', who: 'Thorvald Sørensen', yr: '1902–1973', name: tt('Indeks kesamaan Sørensen', 'Sørensen similarity index'), f: 'QS = 2C / (A + B)', d: tt('Seperti Jaccard tetapi memberi bobot ganda pada spesies bersama C; A dan B adalah jumlah spesies tiap plot.', 'Like Jaccard but double-weights the shared species C; A and B are the species counts of each plot.'), ref: 'Sørensen (1948), Biologiske Skrifter 5: 1–34' },
    { w: 'Masaaki_Morisita', who: 'Masaaki Morisita', yr: '1915–1997', name: tt('Indeks penyebaran Morisita', 'Morisita dispersion index'), f: 'I<sub>d</sub> = n · Σ x<sub>i</sub>(x<sub>i</sub> − 1) / [N(N − 1)]', d: tt('Menguji pola sebaran individu: I<sub>d</sub> ≈ 1 acak, &gt; 1 mengelompok, &lt; 1 seragam.', 'Tests the spatial pattern: I<sub>d</sub> ≈ 1 random, &gt; 1 clumped, &lt; 1 uniform.'), ref: 'Morisita (1959), Mem. Fac. Sci. Kyushu Univ. E 2: 215–235' },
  ];
  const PHOTO = {};
  async function photo(title) {
    if (title in PHOTO) return PHOTO[title];
    try { const r = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title)); const j = await r.json(); PHOTO[title] = j.thumbnail?.source ? { src: j.thumbnail.source, page: j.content_urls?.desktop?.page } : null; } catch (e) { PHOTO[title] = null; }
    return PHOTO[title];
  }
  let cur = 0, timer = 0;
  function slide(box, i) {
    const S = F(); cur = (i + S.length) % S.length; const s = S[cur], nm = s.who.split(' '), ini = nm[0][0] + nm[nm.length - 1][0];
    box.querySelector('.rs-stage').innerHTML = `<figure class="rs-ph" data-w="${s.w}"><span class="rs-ini">${ini}</span></figure>
      <div class="rs-tx"><small>${tt('Rumus', 'Formula')} ${cur + 1} / ${S.length}</small><h3>${s.name}</h3><div class="rs-f">${s.f}</div><p>${s.d}</p>
      <p class="rs-who"><b>${s.who}</b> (${s.yr}) · <span>${s.ref}</span></p></div>`;
    box.querySelectorAll('.rs-dots button').forEach((b, k) => b.classList.toggle('on', k === cur));
    photo(s.w).then(p => { const fg = box.querySelector(`.rs-ph[data-w="${s.w}"]`); if (fg && p) fg.innerHTML = `<img src="${p.src}" alt="${s.who}" loading="lazy" referrerpolicy="no-referrer"><figcaption>${tt('Foto', 'Photo')}: <a href="${p.page}" target="_blank" rel="noopener">Wikipedia / Wikimedia Commons</a></figcaption>`; });
    clearTimeout(timer); timer = setTimeout(() => slide(box, document.body.classList.contains('landing') && !box.matches(':hover') ? cur + 1 : cur), 7000);
  }
  function slides(after) {
    document.getElementById('lp-rumus')?.remove(); return; // slideshow dihapus atas permintaan
    const sec = document.createElement('div'); sec.className = 'lp-sec'; sec.id = 'lp-rumus';
    sec.innerHTML = `<div class="lp-w"><div class="rs-hd"><span class="fl-kick">${tt('Di balik setiap angka', 'Behind every number')}</span><h2>${tt('Rumus ekologi dan penemunya', 'Ecological formulas and their authors')}</h2></div>
      <div class="rs"><button class="rs-nav" data-d="-1" aria-label="${tt('Sebelumnya', 'Previous')}"><span class="ms">chevron_left</span></button><div class="rs-stage"></div><button class="rs-nav" data-d="1" aria-label="${tt('Berikutnya', 'Next')}"><span class="ms">chevron_right</span></button></div>
      <div class="rs-dots">${F().map((_, k) => `<button data-k="${k}" aria-label="${k + 1}"></button>`).join('')}</div></div>`;
    after.after(sec);
    sec.addEventListener('click', e => { const b = e.target.closest('[data-d],[data-k]'); if (!b) return; slide(sec, b.dataset.k != null ? +b.dataset.k : cur + +b.dataset.d); });
    slide(sec, 0);
  }

  function mount() {
    const hero = document.querySelector('#pg-landing .lp-hero'); if (!hero) return setTimeout(mount, 300);
    hero.querySelector('#lp-3d')?.remove();
    if (!hero.querySelector('#lp-dash')) {
      const d = document.createElement('div'); d.id = 'lp-dash'; d.className = 'solo';
      d.innerHTML = `<div id="hd-gl" class="hd-solo" aria-label="${tt('Profil tegakan tiga dimensi', '3D stand profile')}"></div><div class="hd-hud" id="hd-hud"></div><p class="hd-solocap">${tt('Profil tegakan plot 20 × 20 m · tajuk 8 arah, cabang, dan akar', 'Stand profile, 20 × 20 m plot · 8-direction crowns, branches and roots')}</p>`;
      (hero.querySelector('.lp-hg') || hero).appendChild(d); hero.classList.add('has-dash');
      try { const c = document.createElement('canvas'); if (c.getContext('webgl2') || c.getContext('webgl')) gl3d(d.querySelector('#hd-gl')); } catch (e) { }
    }
    slides(hero);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
