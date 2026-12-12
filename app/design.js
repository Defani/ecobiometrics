// ===== Sistem desain: huruf Inter, sidebar berkelompok dengan ikon garis, label pendek =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  // huruf antarmuka: Inter (dipakai luas di aplikasi data); angka tabular untuk tabel
  if (!document.getElementById('eb-inter')) {
    const l = document.createElement('link'); l.id = 'eb-inter'; l.rel = 'stylesheet'; l.href = 'https://rsms.me/inter/inter.css'; document.head.appendChild(l);
  }

  // tema grafik bawaan: matplotlib (gaya ilmiah); sekali migrasi dari tema lama
  try { if (!localStorage.getItem('eb-ct-v3')) { localStorage.setItem('eb-ct', 'jurnal'); localStorage.setItem('eb-ct-v3', '1'); document.body.dataset.ct = 'jurnal'; try { CT = 'jurnal'; } catch (e) { } } } catch (e) { }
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
  const MARK = '<svg viewBox="0 0 32 32" aria-hidden="true" class="eb-mark"><rect x="13" y="3.5" width="6" height="3.6" rx="1.8" fill="#95c47a"/><rect x="10" y="8.9" width="12" height="3.6" rx="1.8" fill="#52b788"/><rect x="7" y="14.3" width="18" height="3.6" rx="1.8" fill="#2d6a4f"/><rect x="4" y="19.7" width="24" height="3.6" rx="1.8" fill="#1b4332"/><rect x="14.3" y="25.1" width="3.4" height="4.4" rx="1.2" fill="#9C755F"/></svg>';
  function logo() { const l = document.querySelector('header.top .logo'); if (!l || l.dataset.v === '2') return; l.dataset.v = '2'; l.innerHTML = MARK + '<span class="eb-wm"><b>Eco</b>Biometrics</span>'; }
  window.ebMark = MARK;
  // latar beranda: ikon buram berwarna dengan efek paralaks (gulir + kursor)
  function parallax() {
    return; // ikon buram latar dihapus atas permintaan
    const pg = document.getElementById('pg-landing'); if (!pg || !window.ebIcons || pg.querySelector('#lp-par')) return;
    const L = document.createElement('div'); L.id = 'lp-par'; L.setAttribute('aria-hidden', 'true');
    // potongan figur ilmiah bergaris tipis (tanpa kotak latar)
    const C = ['#2d6a4f', '#95a83a', '#8c6a46', '#52b788', '#1b4332', '#b5a642'];
    const rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(11);
    const F = [
      c => `<path d="M10 90V10M10 90h100" stroke="#333"/>${Array.from({ length: 22 }, (_, i) => { const x = 16 + i * 4.2, y = 82 - i * 2.6 + (rnd() - .5) * 18; return `<circle cx="${x}" cy="${y}" r="2.2" fill="${c}"/>`; }).join('')}<path d="M14 84L108 26" stroke="#000" stroke-dasharray="4 3"/>`,
      c => `<path d="M10 90V10M10 90h100" stroke="#333"/>${[30, 52, 70, 58, 40, 26, 14, 8].map((h, i) => `<rect x="${14 + i * 12}" y="${90 - h}" width="11" height="${h}" fill="${c}" fill-opacity=".8" stroke="#222" stroke-width=".6"/>`).join('')}`,
      c => `<path d="M10 90V10M10 90h100" stroke="#333"/>${[[30, 30, 60, 45], [62, 22, 50, 36], [94, 40, 72, 58]].map(([x, a, b, m]) => `<path d="M${x} ${a - 12}V${a}M${x} ${b}V${b + 14}M${x - 5} ${a - 12}h10M${x - 5} ${b + 14}h10" stroke="#222"/><rect x="${x - 10}" y="${a}" width="20" height="${b - a}" fill="${c}" fill-opacity=".55" stroke="#222"/><path d="M${x - 10} ${m}h20" stroke="#000" stroke-width="2"/>`).join('')}`,
      c => `<path d="M14 92V62H34V92M24 62V44H60M48 92V72H68V92M58 72V44M42 44V20H96V92" stroke="${c}" stroke-width="2" fill="none"/><path d="M6 20H112" stroke="#999" stroke-dasharray="2 3"/>`,
      c => [0, 1, 2, 3, 4].map(k => `<ellipse cx="60" cy="50" rx="${14 + k * 10}" ry="${9 + k * 7}" transform="rotate(${-18 + k * 4} 60 50)" stroke="${c}" stroke-opacity="${1 - k * .15}" fill="none"/>`).join(''),
      c => `<path d="M10 90V10M10 90h100" stroke="#333"/>${[0, 1, 2].map(k => `<path d="M10 ${80 - k * 14}${Array.from({ length: 10 }, (_, i) => `L${20 + i * 10} ${80 - k * 14 - Math.log(i + 2) * (10 + k * 6) + (rnd() - .5) * 4}`).join('')}" stroke="${C[k]}" stroke-width="1.8" fill="none"/>`).join('')}`,
      c => `<path d="M8 56h104M60 8v96" stroke="#bbb" stroke-dasharray="3 3"/>${[[0, '#1f77b4'], [1, '#ff7f0e'], [2, '#2ca02c']].map(([k, col]) => `<ellipse cx="${36 + k * 24}" cy="${44 + k * 10}" rx="20" ry="13" stroke="${col}" fill="${col}" fill-opacity=".12" transform="rotate(${20 - k * 15} ${36 + k * 24} ${44 + k * 10})"/>${Array.from({ length: 6 }, () => `<circle cx="${36 + k * 24 + (rnd() - .5) * 26}" cy="${44 + k * 10 + (rnd() - .5) * 16}" r="2" fill="${col}"/>`).join('')}`).join('')}`,
      c => `<path d="M10 92H110" stroke="#333"/>${[[24, 46, 20], [48, 70, 16], [72, 40, 22], [96, 60, 14]].map(([x, h, w]) => `<path d="M${x} 92V${92 - h * .55}" stroke="#6b4a2e" stroke-width="2.5"/><ellipse cx="${x}" cy="${92 - h * .75}" rx="${w * .6}" ry="${h * .3}" fill="${c}" fill-opacity=".55" stroke="#2a3a22"/>`).join('')}`,
    ];
    const IC = ['forest', 'straighten', 'park', 'eco', 'stacked_line_chart', 'map', 'grass', 'terrain', 'landscape', 'bar_chart'];
    const N = 10;
    L.innerHTML = Array.from({ length: N }, (_, i) => { const z = .25 + rnd() * .9, sz = Math.round(44 + z * 56), x = i % 2 ? 86 + rnd() * 9 : rnd() * 8, y = 4 + i * 9.5 + rnd() * 3;
      return `<span class="pi pic" data-z="${z.toFixed(2)}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--b:${(z < .55 ? 4 : z < .85 ? 1.6 : .3).toFixed(1)}px;--o:${(.16 + z * .26).toFixed(2)};--r:0deg;color:${C[i % C.length]};font-size:${sz}px"><span class="ms">${IC[i % IC.length]}</span></span>`; }).join('');
    pg.prepend(L);
    const its = [...L.children]; let mx = 0, my = 0, raf = 0;
    const draw = () => { raf = 0; const sy = scrollY; its.forEach(e => { const z = +e.dataset.z; e.style.transform = `translate3d(${(mx * z * 26).toFixed(1)}px,${(-sy * z * .35 + my * z * 18).toFixed(1)}px,0) rotate(var(--r))`; }); };
    const req = () => { if (!raf && document.body.classList.contains('landing')) raf = requestAnimationFrame(draw); };
    addEventListener('scroll', req, { passive: true });
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; req(); }, { passive: true });
    draw();
  }
  function floaty() {
    const pg = document.getElementById('pg-landing'); if (!pg) return;
    const sel = '.lp-hero h1, .lp-hero .lp-txt p, .lp-hero .lp-cta, .lp-hero .lp-links, #lp-dash, .fl-head, #lp-flow .nd, #lp-flow .ng-insp, #lp-rumus .rs-hd, #lp-rumus .rs-ph, #lp-rumus .rs-tx, .lp-mods .bx, #lp-scene .lp-w';
    const io = floaty.io || (floaty.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('pre'); floaty.io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }));
    pg.querySelectorAll(sel).forEach((el, k) => { if (el.dataset.fz) return; el.dataset.fz = (0.03 + (k % 5) * 0.025).toFixed(3); el.classList.add('eb-float', 'pre'); io.observe(el); });
    if (floaty.on) return; floaty.on = 1; let raf = 0;
    const run = () => { raf = 0; if (!document.body.classList.contains('landing')) return; const vh = innerHeight; pg.querySelectorAll('.eb-float').forEach(el => { const r = el.getBoundingClientRect(), c = r.top + r.height / 2 - vh / 2; el.style.transform = `translate3d(0,${(-c * +el.dataset.fz).toFixed(1)}px,0)`; }); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
    new MutationObserver(() => requestAnimationFrame(() => { floaty(); run(); })).observe(pg, { childList: true, subtree: true });
    run();
  }
  // penggaris ukur di tepi kanan + label seksi bernomor + indeks seksi (beranda)
  function ruler() {
    const pg = document.getElementById('pg-landing'); if (!pg) return;
    const SEC = () => [
      [pg.querySelector('.lp-hero'), tt('Profil tegakan', 'Stand profile'), tt('Plot 20 × 20 m · model tajuk 8 arah', '20 × 20 m plot · 8-direction crown model')],
      [document.getElementById('lp-rumus'), tt('Rumus ekologi', 'Ecological formulas'), tt('8 indeks · sumber primer', '8 indices · primary sources')],
      [document.getElementById('lp-scene'), tt('Di lapangan', 'In the field'), tt('Dari pita ukur ke grafik', 'From tape to chart')],
      [document.getElementById('lp-flow'), tt('Alur kerja', 'Workflow'), tt('12 langkah · 5 fase', '12 steps · 5 phases')],
      [document.getElementById('lmods')?.closest('.lp-sec'), tt('Modul', 'Modules'), tt('Tangkapan layar asli', 'Real screenshots')],
      [document.getElementById('lp-about'), tt('Sitasi', 'Cite'), 'APA 7 · BibTeX'],
    ].filter(x => x[0]);
    const L = SEC();
    L.forEach(([el, name, meta], i) => { if (!i) return; let lb = el.querySelector(':scope .sx-lb'); if (!lb) { lb = document.createElement('div'); lb.className = 'sx-lb'; const w = el.querySelector('.lp-w') || el.firstElementChild || el; w.prepend(lb); } lb.innerHTML = `<span>${String(i + 1).padStart(2, '0')} / ${name.toUpperCase()}</span><span>${meta.toUpperCase()}</span>`; });
    let r = document.getElementById('sx-ruler');
    if (!r) {
      r = document.createElement('div'); r.id = 'sx-ruler'; r.setAttribute('aria-hidden', 'true');
      r.innerHTML = `<div class="sx-tk">${Array.from({ length: 101 }, (_, k) => `<i class="${k % 10 ? (k % 5 ? '' : 'm') : 'l'}">${k % 10 ? '' : `<em>${k}</em>`}</i>`).join('')}</div><b class="sx-mk"><span>00%</span></b>`;
      document.body.appendChild(r);
      const nav = document.createElement('nav'); nav.id = 'sx-idx'; nav.setAttribute('aria-label', tt('Bagian halaman', 'Page sections')); document.body.appendChild(nav);
      const upd = () => { if (!document.body.classList.contains('landing')) return; const h = document.documentElement.scrollHeight - innerHeight, k = h > 0 ? scrollY / h : 0;
        r.querySelector('.sx-mk').style.top = (k * 100).toFixed(2) + '%'; r.querySelector('.sx-mk span').textContent = String(Math.round(k * 100)).padStart(2, '0') + '%';
        const cur = SEC(); let a = 0; cur.forEach(([el], i) => { if (el.getBoundingClientRect().top < innerHeight * .45) a = i; });
        nav.innerHTML = cur.map(([, n], i) => `<a data-i="${i}" class="${i === a ? 'on' : ''}">${n}</a>`).join(''); };
      nav.addEventListener('click', e => { const a = e.target.closest('[data-i]'); if (!a) return; SEC()[+a.dataset.i][0].scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); ruler.upd = upd;
    }
    ruler.upd && ruler.upd();
  }
  function init() { logo(); parallax(); setTimeout(floaty, 600); setTimeout(ruler, 900); setTimeout(ruler, 2500); addEventListener('hashchange', () => setTimeout(ruler, 400)); if (!side()) return setTimeout(init, 300); document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setTimeout(side, 80))); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.ebDesign = { side };
})();

// ===== tombol sekunder di bilah alat Data: hanya ikon, label pindah ke tooltip =====
(() => {
  const mark = () => document.querySelectorAll('#pg-data .dtool .btn:not(.p)').forEach(b => {
    const l = [...b.children].find(x => !x.classList.contains('ms')); const txt = (l?.textContent || '').trim();
    if (txt) { b.title = txt; b.setAttribute('aria-label', txt); } b.classList.add('ico');
  });
  const run = () => setTimeout(mark, 60);
  addEventListener('hashchange', run); document.addEventListener('click', e => { if (e.target.closest('[data-lang],.lang button')) run(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
