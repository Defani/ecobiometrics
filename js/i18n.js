/* Dua bahasa: Indonesia (sumber) dan English.
   Teks Indonesia dipakai sebagai kunci. t('teks {0}', nilai) mengembalikan teks sesuai bahasa aktif.
   Teks statis di index.html diterjemahkan oleh i18nWalk(); teks dinamis di app.js memakai t(). */
'use strict';
let LANG = 'id';
const EN = {
  /* --- header, menu, status --- */
  'Analisis keanekaragaman': 'Diversity analysis',
  'Buka data': 'Open data', 'Data contoh': 'Sample data', 'Ekspor hasil': 'Export results',
  'Data bersih (CSV)': 'Clean data (CSV)', 'Indeks per plot (CSV)': 'Indices per plot (CSV)', 'Semua hasil (XLSX)': 'All results (XLSX)',
  'Belum ada data': 'No data yet', 'KIJERUK (data contoh)': 'KIJERUK (sample data)', 'Contoh': 'Sample',
  'Ganti tema': 'Toggle theme', 'Palet warna': 'Color palette', 'Bahasa': 'Language', 'Bahasa Indonesia': 'Indonesian',
  'Palet warna grafik': 'Chart color palette', 'Warna kustom': 'Custom colors',
  'Siap': 'Ready', 'Membuat': 'Creating', 'Unduh': 'Download', 'diunduh': 'downloaded', 'Gambar': 'Figure',
  '{0} plot · {1} spesies/kategori · {2} individu': '{0} plots · {1} species/categories · {2} individuals',
  /* --- navigasi --- */
  'Beranda': 'Home', 'Indeks': 'Indices', 'Peta': 'Map', 'Statistik': 'Statistics', 'Grafik': 'Charts', 'Studio plot': 'Plot studio', 'Referensi': 'References',
  'Individu': 'Individuals', 'Spesies / kategori': 'Species / category',
  /* --- beranda --- */
  'Mulai': 'Get started', 'Buka data atau coba data contoh.': 'Open a data file or try the sample data.',
  'Indeks Shannon H′ per plot': 'Shannon H′ index per plot', 'Batas 1 dan 3': 'Thresholds at 1 and 3',
  'Komposisi': 'Composition', 'Proporsi per spesies': 'Proportion per species', 'Terbanyak': 'Most abundant',
  'Plot': 'Plot', 'Spesies': 'Species', 'spesies': 'species', 'Spesies / kategori (S)': 'Species / categories (S)',
  'kemerataan': 'evenness', 'kekayaan': 'richness', 'taksiran S': 'estimated S',
  '8 dari {0}': '8 of {0}', '{0} spesies / kategori': '{0} species / categories',
  'Proporsi (%)': 'Proportion (%)', 'Ada di plot': 'Present in plots',
  'Rendah': 'Low', 'Sedang': 'Moderate', 'Tinggi': 'High',
  /* --- data --- */
  'Berkas': 'File', 'Tarik berkas atau': 'Drag a file or', 'pilih': 'browse', 'Lembar': 'Sheet', 'Format data': 'Data format',
  'Panjang': 'Long', 'Matriks': 'Matrix', 'Pemetaan kolom': 'Column mapping', 'Plot / unit sampel': 'Plot / sampling unit',
  'Lintang (lat)': 'Latitude (lat)', 'Bujur (lon)': 'Longitude (lon)',
  'Luas tiap plot (ha)': 'Area per plot (ha)', 'opsional': 'optional', 'Abaikan plot kosong': 'Ignore empty plots',
  'Jumlah kosong = 1 individu.': 'Empty count = 1 individual.', 'Tabel data': 'Data table', 'Cari di tabel…': 'Search table…',
  '— tidak ada —': '— none —',
  '{0} dari {1} baris': '{0} of {1} rows', '(300 pertama ditampilkan)': '(first 300 shown)', '{0} catatan dipakai': '{0} records used',
  'Berkas kosong': 'The file is empty', 'Gagal membaca berkas: ': 'Could not read the file: ',
  'Tidak ada baris yang valid. Periksa pemetaan kolom.': 'No valid rows. Check the column mapping.',
  /* --- indeks --- */
  'Indeks gabungan': 'Pooled indices', 'Rumus': 'Formulas', 'Indeks per plot': 'Indices per plot', 'Klik kolom untuk urut': 'Click a column to sort',
  'Nilai penting (INP)': 'Importance value (IVI)', 'Kriteria H′: < 1 rendah, 1–3 sedang, > 3 tinggi': 'H′ categories: < 1 low, 1–3 moderate, > 3 high',
  'Semua referensi': 'All references',
  '= n maks / N': '= n max / N',
  '= KR + FR + DR': '= RD + RF + RDom',
  '(KR = kerapatan relatif, FR = frekuensi relatif, DR = dominansi relatif)': '(RD = relative density, RF = relative frequency, RDom = relative dominance)',
  'INP': 'IVI',
  'Seluruh data · {0} plot': 'All data · {0} plots',
  'Individu (N)': 'Individuals (N)', 'Jumlah spesies / kategori (S)': 'Number of species / categories (S)', 'H′ maksimum (ln S)': 'Maximum H′ (ln S)',
  'Chao1 (S taksiran)': 'Chao1 (estimated S)', 'Kategori H′': 'H′ category', 'H′ maks': 'H′ max',
  'KR, FR dan DR dihitung dari seluruh plot; INP maksimum 300.': 'RD, RF and RDom are computed across all plots; maximum IVI is 300.',
  'Diameter belum dipetakan, sehingga INP = KR + FR (maksimum 200).': 'Diameter is not mapped, so IVI = RD + RF (maximum 200).',
  'Jumlah': 'Count', 'K (/ha)': 'Density (/ha)', 'KR (%)': 'RD (%)', 'FR (%)': 'RF (%)', 'D (m²/ha)': 'Dom. (m²/ha)', 'D (m²)': 'Dom. (m²)', 'DR (%)': 'RDom (%)',
  /* --- statistik --- */
  'Statistik deskriptif antar plot': 'Descriptive statistics across plots', '1 plot = 1 ulangan · CI 95%': '1 plot = 1 replicate · 95% CI',
  'Uji t Hutcheson': 'Hutcheson t-test', 'H′ dua plot': 'H′ of two plots', 'Korelasi antar indeks': 'Correlation between indices', 'Pearson r': 'Pearson r',
  'Peta korelasi': 'Correlation heatmap', 'Antar indeks': 'Between indices', 'Kemiripan plot': 'Plot similarity',
  'Spesies (S)': 'Species (S)', 'Rata-rata': 'Mean', 'CI 95% bawah': '95% CI lower', 'CI 95% atas': '95% CI upper', 'Maks': 'Max',
  'Pasangan': 'Pair', 'Keterangan': 'Remarks', 'tidak dapat dihitung': 'cannot be computed', 'nyata (p < 0.05)': 'significant (p < 0.05)', 'tidak nyata': 'not significant',
  'Kemiripan': 'Similarity', 'Muat data terlebih dahulu.': 'Load data first.', 'Pilih dua plot yang berbeda.': 'Choose two different plots.',
  'Uji tidak dapat dihitung. Varians H′ nol terjadi bila salah satu plot hanya berisi satu spesies.': 'The test cannot be computed. A zero H′ variance occurs when one plot contains only one species.',
  'H′ plot {0} = {1} (N = {2})': 'H′ of plot {0} = {1} (N = {2})', 'db': 'df',
  'Keanekaragaman kedua plot berbeda nyata pada α = 0.05.': 'The diversity of the two plots differs significantly at α = 0.05.',
  'Tidak ada perbedaan nyata pada α = 0.05.': 'No significant difference at α = 0.05.',
  /* --- grafik --- */
  'Pengaturan ekspor': 'Export settings', 'Lebar': 'Width', 'Tinggi': 'Height', 'Resolusi': 'Resolution', 'Huruf': 'Font', 'Ukuran': 'Size', 'Palet': 'Palette', 'Garis grid': 'Grid lines',
  'Warna menurut kriteria; garis putus pada 1 dan 3': 'Colored by category; dotted lines at 1 and 3',
  'Kemerataan Pielou E per plot': 'Pielou evenness E per plot', 'E tidak terdefinisi bila hanya ada satu spesies': 'E is undefined when only one species is present',
  'Gini-Simpson (1 − D) per plot': 'Gini-Simpson (1 − D) per plot', 'Peluang dua individu acak berbeda spesies': 'Probability that two random individuals belong to different species',
  'Komposisi per plot': 'Composition per plot', 'Jumlah individu; sepuluh spesies terbanyak, sisanya digabung': 'Number of individuals; ten most abundant species, the rest pooled',
  'Lainnya': 'Others', 'Kurva peringkat kelimpahan': 'Rank-abundance curve', 'Sumbu Y berskala logaritmik': 'Y axis on a logarithmic scale', 'Peringkat': 'Rank',
  'Profil bilangan Hill': 'Hill number profile', 'Garis tebal: seluruh data; garis tipis: tiap plot': 'Thick line: all data; thin lines: each plot',
  'Seluruh data': 'All data', 'Orde q': 'Order q', 'Bilangan Hill (qD)': 'Hill number (qD)',
  'Kurva rarefaksi': 'Rarefaction curve', 'Spesies harapan menurut ukuran sampel (Hurlbert)': 'Expected species by sample size (Hurlbert)',
  'Jumlah individu': 'Number of individuals', 'Spesies harapan': 'Expected species',
  'Heatmap plot × spesies': 'Plot × species heatmap', 'Jumlah individu; dua puluh lima spesies terbanyak': 'Number of individuals; 25 most abundant species',
  'Nilai penting (INP) spesies teratas': 'Importance value (IVI) of top species', 'KR + FR + DR; DR muncul bila diameter dipetakan': 'RD + RF + RDom; RDom appears when diameter is mapped',
  'Kerapatan relatif': 'Relative density', 'Frekuensi relatif': 'Relative frequency', 'Dominansi relatif': 'Relative dominance',
  'Sebaran diameter': 'Diameter distribution', 'Jumlah individu per kelas diameter': 'Number of individuals per diameter class', 'Diameter (cm)': 'Diameter (cm)',
  'SVG diunduh': 'SVG downloaded', '{0} {1} dpi diunduh ({2} × {3} px)': '{0} {1} dpi downloaded ({2} × {3} px)', 'Gagal mengekspor: ': 'Export failed: ',
  /* --- studio --- */
  'Sumber': 'Source', 'Kelimpahan plot × spesies': 'Abundance plot × species', 'Data mentah terpetakan': 'Mapped raw data', 'Jenis grafik': 'Chart type',
  'Batang': 'Bar', 'Garis': 'Line', 'Titik': 'Scatter', 'Donat': 'Donut', 'Sumbu X': 'X axis', 'Sumbu Y': 'Y axis', 'Warna / seri': 'Color / series',
  'Nilai Z (heatmap)': 'Z value (heatmap)', 'Agregasi': 'Aggregation', 'Tanpa': 'None', 'Jumlahkan': 'Sum', 'Susunan batang': 'Bar layout',
  'Berdampingan': 'Grouped', 'Bertumpuk': 'Stacked', 'Persen': 'Percent', 'Tampilan': 'Appearance', 'Judul': 'Title', 'tanpa judul': 'no title',
  'Label X': 'X label', 'Label Y': 'Y label', 'Ukuran huruf': 'Font size', 'Legenda': 'Legend', 'Bawah': 'Bottom', 'Kanan': 'Right', 'Atas': 'Top', 'Sembunyikan': 'Hide',
  'Ukuran titik': 'Point size', 'Tebal garis': 'Line width', 'Sumbu Y logaritmik': 'Logarithmic Y axis', 'Garis tren (titik)': 'Trend line (points)', 'Pratinjau': 'Preview',
  'Frekuensi': 'Frequency', 'Proporsi': 'Proportion', 'KategoriH': 'CategoryH',
  /* --- peta --- */
  'Peta sebaran': 'Distribution map', 'Warna': 'Color', 'Semua': 'All', 'Pas ke data': 'Fit to data', 'Perbesar': 'Zoom in', 'Perkecil': 'Zoom out',
  'Elevasi (m)': 'Elevation (m)', 'Koordinat': 'Coordinates', 'Belum ada koordinat': 'No coordinates yet',
  'Petakan kolom Lintang dan Bujur di halaman Data untuk melihat sebaran titik.': 'Map the Latitude and Longitude columns on the Data page to see the point distribution.',
  'Ke halaman Data': 'Go to the Data page',
  '{0} titik ditampilkan · {1} dari {2} catatan punya koordinat': '{0} points shown · {1} of {2} records have coordinates',
  'Ubin peta OpenStreetMap tidak bisa dimuat. Periksa koneksi internet; titik tetap ditampilkan.': 'OpenStreetMap tiles could not be loaded. Check your internet connection; points are still shown.',
  'titik_sebaran.geojson': 'distribution_points.geojson', 'Lintang': 'Latitude', 'Bujur': 'Longitude',
  /* --- referensi --- */
  'Rujukan untuk rumus dan pustaka yang melandasi aplikasi ini. Klik tautan DOI untuk membuka sumbernya.': 'Sources for the formulas and libraries behind this application. Click a DOI link to open the source.',
  'Salin daftar': 'Copy list', 'Dipakai untuk': 'Used for', 'Daftar referensi disalin': 'Reference list copied', 'Gagal menyalin': 'Could not copy',
  'Contoh penerapan indeks keanekaragaman pada survei lapangan di Taman Nasional Bali Barat.': 'Example of applying diversity indices in a field survey in West Bali National Park.',
  'Pustaka Python acuan untuk metrik keanekaragaman alfa dan beta; berguna sebagai pembanding hasil.': 'Reference Python library for alpha and beta diversity metrics; useful for cross-checking results.',
  'Kemerataan Pielou E = H′ / ln S.': 'Pielou evenness E = H′ / ln S.',
  'Indeks Shannon H′ dan H′ maksimum (ln S).': 'Shannon index H′ and maximum H′ (ln S).',
  'Simpson D, Gini-Simpson (1 − D) dan inverse Simpson (1/D).': 'Simpson D, Gini-Simpson (1 − D) and inverse Simpson (1/D).',
  'Kerangka keanekaragaman alfa, beta dan gamma; latar bagi perbandingan antar plot.': 'Framework of alpha, beta and gamma diversity; background for comparing plots.',
  /* --- palet --- */
  'Viridis hijau': 'Viridis green', 'Hijau hutan': 'Forest green', 'Hijau–biru': 'Green–blue', 'Tanah': 'Earth', 'Hitam putih': 'Black & white', 'Kustom': 'Custom',
  /* --- nama kolom / berkas ekspor --- */
  'Data bersih': 'Clean data', 'Statistik deskriptif': 'Descriptive statistics', 'Korelasi': 'Correlation',
  'Kategori_H': 'H_category', 'K': 'Density', 'Rata_rata': 'Mean', 'CI95_bawah': 'CI95_lower', 'CI95_atas': 'CI95_upper',
  'data_bersih.csv': 'clean_data.csv', 'indeks_per_plot.csv': 'indices_per_plot.csv', 'inp.csv': 'ivi.csv', 'statistik_deskriptif.csv': 'descriptive_statistics.csv',
  'data_bersih.xlsx': 'clean_data.xlsx', 'indeks_per_plot.xlsx': 'indices_per_plot.xlsx', 'hasil_analisis_indeks.xlsx': 'diversity_analysis_results.xlsx'
};

