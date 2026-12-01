<div align="center">

# EcoBiometrics

**Analisis keanekaragaman dan struktur vegetasi untuk inventarisasi petak bersarang, dari tabel lapangan hingga gambar jurnal.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![MapLibre GL](https://img.shields.io/badge/WebGIS-MapLibre_GL-396CB2?logo=maplibre&logoColor=white)
![SheetJS](https://img.shields.io/badge/Excel-SheetJS-217346?logo=microsoftexcel&logoColor=white)
![SVG](https://img.shields.io/badge/Grafik-SVG_native-FFB13B?logo=svg&logoColor=black)
![Material Symbols](https://img.shields.io/badge/Ikon-Material_Symbols-4285F4?logo=googlefonts&logoColor=white)
![Fira Sans](https://img.shields.io/badge/Huruf-Fira_Sans-4285F4?logo=googlefonts&logoColor=white)
![Backend](https://img.shields.io/badge/Backend-Tidak_ada-8ab31c)
![GitHub Pages](https://img.shields.io/badge/Hosting-GitHub_Pages-222?logo=github&logoColor=white)
![Bahasa](https://img.shields.io/badge/Bahasa-ID_%7C_EN-5a3d2b)
![License](https://img.shields.io/badge/License-MIT-blue)
![Vercel](https://img.shields.io/badge/Live-Vercel-000?logo=vercel&logoColor=white)

**🔗 Aplikasi: [ecobiometrics.vercel.app](https://ecobiometrics.vercel.app)**

</div>

---

## Ringkasan

EcoBiometrics adalah aplikasi web satu halaman untuk mengolah data inventarisasi vegetasi hutan tropis dengan desain petak bersarang (semai 2 × 2 m, pancang 5 × 5 m, tiang 10 × 10 m, pohon 20 × 20 m). Seluruh perhitungan berjalan di peramban, tanpa server, sehingga data lapangan tidak meninggalkan komputer pengguna. Hasil analisis disajikan seperti bab hasil artikel ilmiah: paragraf dengan angka dinamis, sitasi dalam kurung yang tertaut ke daftar pustaka, gambar dan tabel bernomor, ringkasan statistik, insight, dan kesimpulan.

## Daftar isi

- [Fitur](#fitur)
- [Tumpukan teknologi](#tumpukan-teknologi)
- [Cara memakai](#cara-memakai)
- [Format data](#format-data)
- [Metode dan rujukan](#metode-dan-rujukan)
- [Hosting di GitHub Pages](#hosting-di-github-pages)
- [Materi presentasi](#materi-presentasi)
- [Lisensi dan atribusi](#lisensi-dan-atribusi)

## Fitur

### Profil proyek
Sebelum analisis, pengguna mengisi judul penelitian, nama wilayah, singkatan (misalnya TNGC), jenis kawasan, tahun survei, dan nama peneliti. Keterangan ini otomatis dipakai di setiap kalimat hasil ("… di kawasan TNGC"), keterangan gambar, dan tata letak peta.

### Lembar data menyerupai Excel
- Tabel langsung tampil di bagian atas halaman Data.
- Sel dapat disunting langsung; **Enter** pada baris terakhir menambah baris baru.
- Filter per kolom (teks, kategori, atau ekspresi angka seperti `>10` dan `5..20`), pencarian global, pengurutan dengan klik judul kolom.
- Pemilihan baris dengan kotak centang untuk dikecualikan, dihapus, atau dianalisis secara terpisah.
- Tipe kolom (Teks, Numerik, Kategori, Tanggal) dengan penanda sel numerik yang tidak valid.
- **Pivot**: baris × kolom dengan agregasi hitung, jumlah, rata-rata, minimum, dan maksimum.
- Pemisahan tampilan per strata (Semua, Semai, Pancang, Tiang, Pohon).

### Penetapan kolom fleksibel
Peran kolom (spesies, kode plot, strata, jumlah individu, diameter, tinggi, elevasi, suhu, lintang, bujur) ditebak dari nama dan isi kolom. Setiap halaman analisis memiliki bilah **Kolom yang dianalisis** sehingga tabel dengan format berbeda tetap dapat dianalisis tanpa diubah. Kolom "jumlah" yang ternyata nomor urut (1, 2, 3, …) terdeteksi dan tidak dipakai sebagai jumlah.

### Analisis keanekaragaman dan struktur
Setiap bagian mengikuti struktur jurnal: pengantar metode dengan sitasi, hasil, insight, dan kesimpulan.
- Kekayaan dan kelimpahan per plot, beserta plot terkaya dan termiskin.
- Shannon-Wiener (H′), Simpson (1−D), kemerataan Pielou (E), Margalef, Berger-Parker.
- Indeks Nilai Penting (KR, FR, DR) dan sebaran kelas diameter (pola J terbalik).
- Perbandingan antarstrata dan kesamaan Sørensen semai–pohon sebagai indikator regenerasi.
- Daftar pustaka otomatis dari sitasi yang muncul di halaman.

### Eksplorasi komparasi lingkungan
Sebaran setiap strata terhadap elevasi, suhu, atau variabel numerik lain: rata-rata ± SD per strata, ANOVA, histogram per kelas lingkungan, dan kalimat seperti "semai paling banyak dijumpai pada ketinggian 880–900 m, pancang pada …".

### Statistik
Korelasi Pearson dan Spearman (matriks dan tabel), regresi linear sederhana, ANOVA satu arah dengan tabel JK–db–KT–F–p, serta PCA dengan biplot berkuadran (I–IV) dan tabel pengelompokan plot.

### Analisis komunitas
Kurva akumulasi spesies dengan pita 95%, penduga Chao1 dan Jackknife 1, rarefaksi Hurlbert per strata, serta matriks ketidakmiripan Bray-Curtis antarplot.

### Grafik siap jurnal
- Latar selalu putih, siku tegas tanpa sudut membulat, sumbu berbentuk L dengan tick.
- Setiap gambar memiliki tab **Grafik | Tabel** dan pilihan jenis grafik (batang, garis, titik-batang, batang horizontal).
- Baris ringkasan di bawah grafik menyebut entitasnya, misalnya "Paling sedikit: 3 spesies, Plot P07".
- Penyunting cepat: keterangan, huruf, ukuran teks, garis kisi, 12 palet dengan gambar mini, ukuran dalam mm, dan **ekspor PNG 600 dpi** (metadata dpi tertanam) atau SVG.
- **Editor plot** berbasis kanvas: lapisan, teks, panah, kotak, logo, seret untuk memindahkan, ukuran bidang kerja dalam mm, ekspor 300/600/1200 dpi.
- Setiap paragraf penjelasan dan setiap tabel memiliki tombol **Salin**; tabel tersalin sebagai TSV dan HTML sehingga langsung rapi di Excel dan Word. Huruf dan ukuran tabel dapat diubah.

### WebGIS
- MapLibre GL dengan peta dasar OpenStreetMap, Google Satelit, Esri World Imagery, dan OpenTopoMap.
- Medan 3D dan bayangan lereng (Terrarium DEM).
- Layer tematik: kawasan hutan, kawasan konservasi, zonasi taman nasional, tutupan lahan, batas DAS, batas administrasi, PIPPIB, dan sungai dari tautan layanan (ArcGIS MapServer/FeatureServer, WMS, XYZ, atau GeoJSON). Tautan MapServer kawasan hutan KLHK sudah terisi sebagai preset.
- **Tata letak cetak otomatis**: judul, subjudul, penyusun, tanggal cetak dari kalender, grid koordinat DMS, legenda, arah utara, skala batang, peta inset, sumber data, dan tanda **Built with EcoBiometrics**. Ekspor **PNG, JPG, dan GeoPDF** (georeferensi WGS 84).

### Katalog metode
Setiap metode disajikan berurutan: asal-usul rumus (penemu dan tahun), fungsi, rumus dan simbol, contoh data dummy yang dihitung langsung, cara membaca grafik, interpretasi bergaya "Menurut …, hal ini berarti …", kesimpulan, dan referensi berlabel Zotero atau Standar.

### Dua bahasa
Seluruh antarmuka dan teks hasil, termasuk paragraf interpretasi, tersedia dalam Bahasa Indonesia baku dan bahasa Inggris.

## Tumpukan teknologi

| Lapisan | Teknologi |
|---|---|
| Antarmuka | HTML5, CSS3 (token warna, mode terang dan gelap), JavaScript tanpa kerangka kerja |
| Grafik | SVG native yang ditulis sendiri, ekspor kanvas dengan chunk `pHYs` untuk dpi |
| Statistik | Implementasi sendiri: fungsi beta tak lengkap (nilai p untuk t dan F), dekomposisi eigen Jacobi (PCA), rarefaksi Hurlbert |
| Berkas tabel | SheetJS (XLSX/XLS), pengurai CSV/TSV sendiri dengan deteksi pemisah dan desimal koma |
| WebGIS | MapLibre GL JS, ubin raster OSM/Esri/Google/OpenTopoMap, DEM Terrarium |
| GeoPDF | Penulis PDF sendiri dengan kamus `Viewport`/`Measure` GEO (EPSG:4326) |
| Huruf dan ikon | Fira Sans, Material Symbols Outlined (Google Fonts) |
| Hosting | GitHub Pages (statis) |

## Cara memakai

1. Buka aplikasi, pilih **Mulai proyek**, lalu isi profil proyek.
2. Di **Lembar data**, buka berkas CSV/TSV/XLSX atau seret berkas ke jendela. Periksa peran dan tipe kolom di panel bawah.
3. Rapikan data: sunting sel, filter, urutkan, kecualikan baris yang keliru.
4. Buka **Keanekaragaman**, pilih strata pada bilah atas, dan sesuaikan kolom pada bilah "Kolom yang dianalisis" bila perlu.
5. Salin paragraf dan tabel ke naskah, atau ekspor gambar 600 dpi.
6. Gunakan **Eksplorasi**, **Statistik**, **Komunitas**, dan **Peta** untuk analisis lanjutan.

## Format data

Format panjang (satu baris per catatan) dengan nama kolom bebas, misalnya:

| Petak | Nama Ilmiah | Tingkat | Jml | Diameter (cm) | Lat | Long | Elevasi (m) | Suhu (°C) |
|---|---|---|---|---|---|---|---|---|
| P01 | *Schima wallichii* | Pohon | 1 | 34,2 | -6.8512 | 108.4357 | 846 | 23,1 |

Tabel tanpa kolom spesies tetap dapat dianalisis; tingkat pertumbuhan dipakai sebagai kategori.

## Metode dan rujukan

Shannon (1948), Simpson (1949), Pielou (1966), Margalef (1958), Berger dan Parker (1970), Hill (1973), Curtis dan McIntosh (1951), Mueller-Dombois dan Ellenberg (1974), Sørensen (1948), Bray dan Curtis (1957), Hurlbert (1971), Chao (1984), Gotelli dan Colwell (2001), Magurran (2004), Legendre dan Legendre (2012), Montgomery dan Runger (2018). Rujukan lengkap dengan DOI tersedia di katalog metode dalam aplikasi.

## Hosting

```bash
git add .
git commit -m "EcoBiometrics"
git push origin main
```

Aplikasi dihosting di Vercel ([ecobiometrics.vercel.app](https://ecobiometrics.vercel.app)) dan otomatis ter-deploy setiap ada push ke `main`. Karena aplikasinya statis, GitHub Pages juga dapat dipakai.

## Materi presentasi

| Slide | Judul | Isi |
|---|---|---|
| 1 | EcoBiometrics | Judul, tagline, foto hutan pegunungan |
| 2 | Masalah | Data lapangan berformat beragam, analisis manual lambat, gambar belum siap jurnal |
| 3 | Solusi | Aplikasi peramban tanpa server: data → analisis → paragraf, gambar, tabel bernomor |
| 4 | Desain petak bersarang | Diagram 2 × 2, 5 × 5, 10 × 10, 20 × 20 m dan alasan analisis per strata |
| 5 | Lembar data | Excel-like, Enter menambah baris, filter, pivot, penetapan kolom fleksibel |
| 6 | Bab hasil otomatis | Contoh paragraf dengan sitasi, insight, kesimpulan, dan daftar pustaka |
| 7 | Grafik jurnal | Latar putih, sumbu L, tab tabel, jenis grafik, ekspor 600 dpi, editor plot |
| 8 | Eksplorasi lingkungan | Strata terhadap elevasi dan suhu, contoh "semai terbanyak pada 880–900 m" |
| 9 | Statistik | Korelasi, regresi, ANOVA, PCA berkuadran |
| 10 | Komunitas | Akumulasi spesies, Chao1, rarefaksi, Bray-Curtis |
| 11 | WebGIS | Layer tematik, medan 3D, tata letak cetak, GeoPDF |
| 12 | Katalog metode | Asal-usul rumus, contoh data, cara membaca grafik |
| 13 | Teknologi | Tabel tumpukan teknologi dan arsitektur tanpa server |
| 14 | Penutup | Rencana pengembangan dan tautan GitHub Pages |

## Lisensi dan atribusi

Kode: MIT. Foto: Tni_fans111, *Hutan di Taman Nasional Gunung Gede Pangrango* dan *Hutan Taman Nasional Gunung Gede Pangrango Hadap Atas*, CC BY-SA 4.0, Wikimedia Commons. Data peta dasar © kontributor OpenStreetMap (ODbL). MapLibre GL JS (BSD-3-Clause), SheetJS Community Edition (Apache-2.0), Material Symbols (Apache-2.0), Fira Sans (OFL).
