// ===== Sistem desain: huruf Inter, sidebar berkelompok dengan ikon garis, label pendek =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  // huruf antarmuka: Inter (dipakai luas di aplikasi data); angka tabular untuk tabel
  if (!document.getElementById('eb-inter')) {
    const l = document.createElement('link'); l.id = 'eb-inter'; l.rel = 'stylesheet'; l.href = 'https://rsms.me/inter/inter.css'; document.head.appendChild(l);
  }

  // tema grafik bawaan: matplotlib (gaya ilmiah); sekali migrasi dari tema lama
  try { if (!localStorage.getItem('eb-ct-v2')) { localStorage.setItem('eb-ct', 'mpl'); localStorage.setItem('eb-ct-v2', '1'); document.body.dataset.ct = 'mpl'; try { CT = 'mpl'; } catch (e) { } } } catch (e) { }
  // urutan dan kelompok menu sidebar
  const GROUPS = [['menu'], ['data'], ['analisis', 'eksplorasi', 'statistik', 'komunitas', 'notebook'], ['profil', 'peta', 'editor'], ['belajar', 'panduan']];
  const LABEL = () => ({ menu: tt('Beranda', 'Home'), data: tt('Data', 'Data'), analisis: tt('Analisis', 'Analysis'), eksplorasi: tt('Eksplorasi', 'Explore'), statistik: tt('Statistik', 'Statistics'), komunitas: tt('Komunitas', 'Community'), notebook: 'Notebook', profil: tt('Profil 3D', '3D profile'), peta: tt('Peta', 'Map'), editor: tt('Plot studio', 'Plot studio'), belajar: tt('Belajar', 'Learn'), panduan: tt('Panduan', 'Guide') });
  const keyOf = a => a.dataset.go || a.dataset.ic || '';

  function side() {
    const sd = document.getElementById('side'); if (!sd || !window.ebIcons?.line) return false;
    const items = [...sd.querySelectorAll(':scope > .nl')]; if (!items.length) return false;
    const by = Object.fromEntries(items.map(a => [keyOf(a), a]));
    if (!by.notebook && !sd.dataset.nbw) { sd.dataset.nbw = 1; setTimeout(side, 1200); } // menu notebook disisipkan belakangan
    const L = LABEL();
    sd.querySelectorAll(':scope > .sb-sep').forEach(x => x.remove());
    const rslot = sd.querySelector(':scope > .rslot');
    GROUPS.forEach((g, gi) => {
      if (gi) { const s = document.createElement('i'); s.className = 'sb-sep'; s.setAttribute('aria-hidden', 'true'); sd.appendChild(s); }
      g.forEach(k => { const a = by[k]; if (!a) return; sd.appendChild(a);
        if (!a.querySelector('.sb-ic')) { const old = a.querySelector('.ms, .ebi'); const ic = document.createElement('span'); ic.className = 'sb-ic'; ic.innerHTML = ebIcons.line(k, 22); if (old) old.replaceWith(ic); else a.prepend(ic); }
        let lb = a.querySelector('.sb-lb'); if (!lb) { lb = document.createElement('span'); lb.className = 'sb-lb'; a.appendChild(lb); a.querySelectorAll(':scope > span:not(.sb-ic):not(.sb-lb)').forEach(x => x.hidden = true); }
        lb.textContent = L[k] || lb.textContent; a.title = L[k] || ''; a.setAttribute('aria-label', L[k] || '');
      });
    });
    // menu lain yang tidak terkelompok tetap di bawah
    items.forEach(a => { if (!GROUPS.flat().includes(keyOf(a))) sd.appendChild(a); });
    if (rslot) sd.prepend(rslot);
    document.body.classList.add('sb2');
    window.dispatchEvent(new Event('resize'));
    return true;
  }
  // logo: tanda batang berwarna yang membentuk pohon + wordmark
  const MARK = '<svg viewBox="0 0 32 32" aria-hidden="true" class="eb-mark"><rect x="13" y="3.5" width="6" height="3.6" rx="1.8" fill="#4E79A7"/><rect x="10" y="8.9" width="12" height="3.6" rx="1.8" fill="#76B7B2"/><rect x="7" y="14.3" width="18" height="3.6" rx="1.8" fill="#59A14F"/><rect x="4" y="19.7" width="24" height="3.6" rx="1.8" fill="#F28E2B"/><rect x="14.3" y="25.1" width="3.4" height="4.4" rx="1.2" fill="#9C755F"/></svg>';
  function logo() { const l = document.querySelector('header.top .logo'); if (!l || l.dataset.v === '2') return; l.dataset.v = '2'; l.innerHTML = MARK + '<span class="eb-wm"><b>Eco</b>Biometrics</span>'; }
  window.ebMark = MARK;
  // latar beranda: ikon buram berwarna dengan efek paralaks (gulir + kursor)
  function parallax() {
    const pg = document.getElementById('pg-landing'); if (!pg || !window.ebIcons || pg.querySelector('#lp-par')) return;
    const L = document.createElement('div'); L.id = 'lp-par'; L.setAttribute('aria-hidden', 'true');
    const ids = ['analisis', 'eksplorasi', 'statistik', 'komunitas', 'peta', 'data', 'editor', 'belajar', 'veg', 'mang', 'demo', 'analisis', 'peta', 'statistik', 'data', 'eksplorasi'];
    const rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(11);
    L.innerHTML = ids.map((id, i) => { const z = .25 + rnd() * .9, sz = Math.round(44 + z * 90), x = i % 2 ? 84 + rnd() * 12 : rnd() * 9, y = 2 + i * 6.2 + rnd() * 3; return `<span class="pi" data-z="${z.toFixed(2)}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--b:${(z < .55 ? 7 : z < .85 ? 3 : 0.6).toFixed(1)}px;--o:${(.18 + z * .3).toFixed(2)};--r:${Math.round(rnd() * 40 - 20)}deg">${ebIcons.glyph(id, sz)}</span>`; }).join('');
    pg.prepend(L);
    const its = [...L.children]; let mx = 0, my = 0, raf = 0;
    const draw = () => { raf = 0; const sy = scrollY; its.forEach(e => { const z = +e.dataset.z; e.style.transform = `translate3d(${(mx * z * 26).toFixed(1)}px,${(-sy * z * .35 + my * z * 18).toFixed(1)}px,0) rotate(var(--r))`; }); };
    const req = () => { if (!raf && document.body.classList.contains('landing')) raf = requestAnimationFrame(draw); };
    addEventListener('scroll', req, { passive: true });
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; req(); }, { passive: true });
    draw();
  }
  function init() { logo(); parallax(); if (!side()) return setTimeout(init, 300); document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setTimeout(side, 80))); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.ebDesign = { side };
})();
