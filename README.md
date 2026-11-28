# Biomet Indeks

Private biometric analysis tools for Prof Agus Yadi Ismail.

Aplikasi analisis indeks keanekaragaman dan vegetasi. Berjalan penuh di peramban, tanpa server (semua pustaka dan ikon sudah ada di folder `vendor/`). Hanya ubin peta dasar OpenStreetMap di halaman **Peta** yang butuh internet; semua analisis tetap jalan tanpa internet.

Tersedia dalam **Bahasa Indonesia dan English** (tombol ID / EN di bilah atas) dan **palet warna grafik** yang bisa diganti (ikon palet di bilah atas, termasuk palet kustom). Pilihan bahasa, palet, dan tema diingat di peramban.

## Cara memakai

1. Ekstrak zip, lalu buka `index.html` di Chrome atau Edge.
2. Klik **Buka data** (CSV, TSV, XLSX, XLS) atau tarik berkas ke jendela. **Data contoh** memuat data KIJERUK.
3. Di halaman **Data**, cek pemetaan kolom (plot, spesies/kategori, jumlah, diameter, lintang, bujur).
4. Lihat hasil di **Indeks** dan **Statistik**, unduh gambar di **Grafik**, atau racik sendiri di **Studio plot**.

Format data yang dikenali:
- **Panjang**: satu baris per catatan (kolom plot, spesies, jumlah, diameter opsional).
- **Matriks**: satu baris per plot, satu kolom per spesies (lihat `samples/contoh_matriks_plot_x_strata.csv`).

## Halaman

| Halaman | Isi |
|---|---|
| Beranda | Ringkasan indeks, Shannon per plot, komposisi, spesies terbanyak |
| Data | Unggah berkas, pemetaan kolom, tabel data, ekspor CSV/XLSX |
| Indeks | Shannon H′, Pielou E, Simpson D, 1−D, 1/D, Margalef, Menhinick, Berger-Parker, Chao1, Hill N1, tabel per plot, INP (KR, FR, DR) |
| Peta | Mini WebGIS: sebaran titik koordinat di atas peta OpenStreetMap. Warna menurut spesies/kategori, plot, atau elevasi; filter; ukuran titik; popup detail; skala; ekspor GeoJSON |
| Statistik | Deskriptif dengan CI 95% (jStat), uji t Hutcheson antar dua plot, korelasi Pearson antar indeks, kemiripan Bray-Curtis / Sørensen / Jaccard |
| Grafik | 10 gambar siap terbit dengan tombol unduh PNG, JPG, SVG |
| Studio plot | Pilih sumber data, jenis grafik, kolom, warna, huruf, ukuran dalam mm dan dpi, lalu ekspor |
| Referensi | Daftar pustaka rumus dan metode (Shannon 1948, Simpson 1949, Pielou 1966, Whittaker 1972, scikit-bio 2025, Amarasinghe dkk. 2021) dengan tautan DOI dan tombol salin |

## Peta sebaran

- Kolom **Lintang (lat)** dan **Bujur (lon)** dikenali otomatis dari nama kolom (lintang, bujur, lat, lon, latitude, longitude). Koordinat desimal berformat koma juga dibaca. Kolom elevasi (elevasi, elevation, altitude) dipakai bila ada.
- Geser untuk menggeser peta; roda mouse, dobel klik, atau tombol +/− untuk zoom; klik titik untuk melihat detail catatan.
- Ubin peta dasar diambil dari tile.openstreetmap.org. Tanpa internet, latar peta kosong dan muncul peringatan, tetapi titik tetap ditampilkan. Mohon patuhi [kebijakan penggunaan ubin OSM](https://operations.osmfoundation.org/policies/tiles/) (bukan untuk lalu lintas besar).

## Ekspor

- Gambar: PNG, JPG, SVG. Ukuran diatur dalam mm dan resolusi dalam dpi (bawaan 175 × 120 mm, 300 dpi = 2066 × 1417 px). PNG dan JPG membawa metadata dpi.
- Data: CSV (data bersih, indeks per plot, INP, statistik) dan XLSX (semua hasil dalam satu berkas, banyak lembar). Nama kolom dan berkas mengikuti bahasa yang aktif.
- Peta: titik yang sedang tampil dapat diunduh sebagai GeoJSON.

## Catatan perhitungan

- H′ memakai logaritma natural. Kriteria: < 1 rendah, 1–3 sedang, > 3 tinggi.
- Pielou E dan Margalef tidak terdefinisi bila plot hanya berisi satu spesies (ditampilkan “–”).
- Baris dengan plot “-” atau kosong diabaikan secara bawaan (dapat dimatikan di halaman Data).
- Rarefaksi memakai rumus Hurlbert pada jumlah individu yang dibulatkan.
- INP = KR + FR (+ DR bila diameter dipetakan). Isi luas plot (ha) untuk menghitung kerapatan per hektar.
- Uji Hutcheson memakai varians H′ dan derajat bebas Hutcheson (1970).

## Versi desktop (opsional)

```
npm install
npm start        # jalankan
npm run dist     # bangun installer Windows
```

## Lisensi pustaka

Plotly.js (MIT), jStat (MIT), SheetJS Community Edition (Apache-2.0), Material Symbols (Apache-2.0). Lisensi ada di folder `vendor/`. Data peta dasar © kontributor OpenStreetMap (ODbL).