/* t('kunci {0}', a) → teks bahasa aktif; tr = alias bila `t` tertutup variabel lokal */
const t = (s, ...a) => { let r = LANG === 'en' && EN[s] !== undefined ? EN[s] : s; a.forEach((v, i) => { r = r.split('{' + i + '}').join(String(v)) }); return r };
const tr = t;

/* Terjemahan teks statis di DOM. Teks asli (Indonesia) disimpan di WeakMap agar bisa dipulihkan. */
const _TXT = new WeakMap(), _ATT = new WeakMap(), _SKIP = '[data-dyn],table,.pl,#sPlot,script,style';
function _nodes(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), out = []; let n;
  while ((n = w.nextNode())) { const p = n.parentElement; if (p && !p.closest(_SKIP)) out.push(n) }
  return out;
}
function i18nCapture(root) { _nodes(root).forEach(n => { if (!_TXT.has(n)) _TXT.set(n, n.nodeValue) }) }
function i18nWalk(root) {
  _nodes(root).forEach(n => {
    if (!_TXT.has(n)) _TXT.set(n, n.nodeValue);
    const o = _TXT.get(n), k = o.replace(/\s+/g, ' ').trim();
    n.nodeValue = LANG === 'en' && k && EN[k] !== undefined ? o.replace(o.trim(), () => EN[k]) : o;
  });
  root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => {
    if (el.closest('[data-dyn]')) return;
    let o = _ATT.get(el); if (!o) { o = { placeholder: el.getAttribute('placeholder'), title: el.getAttribute('title'), 'aria-label': el.getAttribute('aria-label') }; _ATT.set(el, o) }
    for (const a in o) if (o[a] != null) el.setAttribute(a, LANG === 'en' && EN[o[a]] !== undefined ? EN[o[a]] : o[a]);
  });
}
