// ===== Alur kerja bertahap (halaman depan + panduan langkah di aplikasi) dan ilustrasi kartu modul =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const say = m => (typeof toast === 'function' ? toast(m) : 0);
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };

  function goSheet(title) {
    go('data');
    setTimeout(() => {
      const i = (BOOK.sheets || []).findIndex(s => String(s.title).toLowerCase() === title.toLowerCase());
      if (i >= 0) { if (typeof shGo === 'function') shGo(i); }
      else say(tt(`Lembar "${title}" belum ada. Buat proyek dengan templat Inventarisasi vegetasi, atau tambahkan lembar bernama ${title}.`, `No "${title}" sheet yet. Create a project with the Vegetation inventory template, or add a sheet named ${title}.`));
    }, 250);
  }
  const STEPS = () => [
    { k: 'proj', ph: 1, ic: 'create_new_folder', n: tt('Buat dan namai proyek', 'Create and name a project'), d: tt('Buka Beranda proyek, pilih templat <b>Inventarisasi vegetasi</b>, lalu beri nama. Lembar Pohon, Tiang, Pancang, dan Semai langsung tersusun berurutan, dan proyek tersimpan otomatis.', 'Open Project home, choose the <b>Vegetation inventory</b> template and name it. Tree, Pole, Sapling and Seedling sheets are created in order and the project saves itself.'), out: tt('Proyek bernama dengan 4 lembar', 'Named project with 4 sheets'), act: () => window.ebProj ? ebProj.open('new') : go('data') },
    { k: 'pohon', ph: 2, ic: 'park', n: tt('Isi lembar Pohon (20 × 20 m)', 'Fill the Tree sheet (20 × 20 m)'), d: tt('Individu berdiameter ≥ 20 cm. Catat nama, keliling atau diameter setinggi dada, tinggi bebas cabang, tinggi total, serta <b>posisi X–Y</b> dan <b>proyeksi tajuk x−/x+, y−/y+</b> untuk diagram profil hutan.', 'Stems ≥ 20 cm in diameter. Record name, girth or DBH, branch-free and total height, plus <b>X–Y position</b> and <b>crown extents x−/x+, y−/y+</b> for the forest profile diagram.'), out: tt('Data pohon dan profil', 'Tree and profile data'), act: () => goSheet('Pohon') },
    { k: 'tiang', ph: 2, ic: 'nature', n: tt('Isi lembar Tiang (10 × 10 m)', 'Fill the Pole sheet (10 × 10 m)'), d: tt('Diameter 10–20 cm. Kolom sama dengan pohon, termasuk posisi dan tajuk untuk profil.', 'Diameter 10–20 cm. Same columns as trees, including position and crown for the profile.'), out: tt('Data tiang', 'Pole data'), act: () => goSheet('Tiang') },
    { k: 'pancang', ph: 2, ic: 'grass', n: tt('Isi lembar Pancang (5 × 5 m)', 'Fill the Sapling sheet (5 × 5 m)'), d: tt('Diameter &lt; 10 cm dan tinggi ≥ 1,5 m. Catat nama, diameter, dan tinggi.', 'Diameter &lt; 10 cm and height ≥ 1.5 m. Record name, diameter and height.'), out: tt('Data pancang', 'Sapling data'), act: () => goSheet('Pancang') },
    { k: 'semai', ph: 2, ic: 'spa', n: tt('Isi lembar Semai (2 × 2 m)', 'Fill the Seedling sheet (2 × 2 m)'), d: tt('Tinggi &lt; 1,5 m. Cukup nama dan <b>jumlah</b> individu per spesies per plot.', 'Height &lt; 1.5 m. Name and <b>count</b> of individuals per species per plot is enough.'), out: tt('Data semai', 'Seedling data'), act: () => goSheet('Semai') },
    { k: 'cek', ph: 3, ic: 'fact_check', n: tt('Periksa data dan peran kolom', 'Check data and column roles'), d: tt('Pastikan kolom spesies, plot, tingkat, diameter, dan jumlah dikenali (label biru di atas judul kolom). Perbaiki salah ketik nama ilmiah dan sel kosong. Isi Profil proyek: judul, lokasi, tahun.', 'Make sure species, plot, stage, diameter and count columns are recognised (blue label above the header). Fix misspelt names and blanks. Fill the project profile: title, area, year.'), out: tt('Data bersih', 'Clean data'), act: () => go('data') },
    { k: 'analisis', ph: 4, ic: 'forest', n: tt('Analisis vegetasi', 'Vegetation analysis'), d: tt('Kerapatan, frekuensi, dominansi, dan INP per tingkat; indeks Shannon, Simpson, kemerataan; kelas diameter. Tabel dan paragraf hasil langsung tersusun.', 'Density, frequency, dominance and IVI per stage; Shannon, Simpson, evenness; diameter classes. Tables and result paragraphs are written for you.'), out: tt('Tabel INP dan indeks', 'IVI and index tables'), act: () => go('analisis') },
    { k: 'eksplorasi', ph: 4, ic: 'landscape', n: tt('Eksplorasi lingkungan', 'Environmental exploration'), d: tt('Lihat sebaran tingkat dan spesies terhadap elevasi, suhu, dan tutupan tajuk.', 'See stages and species against elevation, temperature and canopy cover.'), out: tt('Grafik gradien', 'Gradient charts'), act: () => go('eksplorasi') },
    { k: 'statistik', ph: 4, ic: 'query_stats', n: tt('Uji statistik', 'Statistical tests'), d: tt('Bandingkan zona atau strata (ANOVA, Kruskal-Wallis), korelasi, dan regresi; asumsi diperiksa otomatis.', 'Compare zones or strata (ANOVA, Kruskal-Wallis), correlation and regression; assumptions are checked for you.'), out: tt('Hasil uji bergaya jurnal', 'Journal-style test output'), act: () => go('statistik') },
    { k: 'komunitas', ph: 4, ic: 'eco', n: tt('Analisis komunitas', 'Community analysis'), d: tt('Kemiripan Jaccard dan Bray-Curtis, kurva akumulasi spesies, dan ordinasi.', 'Jaccard and Bray-Curtis similarity, species accumulation curves and ordination.'), out: tt('Dendrogram dan ordinasi', 'Dendrogram and ordination'), act: () => go('komunitas') },
    { k: 'peta', ph: 5, ic: 'map', n: tt('Peta dan tata letak cetak', 'Map and print layout'), d: tt('Tampilkan plot di WebGIS, warnai menurut tingkat atau zona, lalu buat peta cetak A4/A3 dengan legenda, skala, grid koordinat, dan sumber data.', 'Show plots in the WebGIS, colour by stage or zone, then build an A4/A3 print map with legend, scale, grid and sources.'), out: tt('Peta siap cetak', 'Print-ready map'), act: () => go('peta') },
    { k: 'laporan', ph: 5, ic: 'description', n: tt('Rapikan grafik dan susun bab hasil', 'Polish figures and assemble the results chapter'), d: tt('Sunting grafik di Editor plot, lalu unduh tabel, gambar bernomor, dan paragraf hasil beserta sitasi.', 'Edit charts in the plot editor, then download tables, numbered figures and result paragraphs with citations.'), out: tt('Draf bab hasil', 'Results chapter draft'), act: () => go('editor') },
  ];
  const PH = () => [null, tt('Persiapan', 'Set-up'), tt('Data lapangan', 'Field data'), tt('Pemeriksaan', 'Checking'), tt('Analisis', 'Analysis'), tt('Keluaran', 'Outputs')];
  const key = () => 'eb-flow:' + (window.ebProj?.current?.id || 'umum');
  const done = () => { try { return new Set(JSON.parse(ls.get(key()) || '[]')); } catch (e) { return new Set(); } };
  const setDone = s => ls.set(key(), JSON.stringify([...s]));
  let SEL = null;
  const nextIdx = () => { const d = done(), S = STEPS(); const i = S.findIndex(x => !d.has(x.k)); return i < 0 ? S.length - 1 : i; };

  // ---------- ilustrasi kecil per fase ----------
  const PHART = {
    1: '<svg viewBox="0 0 120 80"><rect x="22" y="14" width="76" height="54" rx="5" fill="#fff" stroke="#9cc58a"/><rect x="22" y="14" width="76" height="12" rx="5" fill="#3f7d3a"/><g fill="#e3f0dc"><rect x="30" y="32" width="26" height="6" rx="2"/><rect x="30" y="42" width="40" height="6" rx="2"/><rect x="30" y="52" width="32" height="6" rx="2"/></g><circle cx="92" cy="62" r="11" fill="#f3d29a"/><path d="M92 56v12M86 62h12" stroke="#7a5230" stroke-width="2.4"/></svg>',
    2: '<svg viewBox="0 0 120 80"><rect x="8" y="10" width="64" height="64" fill="#eef7e8" stroke="#3f7d3a" stroke-dasharray="3 2"/><rect x="8" y="10" width="32" height="32" fill="none" stroke="#6aa55c"/><rect x="8" y="10" width="16" height="16" fill="none" stroke="#9cc58a"/><rect x="8" y="10" width="6" height="6" fill="#cfe6c0"/><g fill="#3f7d3a"><circle cx="54" cy="56" r="6"/><circle cx="30" cy="54" r="4"/><circle cx="56" cy="24" r="5"/></g><g font-family="system-ui" font-size="7" fill="#2f5d34"><text x="78" y="20">20×20 Pohon</text><text x="78" y="34">10×10 Tiang</text><text x="78" y="48">5×5 Pancang</text><text x="78" y="62">2×2 Semai</text></g></svg>',
    3: '<svg viewBox="0 0 120 80"><rect x="14" y="12" width="70" height="56" rx="4" fill="#fff" stroke="#d4dccf"/><g stroke="#e5ebe1">' + [24, 34, 44, 54].map(y => `<path d="M14 ${y}h70"/>`).join('') + '</g><rect x="40" y="35" width="24" height="8" fill="#fde3cf" stroke="#e8590c"/><circle cx="88" cy="56" r="16" fill="#3f7d3a"/><path d="M80 56l6 6 10-12" stroke="#fff" stroke-width="3" fill="none"/></svg>',
    4: '<svg viewBox="0 0 120 80"><path d="M14 68V12M14 68h96" stroke="#9aa39a"/><g fill="#6aa55c"><rect x="22" y="40" width="12" height="28"/><rect x="40" y="26" width="12" height="42"/><rect x="58" y="46" width="12" height="22"/></g><path d="M78 60l8-10 8 4 10-22" stroke="#e8590c" stroke-width="2" fill="none"/><g fill="#e8590c"><circle cx="78" cy="60" r="2.2"/><circle cx="86" cy="50" r="2.2"/><circle cx="94" cy="54" r="2.2"/><circle cx="104" cy="32" r="2.2"/></g></svg>',
    5: '<svg viewBox="0 0 120 80"><rect x="10" y="10" width="62" height="60" rx="3" fill="#e7f1f6" stroke="#9db8c6"/><path d="M10 50q14-12 26-4t36-10" stroke="#7fb3c9" fill="none" stroke-width="2"/><g fill="#3f7d3a"><circle cx="26" cy="30" r="3"/><circle cx="44" cy="40" r="3"/><circle cx="58" cy="24" r="3"/></g><path d="M64 18l4-6 4 6z" fill="#2f5d34"/><rect x="78" y="16" width="34" height="46" rx="3" fill="#fff" stroke="#d4dccf"/><g fill="#cfe6c0"><rect x="84" y="24" width="22" height="4"/><rect x="84" y="32" width="18" height="3"/><rect x="84" y="38" width="22" height="3"/><rect x="84" y="44" width="14" height="3"/></g></svg>',
  };

  // ---------- bagian alur di halaman depan: 5 jalur fase + kartu penjelasan ----------
  const PHI = ['', 'demo', 'veg', 'data', 'analisis', 'peta'];
  const SHORT = () => ({ proj: tt('Buat proyek', 'Create project'), pohon: tt('Lembar Pohon', 'Tree sheet'), tiang: tt('Lembar Tiang', 'Pole sheet'), pancang: tt('Lembar Pancang', 'Sapling sheet'), semai: tt('Lembar Semai', 'Seedling sheet'), cek: tt('Periksa data', 'Check data'), analisis: tt('Analisis vegetasi', 'Vegetation analysis'), eksplorasi: tt('Eksplorasi', 'Exploration'), statistik: tt('Uji statistik', 'Statistics'), komunitas: tt('Komunitas', 'Community'), peta: tt('Peta cetak', 'Print map'), laporan: tt('Bab hasil', 'Results chapter') });
  const short = s => SHORT()[s.k] || s.n.replace(/<[^>]+>/g, '');
  let POP = null; // indeks langkah yang kartunya terbuka
  function popHTML(i) {
    const S = STEPS(), d = done(), x = S[i], ph = PH();
    return `<div class="fl-pop" role="dialog" aria-label="${short(x)}"><button class="fl-px" data-fl-close aria-label="${tt('Tutup', 'Close')}"><span class="ms">close</span></button>
      <div class="fl-art">${window.ebIcons ? ebIcons.card(PHI[x.ph], 240, 150, 100) : ''}</div>
      <div class="fl-body"><span class="fl-step">${tt('Langkah', 'Step')} ${i + 1} ${tt('dari', 'of')} ${S.length} · ${ph[x.ph]}</span><h3>${x.n}</h3><p>${x.d}</p><p class="fl-out"><span class="ms">output</span>${x.out}</p>
      <div class="fl-btns"><button class="btn p" data-fl-go="${i}"><span class="ms">play_arrow</span>${tt('Kerjakan', 'Go')}</button><button class="btn" data-fl-done="${i}"><span class="ms">${d.has(x.k) ? 'undo' : 'check'}</span>${d.has(x.k) ? tt('Belum selesai', 'Not done') : tt('Selesai', 'Done')}</button><span class="sp"></span>${i > 0 ? `<button class="btn fl-ic" data-fl="${i - 1}" aria-label="${tt('Sebelumnya', 'Previous')}"><span class="ms">chevron_left</span></button>` : ''}${i < S.length - 1 ? `<button class="btn fl-ic" data-fl="${i + 1}" aria-label="${tt('Berikutnya', 'Next')}"><span class="ms">chevron_right</span></button>` : ''}</div></div></div>`;
  }
  function sectionHTML() {
    const S = STEPS(), d = done(), n = d.size, nx = nextIdx(), ph = PH();
    const lanes = [1, 2, 3, 4, 5].map(p => {
      const js = S.map((s, j) => s.ph === p ? j : -1).filter(j => j >= 0), dn = js.filter(j => d.has(S[j].k)).length;
      return `<div class="fl-lane ${dn === js.length ? 'ok' : ''}"><div class="fl-lh">${window.ebIcons ? ebIcons.glyph(PHI[p], 34) : ''}<div><small>${tt('Fase', 'Phase')} ${p}</small><b>${ph[p]}</b></div><span class="fl-lc">${dn}/${js.length}</span></div>
        <div class="fl-ls">${js.map(j => `<button class="fl-sb ${d.has(S[j].k) ? 'done' : ''} ${j === nx ? 'next' : ''} ${j === POP ? 'on' : ''}" data-fl="${j}"><span class="fl-n">${d.has(S[j].k) ? '<span class="ms">check</span>' : j + 1}</span><span class="fl-sl">${short(S[j])}</span><span class="ms fl-chev">chevron_right</span></button>`).join('')}</div></div>`;
    }).join('<span class="fl-arrow" aria-hidden="true"><span class="ms">arrow_forward</span></span>');
    return `<div class="lp-w">
      <div class="fl-head"><div><span class="fl-kick">${tt('Alur kerja', 'Workflow')}</span><h2>${tt('Langkah demi langkah, sesuai prosedur', 'Step by step, by the book')}</h2><p>${tt('Klik langkah untuk penjelasan singkat.', 'Click a step for a short explanation.')}</p></div>
      <div class="fl-prog"><span class="fl-ring" style="--p:${n / S.length * 100}"><b>${n}</b></span><span>${tt('dari', 'of')} ${S.length}<br>${tt('selesai', 'done')}</span></div></div>
      <div class="fl-lanes">${lanes}</div>${POP != null ? popHTML(POP) : ''}</div>`;
  }

  // ---------- adegan animasi: ukur di lapangan → lembar data → grafik ----------
  function sceneHTML() {
    return `<div class="lp-w"><div class="fs-card" aria-label="${tt('Animasi: mengukur pohon di lapangan sampai menjadi grafik', 'Animation: measuring a tree in the field until it becomes a chart')}">
    <svg viewBox="0 0 1000 300" class="fs-svg" role="img">
      <defs>
        <linearGradient id="fsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef6ff"/><stop offset="1" stop-color="#f7fbf2"/></linearGradient>
        <radialGradient id="fsLeaf" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#9be26f"/><stop offset="1" stop-color="#2e7d32"/></radialGradient>
        <radialGradient id="fsLeaf2" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#7fd6a8"/><stop offset="1" stop-color="#1e7b5a"/></radialGradient>
        <linearGradient id="fsTrunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a35"/><stop offset="1" stop-color="#5e3b20"/></linearGradient>
        <linearGradient id="fsBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ccf5d"/><stop offset="1" stop-color="#2f7d32"/></linearGradient>
        <linearGradient id="fsBar2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ab4ff"/><stop offset="1" stop-color="#4f5fd9"/></linearGradient>
        <linearGradient id="fsBar3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb74d"/><stop offset="1" stop-color="#f4511e"/></linearGradient>
        <filter id="fsSh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#0b1a10" flood-opacity=".14"/></filter>
      </defs>
      <rect width="1000" height="300" fill="url(#fsSky)"/>
      <!-- lapangan -->
      <path d="M0 236q120-18 250-6t250 4 250-6 250 6v66H0z" fill="#d7ebc8"/>
      <g class="fs-trees">
        <rect x="56" y="120" width="12" height="116" rx="4" fill="url(#fsTrunk)"/><circle cx="62" cy="104" r="44" fill="url(#fsLeaf2)"/>
        <rect x="330" y="150" width="9" height="86" rx="3" fill="url(#fsTrunk)"/><circle cx="334" cy="138" r="32" fill="url(#fsLeaf2)"/>
        <rect x="214" y="96" width="22" height="142" rx="6" fill="url(#fsTrunk)"/><circle cx="225" cy="80" r="62" fill="url(#fsLeaf)"/><circle cx="198" cy="60" r="18" fill="#fff" opacity=".18"/>
      </g>
      <!-- pita ukur melingkari batang (DBH 1,3 m) -->
      <ellipse class="fs-tape" cx="225" cy="196" rx="15" ry="5" fill="none" stroke="#f4b400" stroke-width="3"/>
      <!-- petugas lapangan -->
      <g class="fs-person" transform="translate(150 150)">
        <circle cx="0" cy="0" r="11" fill="#f2c7a5"/>
        <path d="M-12 -4q0-14 12-14t12 14z" fill="#2f5d34"/>
        <path d="M-13 14q0-8 13-8t13 8v34h-26z" fill="#4f8f47"/>
        <rect x="-11" y="48" width="9" height="36" rx="3" fill="#3a3a3c"/><rect x="2" y="48" width="9" height="36" rx="3" fill="#3a3a3c"/>
        <g class="fs-arm"><path d="M10 18l40 26" stroke="#f2c7a5" stroke-width="7" stroke-linecap="round"/></g>
        <rect x="-26" y="24" width="14" height="20" rx="2" fill="#fff" stroke="#c7c7cc" class="fs-board"/>
      </g>
      <!-- gelembung hasil ukur -->
      <g class="fs-bub"><rect x="250" y="150" width="112" height="34" rx="17" fill="#fff" filter="url(#fsSh)"/><text x="306" y="172" text-anchor="middle" font-family="var(--f),system-ui" font-size="14" font-weight="700" fill="#1d1d1f">DBH 32,4 cm</text></g>
      <!-- data terbang -->
      <path id="fsPath" d="M300 150 C 420 40, 540 40, 640 110" fill="none" stroke="#c7c7cc" stroke-width="1.5" stroke-dasharray="4 6"/>
      <g class="fs-fly"><circle r="7" fill="#2f7d32" opacity="0"><animateMotion path="M300 150 C 420 40, 540 40, 640 110" dur="10s" begin="0s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.3;0.44;1" calcMode="linear"/><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.29;0.3;0.43;0.45;1" dur="10s" begin="0s" repeatCount="indefinite"/></circle><circle r="7" fill="#4f5fd9" opacity="0"><animateMotion path="M300 150 C 420 40, 540 40, 640 110" dur="10s" begin="0.25s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.3;0.44;1" calcMode="linear"/><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.29;0.3;0.43;0.45;1" dur="10s" begin="0.25s" repeatCount="indefinite"/></circle><circle r="7" fill="#f4511e" opacity="0"><animateMotion path="M300 150 C 420 40, 540 40, 640 110" dur="10s" begin="0.5s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.3;0.44;1" calcMode="linear"/><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.29;0.3;0.43;0.45;1" dur="10s" begin="0.5s" repeatCount="indefinite"/></circle></g>
      <!-- tablet: lembar data -->
      <g filter="url(#fsSh)"><rect x="620" y="60" width="160" height="190" rx="16" fill="#fff"/></g>
      <rect x="620" y="60" width="160" height="28" rx="16" fill="#f2f2f7"/><rect x="620" y="76" width="160" height="12" fill="#f2f2f7"/>
      <g font-family="var(--f),system-ui" font-size="10" font-weight="600" fill="#6e6e73"><text x="634" y="79">Pohon</text><text x="676" y="79" opacity=".6">Tiang</text><text x="712" y="79" opacity=".6">Pancang</text></g>
      <g class="fs-rows">${[0, 1, 2, 3, 4, 5].map(i => `<g class="fs-row" style="--i:${i}"><rect x="634" y="${100 + i * 22}" width="40" height="8" rx="4" fill="#e5e5ea"/><rect class="fs-v" x="682" y="${100 + i * 22}" width="${[70, 52, 84, 46, 64, 58][i]}" height="8" rx="4" fill="${['#7ccf5d', '#8ab4ff', '#7ccf5d', '#ffb74d', '#7ccf5d', '#8ab4ff'][i]}"/></g>`).join('')}</g>
      <!-- panah ke grafik -->
      <path d="M796 155h30" stroke="#c7c7cc" stroke-width="2.5" stroke-linecap="round"/><path d="M822 148l8 7-8 7" fill="none" stroke="#c7c7cc" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- grafik -->
      <g filter="url(#fsSh)"><rect x="842" y="60" width="140" height="190" rx="16" fill="#fff"/></g>
      <path d="M858 226h108" stroke="#e5e5ea" stroke-width="1.5"/>
      <g class="fs-bars">
        <rect class="fs-b" style="--i:0" x="864" y="150" width="18" height="76" rx="5" fill="url(#fsBar)"/>
        <rect class="fs-b" style="--i:1" x="890" y="118" width="18" height="108" rx="5" fill="url(#fsBar2)"/>
        <rect class="fs-b" style="--i:2" x="916" y="170" width="18" height="56" rx="5" fill="url(#fsBar3)"/>
        <rect class="fs-b" style="--i:3" x="942" y="136" width="18" height="90" rx="5" fill="url(#fsBar)"/>
      </g>
      <path class="fs-line" d="M873 140 L899 106 L925 160 L951 124" fill="none" stroke="#1d1d1f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="fs-h"><rect x="858" y="74" width="74" height="26" rx="13" fill="#1d1d1f"/><text x="895" y="91" text-anchor="middle" font-family="var(--f),system-ui" font-size="12" font-weight="700" fill="#fff">H′ 2,77</text></g>
    </svg>
    <div class="fs-cap"><span><i>1</i>${tt('Ukur di lapangan', 'Measure in the field')}</span><span><i>2</i>${tt('Isi lembar data', 'Fill the sheet')}</span><span><i>3</i>${tt('Jadi grafik dan tabel', 'Get charts and tables')}</span></div>
    </div></div>`;
  }

  let sec = null, scn = null;
  function mountSection() {
    const hero = document.querySelector('#pg-landing .lp-hero') || document.querySelector('#pg-landing > div');
    if (!hero) return;
    const fig = hero.querySelector('.lp-fig');
    // hero hanya tulisan, rata tengah; tanpa foto atau diagram
    if (fig) fig.remove();
    const hg = hero.querySelector('.lp-hg'); if (hg) hg.classList.add('lp-center');
    const cta = hero.querySelector('.lp-cta'); if (cta && !cta.dataset.flx) { cta.dataset.flx = 1; const bs = document.getElementById('bStart'); if (bs) bs.innerHTML = `<span class="ms">add</span><span>${tt('Proyek baru', 'New project')}</span>`; }
    const kick = hero.querySelector('.lp-kick'); if (kick) kick.textContent = tt('Gratis · berjalan di peramban', 'Free · runs in your browser');
    const h1 = hero.querySelector('h1'); if (h1) h1.textContent = tt('Analisis vegetasi, rapi dan siap terbit.', 'Vegetation analysis, clean and ready to publish.');
    // bagian promosi panjang di bawah disembunyikan; keterangan 'Tentang' dipersingkat
    document.querySelectorAll('#pg-landing .lp-sec.lp-alt').forEach(x => x.hidden = true);
    const ab = document.querySelectorAll('#lp-about .lp-about > div > p'); if (ab[0]) { ab[0].textContent = tt('Aplikasi biometrika vegetasi untuk inventarisasi hutan tropis dengan plot bersarang.', 'A vegetation biometrics app for tropical forest inventories with nested plots.'); for (let k = 1; k < ab.length; k++) ab[k].hidden = k > 1; }
    if (!scn) { scn = document.createElement('div'); scn.className = 'lp-sec fs-sec'; scn.id = 'lp-scene'; scn.innerHTML = sceneHTML(); hero.after(scn); }
    if (!sec) { sec = document.createElement('div'); sec.className = 'lp-sec fl-sec'; sec.id = 'lp-flow'; scn.after(sec); sec.addEventListener('click', onClick); document.addEventListener('keydown', e => { if (e.key === 'Escape' && POP != null) { POP = null; mountSection(); } }); }
    sec.innerHTML = sectionHTML();
    placePop();
  }
  function placePop() {
    const pop = sec.querySelector('.fl-pop'), btn = sec.querySelector('.fl-sb.on'); if (!pop || !btn) return;
    const W = sec.querySelector('.lp-w').getBoundingClientRect(), r = btn.getBoundingClientRect();
    if (window.innerWidth < 900) { pop.classList.add('sheet'); return; }
    const pw = Math.min(560, W.width), left = Math.min(Math.max(r.left - W.left + r.width / 2 - pw / 2, 0), W.width - pw);
    pop.style.width = pw + 'px'; pop.style.left = left + 'px'; pop.style.top = (r.bottom - W.top + 10) + 'px';
    pop.style.setProperty('--ax', (r.left - W.left + r.width / 2 - left) + 'px');
  }
  window.addEventListener('resize', () => sec && POP != null && placePop());
  function onClick(e) {
    const S = STEPS();
    if (e.target.closest('[data-fl-close]')) { POP = null; mountSection(); return; }
    const b = e.target.closest('[data-fl],[data-fl-go],[data-fl-done]');
    if (!b) { if (POP != null && !e.target.closest('.fl-pop')) { POP = null; mountSection(); } return; }
    if (b.dataset.fl != null) { const j = +b.dataset.fl; POP = POP === j && b.classList.contains('fl-sb') ? null : j; mountSection(); return; }
    if (b.dataset.flGo != null) { const j = +b.dataset.flGo; ls.set('eb-flow-cur', S[j].k); POP = null; S[j].act(); guide(); return; }
    if (b.dataset.flDone != null) { const j = +b.dataset.flDone, d = done(); d.has(S[j].k) ? d.delete(S[j].k) : d.add(S[j].k); setDone(d); if (d.has(S[j].k) && j < S.length - 1) POP = j + 1; mountSection(); guide(); return; }
  }

  // ---------- panduan langkah melayang di dalam aplikasi ----------
  let gb = null;
  function guide() {
    if (!gb) { gb = document.createElement('div'); gb.id = 'ebGuide'; document.body.appendChild(gb); gb.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const S = STEPS(), i = curIdx(); if (b.dataset.g === 'go') S[i].act(); else if (b.dataset.g === 'ok') { const d = done(); d.add(S[i].k); setDone(d); const nx = nextIdx(); ls.set('eb-flow-cur', S[nx].k); say(tt('Langkah selesai. Berikutnya: ', 'Step done. Next: ') + S[nx].n.replace(/<[^>]+>/g, '')); guide(); if (sec) mountSection(); } else if (b.dataset.g === 'all') { go('landing'); setTimeout(() => document.getElementById('lp-flow')?.scrollIntoView({ behavior: 'smooth' }), 150); } else if (b.dataset.g === 'x') { ls.set('eb-guide-off', '1'); guide(); } else if (b.dataset.g === 'on') { ls.set('eb-guide-off', ''); guide(); } }); }
    const page = (location.hash || '#landing').slice(1).split('/')[0] || 'landing';
    const S = STEPS(), d = done(), i = curIdx();
    if (page === 'landing' || !window.ebProj?.current || d.size >= S.length) { gb.hidden = true; return; }
    gb.hidden = false;
    if (ls.get('eb-guide-off') === '1') { gb.className = 'min'; gb.innerHTML = `<button data-g="on" title="${tt('Tampilkan panduan langkah', 'Show step guide')}"><span class="ms">route</span>${i + 1}/${S.length}</button>`; return; }
    gb.className = '';
    gb.innerHTML = `<span class="gb-no">${i + 1}<small>/${S.length}</small></span><span class="gb-t"><small>${tt('Langkah berikutnya', 'Next step')}</small><b>${S[i].n}</b></span><button data-g="go" title="${tt('Buka menu langkah ini', 'Open this step')}"><span class="ms">play_arrow</span></button><button data-g="ok" title="${tt('Tandai selesai', 'Mark as done')}"><span class="ms">check</span></button><button data-g="all" title="${tt('Lihat semua langkah', 'See all steps')}"><span class="ms">list</span></button><button data-g="x" title="${tt('Kecilkan', 'Minimise')}"><span class="ms">close_fullscreen</span></button>`;
  }
  const curIdx = () => { const S = STEPS(), d = done(), k = ls.get('eb-flow-cur'), j = S.findIndex(x => x.k === k); return j >= 0 && !d.has(k) ? j : nextIdx(); };

  // ---------- ilustrasi kartu modul ----------
  const TH = {
    data: `<defs><linearGradient id="thd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eaf5e3"/><stop offset="1" stop-color="#d3eac6"/></linearGradient></defs><rect width="240" height="120" fill="url(#thd)"/><rect x="38" y="16" width="164" height="92" rx="6" fill="#fff" stroke="#bcd9ad"/><rect x="38" y="16" width="164" height="16" rx="6" fill="#3f7d3a"/><g fill="#fff" font-family="system-ui" font-size="8" font-weight="700"><text x="48" y="27">Pohon</text><text x="84" y="27" opacity=".7">Tiang</text><text x="116" y="27" opacity=".7">Pancang</text><text x="156" y="27" opacity=".7">Semai</text></g><g stroke="#e6eee2">${[46, 60, 74, 88].map(y => `<path d="M38 ${y}h164"/>`).join('')}<path d="M80 32v76M140 32v76"/></g><g fill="#cfe6c0">${[38, 52, 66, 80, 94].map(y => `<rect x="46" y="${y}" width="26" height="5" rx="2"/><rect x="88" y="${y}" width="${30 + (y % 3) * 8}" height="5" rx="2"/>`).join('')}</g><g>${[[150, 41, '#3f7d3a'], [160, 55, '#6aa55c'], [154, 69, '#3f7d3a'], [166, 83, '#9cc58a'], [158, 97, '#6aa55c']].map(([x, y, c]) => `<rect x="148" y="${y - 3}" width="${x - 128}" height="6" rx="3" fill="${c}"/>`).join('')}</g><circle cx="200" cy="100" r="15" fill="#f3d29a"/><path d="M193 100h14M200 93v14" stroke="#7a5230" stroke-width="2.6"/>`,
    analisis: `<defs><linearGradient id="tha" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4f1f7"/><stop offset="1" stop-color="#eef6e8"/></linearGradient></defs><rect width="240" height="120" fill="url(#tha)"/><path d="M0 92q40-14 80-4t80-6 80 6v32H0z" fill="#b9dba8"/><g>${[[30, 52, 22, '#2f6b2a'], [62, 60, 16, '#4f8f47'], [96, 46, 26, '#3f7d3a'], [134, 62, 14, '#6aa55c'], [162, 54, 20, '#2f6b2a'], [200, 64, 15, '#4f8f47']].map(([x, y, r, c]) => `<rect x="${x - 2}" y="${y}" width="4" height="${92 - y}" fill="#7a5230"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}</g><rect x="150" y="10" width="78" height="44" rx="6" fill="#fff" opacity=".95"/><g fill="#e8590c"><rect x="160" y="34" width="9" height="14"/><rect x="173" y="24" width="9" height="24"/><rect x="186" y="30" width="9" height="18"/><rect x="199" y="20" width="9" height="28"/><rect x="212" y="38" width="9" height="10"/></g><text x="160" y="20" font-family="system-ui" font-size="8" font-weight="700" fill="#2f5d34">INP · H′</text>`,
    eksplorasi: `<defs><linearGradient id="the" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf3e3"/><stop offset="1" stop-color="#e8f3df"/></linearGradient></defs><rect width="240" height="120" fill="url(#the)"/><path d="M0 110L70 40l30 22 40-50 100 98z" fill="#9cc58a"/><path d="M110 40l30-28 26 26" fill="#fff" opacity=".85"/><path d="M0 110L70 40l30 22 40-50 100 98" fill="none" stroke="#3f7d3a" stroke-width="2"/><g fill="#fff" stroke="#2f5d34" stroke-width="1.5">${[[40, 70], [70, 44], [96, 58], [126, 30], [176, 62], [206, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y + 6}" r="4"/>`).join('')}</g><path d="M14 24q60 4 110 30t104 36" stroke="#e8590c" stroke-width="2" stroke-dasharray="4 3" fill="none"/><text x="16" y="18" font-family="system-ui" font-size="8" font-weight="700" fill="#b4500b">suhu ↓ elevasi ↑</text>`,
    statistik: `<defs><linearGradient id="ths" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efeefb"/><stop offset="1" stop-color="#f6f1fb"/></linearGradient></defs><rect width="240" height="120" fill="url(#ths)"/><path d="M28 100h188" stroke="#b9b6d6"/><path d="M28 100q46-2 64-40t40-40 40 40 64 40" fill="#d9d4f3" stroke="#7c6fd0" stroke-width="2"/><g>${[[66, 40, 70, '#7c6fd0'], [120, 28, 62, '#5b4fb5'], [174, 46, 74, '#9a8fe0']].map(([x, a, b, c]) => `<path d="M${x} ${a - 10}v${b - a + 22}" stroke="${c}"/><rect x="${x - 10}" y="${a}" width="20" height="${b - a}" rx="2" fill="#fff" stroke="${c}" stroke-width="2"/><path d="M${x - 10} ${(a + b) / 2}h20" stroke="${c}" stroke-width="2"/>`).join('')}</g><text x="182" y="22" font-family="system-ui" font-size="9" font-weight="700" fill="#5b4fb5">p &lt; 0,05</text>`,
    komunitas: `<defs><linearGradient id="thk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f5f2"/><stop offset="1" stop-color="#eef7ea"/></linearGradient></defs><rect width="240" height="120" fill="url(#thk)"/><g fill="none" stroke="#2f7d6b" stroke-width="2"><path d="M20 100V70h24v30M32 70V48h44v52M54 48V30h80M134 30v70M110 30V60h46v40"/></g><g>${[[176, 40, '#2f7d6b'], [190, 52, '#2f7d6b'], [182, 60, '#2f7d6b'], [206, 82, '#e8590c'], [216, 74, '#e8590c'], [198, 92, '#e8590c'], [214, 34, '#7c6fd0'], [224, 46, '#7c6fd0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}" opacity=".85"/>`).join('')}</g><ellipse cx="186" cy="50" rx="20" ry="16" fill="none" stroke="#2f7d6b" stroke-dasharray="3 2"/><ellipse cx="208" cy="84" rx="18" ry="14" fill="none" stroke="#e8590c" stroke-dasharray="3 2"/>`,
    peta: `<defs><linearGradient id="thp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eaf3f7"/><stop offset="1" stop-color="#eef6e8"/></linearGradient></defs><rect width="240" height="120" fill="url(#thp)"/><g fill="none" stroke="#bcd3c0">${[18, 30, 42, 54].map(r => `<ellipse cx="96" cy="62" rx="${r * 1.8}" ry="${r}"/>`).join('')}</g><path d="M0 96q60-20 120 0t120-8" stroke="#7fb3c9" stroke-width="5" fill="none" opacity=".7"/><path d="M60 30l50-8 40 20-6 40-56 10-34-24z" fill="#3f7d3a22" stroke="#3f7d3a" stroke-width="1.8" stroke-dasharray="4 3"/>${[[80, 44, '#2f6b2a'], [104, 58, '#e8590c'], [124, 46, '#2f6b2a'], [94, 74, '#6aa55c'], [130, 70, '#e8590c']].map(([x, y, c]) => `<path d="M${x} ${y}c0-6 8-6 8 0 0 5-4 9-4 9s-4-4-4-9z" transform="translate(-4 -9)" fill="${c}"/>`).join('')}<rect x="176" y="14" width="50" height="62" rx="4" fill="#fff" stroke="#d4dccf"/><path d="M201 22l4 9h-8z" fill="#2f5d34"/><g fill="#cfe6c0"><rect x="184" y="38" width="34" height="4"/><rect x="184" y="46" width="26" height="4"/></g><path d="M184 62h34" stroke="#2f5d34" stroke-width="3" stroke-dasharray="8 0 8"/>`,
    editor: `<defs><linearGradient id="thr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf0e6"/><stop offset="1" stop-color="#f4f6ef"/></linearGradient></defs><rect width="240" height="120" fill="url(#thr)"/><rect x="24" y="16" width="136" height="90" rx="6" fill="#fff" stroke="#e2d6c8"/><path d="M38 90h110M38 28v62" stroke="#c9c0b4"/><g>${[[50, 60, '#3f7d3a'], [72, 44, '#6aa55c'], [94, 52, '#9cc58a'], [116, 34, '#3f7d3a'], [138, 66, '#6aa55c']].map(([x, y, c]) => `<rect x="${x - 7}" y="${y}" width="14" height="${90 - y}" rx="2" fill="${c}"/>`).join('')}</g><g>${['#3f7d3a', '#e8590c', '#7c6fd0', '#2f7d6b', '#f3b54a'].map((c, j) => `<circle cx="${186 + (j % 2) * 22}" cy="${28 + Math.floor(j / 2) * 22}" r="9" fill="${c}"/>`).join('')}</g><path d="M180 96l30-30 6 6-30 30h-6z" fill="#7a5230"/><path d="M210 66l6-6 6 6-6 6z" fill="#f3d29a"/>`,
    belajar: `<defs><linearGradient id="thb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f3df"/><stop offset="1" stop-color="#f7f1e3"/></linearGradient></defs><rect width="240" height="120" fill="url(#thb)"/><path d="M120 28q-30-12-70-6v76q40-6 70 6z" fill="#fff" stroke="#bcd9ad" stroke-width="1.5"/><path d="M120 28q30-12 70-6v76q-40-6-70 6z" fill="#fff" stroke="#bcd9ad" stroke-width="1.5"/><g fill="#d9ead0">${[40, 50, 60, 70].map(y => `<rect x="62" y="${y}" width="44" height="4" rx="2"/>`).join('')}</g><text x="134" y="52" font-family="Georgia,serif" font-size="13" font-style="italic" fill="#2f5d34">H′ = −Σ pᵢ ln pᵢ</text><path d="M150 84q14-22 34-18-4 20-34 18z" fill="#6aa55c"/><path d="M150 84q12-8 26-14" stroke="#2f5d34" fill="none"/>`,
  };
  function newThumb(id) { if (window.ebIcons?.has(id)) return ebIcons.card(id); const s = TH[id]; return s ? `<svg viewBox="0 0 240 120" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${s}</svg>` : (typeof _modThumb0 === 'function' ? _modThumb0(id) : ''); }
  let _modThumb0 = null;
  function patchThumbs() {
    if (typeof modThumb !== 'function' || modThumb.__eb) return;
    _modThumb0 = modThumb; const f = newThumb; f.__eb = true;
    try { modThumb = f; } catch (e) { window.modThumb = f; }
    if (typeof renderLanding === 'function') renderLanding();
  }


  // ---------- kartu menu (bento) dengan teks singkat ----------
  const MODS = () => [
    ['data', tt('Mulai di sini', 'Start here'), tt('Lembar data', 'Data sheet'), tt('Ketik, tempel, atau unggah data lapangan. Lembar Pohon, Tiang, Pancang, Semai.', 'Type, paste or upload field data. Tree, Pole, Sapling, Seedling sheets.'), 'xl'],
    ['analisis', tt('Hasil', 'Results'), tt('Keanekaragaman dan struktur', 'Diversity and structure'), tt('INP, Shannon, dan kelas diameter, langsung jadi tabel.', 'IVI, Shannon and diameter classes, ready as tables.'), 'wide'],
    ['statistik', tt('Uji', 'Tests'), tt('Statistik', 'Statistics'), tt('ANOVA, regresi, hingga machine learning.', 'ANOVA, regression, up to machine learning.'), ''],
    ['peta', 'WebGIS', tt('Peta', 'Maps'), tt('Peta plot dan cetak A4/A3.', 'Plot maps and A4/A3 prints.'), ''],
    ['eksplorasi', tt('Lingkungan', 'Environment'), tt('Eksplorasi', 'Exploration'), tt('Pola terhadap elevasi dan suhu.', 'Patterns along elevation and temperature.'), ''],
    ['komunitas', tt('Komunitas', 'Community'), tt('Komunitas', 'Community'), tt('Kemiripan, rarefaksi, ordinasi.', 'Similarity, rarefaction, ordination.'), ''],
    ['editor', tt('Publikasi', 'Publishing'), tt('Editor plot', 'Plot editor'), tt('Rapikan grafik, ekspor 600 dpi.', 'Polish charts, export at 600 dpi.'), ''],
    ['belajar', tt('Rujukan', 'Reference'), tt('Katalog metode', 'Method catalogue'), tt('Rumus, contoh, dan cara membaca.', 'Formulas, examples and how to read them.'), ''],
  ];
  function bento() {
    return `<div class="bx-grid">${MODS().map(([id, k, h, p, sz]) => `<button class="bx ${sz}" data-go="${id}"><span class="bx-ic">${window.ebIcons ? ebIcons.glyph(id, sz === 'xl' ? 88 : 56) : ''}</span><span class="bx-go"><span class="ms">arrow_outward</span></span><span class="bx-t"><small>${k}</small><b>${h}</b><span>${p}</span></span></button>`).join('')}</div>`;
  }
  function patchTiles() {
    if (typeof modTiles !== 'function' || modTiles.__eb) return;
    const f = bento; f.__eb = true;
    try { modTiles = f; } catch (e) { window.modTiles = f; }
    const l = document.getElementById('lmods'); if (l) { l.className = 'lp-mods'; l.innerHTML = bento(); }
    const m = document.getElementById('mods'); if (m && m.innerHTML) m.innerHTML = bento();
    // teks hero lebih singkat
    const hp = document.querySelector('#pg-landing .lp-txt p'); if (hp) hp.textContent = tt('Keanekaragaman, struktur tegakan, statistik, dan peta, langsung dari data lapangan.', 'Diversity, stand structure, statistics and maps, straight from field data.');
  }

  function onRoute() {
    const page = (location.hash || '#landing').slice(1).split('/')[0] || 'landing';
    if (page === 'landing') mountSection();
    guide();
  }
  function init() { patchThumbs(); patchTiles(); const tip = () => document.querySelectorAll('.rail .nl').forEach(a => { const l = a.querySelector('span:last-child')?.textContent.trim(); if (l) { a.title = l; a.setAttribute('aria-label', l); } }); tip(); setTimeout(tip, 1500); mountSection(); guide(); window.addEventListener('hashchange', () => setTimeout(onRoute, 60)); setInterval(() => guide(), 4000); }
  window.ebFlow = { steps: STEPS, refresh: () => { mountSection(); guide(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
