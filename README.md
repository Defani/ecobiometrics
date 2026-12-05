<div align="center">

<img src="logo.svg" alt="Logo EcoBiometrics" width="96">

# EcoBiometrics

**Aplikasi analisis vegetasi yang mengolah data lapangan menjadi indeks keanekaragaman dan menghasilkan grafik kualitas publikasi.**

[![Live](https://img.shields.io/badge/Aplikasi-ecobiometrics.vercel.app-000?logo=vercel&logoColor=white)](https://ecobiometrics.vercel.app)
![License](https://img.shields.io/badge/Lisensi-MIT-2f6b4f)
![Versi](https://img.shields.io/badge/Versi-2.0_(2026)-9a5b1c)
![Bahasa](https://img.shields.io/badge/Bahasa-ID_%7C_EN-16302a)
![Backend](https://img.shields.io/badge/Server-tidak_diperlukan-a7c957)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black)
![MapLibre](https://img.shields.io/badge/MapLibre_GL-5.6-396CB2?logo=maplibre&logoColor=white)
![Fabric.js](https://img.shields.io/badge/Fabric.js-Ploots_Click-5a3d2b)
![Layout Composer](https://img.shields.io/badge/Layout_Composer-1.11-2f6b4f)
![SheetJS](https://img.shields.io/badge/SheetJS-0.18-217346?logo=microsoftexcel&logoColor=white)
![sql.js](https://img.shields.io/badge/sql.js-GeoPackage-003B57?logo=sqlite&logoColor=white)
![shpjs](https://img.shields.io/badge/shpjs-Shapefile-6b7b8c)
![togeojson](https://img.shields.io/badge/togeojson-KML%2FGPX-6b7b8c)
![Material Symbols](https://img.shields.io/badge/Ikon-Material_Symbols-4285F4?logo=googlefonts&logoColor=white)
![Fira Sans](https://img.shields.io/badge/Huruf-Fira_Sans-4285F4?logo=googlefonts&logoColor=white)

**[Buka aplikasi](https://ecobiometrics.vercel.app)** · **[Buku panduan](https://ecobiometrics.vercel.app/panduan.html)** ([PDF](docs/Buku-Panduan-EcoBiometrics.pdf)) · **[Ebook tutorial](docs/Ebook-Tutorial-EcoBiometrics.pdf)** · [Fitur](#fitur) · [Tangkapan layar](#tangkapan-layar) · [Arsitektur](#arsitektur-teknologi) · [Sitasi](#cara-mengutip)

![Beranda EcoBiometrics](docs/screenshots/01-beranda.png)

</div>

---

## Ringkasan

EcoBiometrics adalah aplikasi web untuk mengolah data inventarisasi vegetasi hutan tropis dengan desain petak bersarang: semai 2 × 2 m, pancang 5 × 5 m, tiang 10 × 10 m, dan pohon 20 × 20 m. Seluruh perhitungan berjalan di peramban sehingga data lapangan tidak dikirim ke server mana pun.

Hasil analisis disusun seperti bab hasil artikel ilmiah. Setiap bagian bernomor memuat pengantar metode dengan sitasi, paragraf dengan angka yang mengikuti data, rujukan silang ke gambar dan tabel ("tersaji pada Gambar 2 dan Tabel 3"), insight, dan kesimpulan. Sitasi dalam kurung tertaut ke daftar pustaka di halaman yang sama.

Data contoh memakai 20 plot pengamatan di dalam Taman Nasional Gunung Ciremai (TNGC), Jawa Barat, pada elevasi 589–2.147 m dengan koordinat yang berada di dalam zonasi resmi taman nasional.

## Daftar isi

- [Fitur](#fitur)
- [Tangkapan layar](#tangkapan-layar)
- [Arsitektur teknologi](#arsitektur-teknologi)
- [Tumpukan teknologi](#tumpukan-teknologi)
- [Cara memakai](#cara-memakai)
- [Format data](#format-data)
- [Metode dan rujukan](#metode-dan-rujukan)
- [Pengembangan dan hosting](#pengembangan-dan-hosting)
- [Materi presentasi](#materi-presentasi)
- [Cara mengutip](#cara-mengutip)
- [Lisensi](#lisensi)

## Fitur

### 1. Profil proyek
Saat proyek dimulai, pengguna mengisi judul penelitian, nama wilayah, singkatan (misalnya TNGC), jenis kawasan, tahun survei, dan nama peneliti. Keterangan ini dipakai di setiap kalimat hasil ("… di kawasan TNGC"), keterangan gambar, dan judul tata letak peta.

### 2. Lembar data seperti Excel
- Lembar kerja tampil di bagian atas halaman Data. Lembar dibuka **kosong**; data contoh TNGC dapat dimuat dengan satu klik.
- Sel disunting langsung. Tombol **Enter** pada baris terakhir menambah baris baru.
- Tempel blok sel dari Excel atau Google Sheets; kolom baru dibuat otomatis bila perlu.
- Deteksi tipe kolom (Teks, Numerik, Kategori, Tanggal) dan konversi desimal koma.
- Filter per kolom (`>10`, `5..20`, teks, kategori), pencarian global, dan pengurutan.
- Pemilihan baris untuk dikecualikan atau dihapus, serta **pivot** baris × kolom dengan agregasi hitung, jumlah, rata-rata, minimum, dan maksimum.
- Tampilan terpisah per strata: Semua, Semai, Pancang, Tiang, Pohon.
- Peran kolom (spesies, plot, strata, jumlah, diameter, tinggi, elevasi, suhu, koordinat) ditebak dari nama dan isi kolom, lalu dapat diubah di setiap halaman analisis.

### 3. Analisis keanekaragaman dan struktur
- Kekayaan dan kelimpahan per plot, beserta plot terkaya dan termiskin.
- Indeks Shannon-Wiener (H′), Simpson (1−D), kemerataan Pielou (E), Margalef (Dmg), dan Berger-Parker.
- Indeks Nilai Penting (KR, FR, DR) dan sebaran kelas diameter (pola J terbalik).
- Perbandingan antarstrata dan kesamaan Sørensen semai–pohon sebagai indikator regenerasi.
- Daftar pustaka otomatis dari sitasi yang muncul di halaman.

### 4. Eksplorasi lingkungan
Sebaran setiap strata terhadap elevasi, suhu, atau variabel numerik lain: rata-rata ± SD per strata, ANOVA, histogram per kelas lingkungan, dan kalimat seperti "semai paling banyak dijumpai pada ketinggian 880–900 m, sedangkan pancang pada …".

### 5. Statistik seperti perangkat lunak statistik
Tata letak seperti aplikasi statistik desktop: **ribbon menu** berkategori di atas (Deskriptif, Uji beda rata-rata, Nonparametrik, Korelasi dan regresi, Multivariat), **panel dialog** variabel dengan seret dan lepas ke kotak peran (Dependen, Faktor, Kovariat), **jendela keluaran** bertabel gaya APA dengan tombol Salin dan Cetak, serta **bilah status** (data, jumlah baris, tingkat analisis).

| Kategori | Analisis |
|---|---|
| Deskriptif | Statistik deskriptif, tabel frekuensi, uji normalitas Shapiro-Wilk |
| Uji beda | Uji t satu sampel, uji t sampel bebas (Student dan Welch, uji Levene), uji t berpasangan, ANOVA satu arah dengan post hoc Holm, ANOVA dua arah |
| Nonparametrik | Mann-Whitney U, Wilcoxon bertanda, Kruskal-Wallis, khi-kuadrat dengan Cramér's V |
| Korelasi dan regresi | Pearson, Spearman, Kendall; regresi linear berganda (koefisien, R², ANOVA model, diagnostik residu) |
| Multivariat | PCA dengan biplot berkuadran, k-means++, klaster hierarki Ward dengan dendrogram |

Analisis dapat dijalankan pada tingkat baris (individu) atau tingkat plot (agregat).

### 6. Analisis komunitas
Kurva akumulasi spesies dengan pita 95%, penduga kekayaan Chao1, ACE, dan Jackknife, rarefaksi Hurlbert per strata, matriks ketidakmiripan Bray-Curtis, ordinasi, dan pengelompokan plot.

### 7. Grafik kualitas publikasi
- Gaya perangkat lunak grafik ilmiah: latar putih, bingkai sumbu penuh, tick mayor dan minor mengarah ke dalam, huruf Arial hitam, batang bergaris tepi tipis, tanpa garis kisi (dapat dinyalakan).
- Setiap gambar memiliki tab **Grafik | Tabel** dan pilihan jenis grafik (batang, garis, titik-batang, batang horizontal).
- Ringkasan di bawah grafik menyebut entitasnya, misalnya "Paling sedikit: 4 spesies, Plot P20".
- Penyunting cepat: keterangan, huruf, ukuran teks, garis kisi, 12 palet dengan gambar mini, ukuran dalam mm, dan **ekspor PNG 600 dpi** (metadata dpi tertanam) atau SVG.
- Setiap paragraf dan tabel memiliki tombol **Salin**; tabel tersalin sebagai TSV dan HTML sehingga rapi di Excel dan Word. Huruf dan ukuran tabel dapat diubah.

### 8. Editor plot (Ploots Click)
Editor kanvas berbasis Fabric.js dari [Ploots Click](https://github.com/Defani/Ploots-click) disematkan utuh. Tombol **Editor plot** pada grafik mana pun mengirim data gambar ke Ploots Click, yang menggambar ulang grafik sebagai objek yang dapat disunting penuh: jenis grafik, palet, sumbu, legenda, anotasi, bentuk, LaTeX, lapisan, dan ekspor.

### 9. WebGIS MapLibre
- Tampilan awal: zonasi resmi TN Gunung Ciremai (BIG Satu Peta) dan titik plot dari lembar data.
- Ruang kerja berpanel: panel kiri membulat terpisah dari peta berbingkai; legenda, bilah alat, koordinat, dan pita peta dasar melayang di dalam peta.
- Panel bertab **Cari · Layer · Katalog · Impor · Analisis** dengan legenda yang membaca legenda layanan ArcGIS secara langsung.
- Katalog layer dari tautan layanan: kawasan hutan dan PIPPIB (Kemenhut), zonasi dan batas kawasan konservasi (BIG), batas administrasi, tutupan pohon dan kehilangan hutan (GFW), tujuh indeks bahaya InaRISK, serta okurensi GBIF dan iNaturalist.
- Susunan layer dapat diubah (naik, turun, seret), dengan opasitas, simbologi per atribut, dan zoom ke layer.
- **Impor** GeoJSON, Shapefile (.zip), KML/KMZ/GPX, dan GeoPackage, termasuk reproyeksi UTM dan Web Mercator.
- Medan 3D, bayangan lereng, bangunan 3D, proyeksi globe, langit, pengukuran jarak dan luas, serta pencarian lokasi.
- Peta dasar OSM, citra satelit, Esri, topografi, terang, dan kosong.

### 10. Tata letak peta (Layout Composer)
[Layout Composer](https://github.com/Defani/Layout-Composer) disematkan dengan seluruh fiturnya: elemen peta, inset, legenda, arah utara, skala batang dan numerik, grid koordinat, teks, tabel, LaTeX, Mermaid, gambar, simbol, dan bentuk. Semua elemen dapat digeser dan diubah ukurannya. Tersedia lima template EcoBiometrics (A4 lanskap panel kanan, A4 potret panel bawah, A3 poster, A4 judul atas, dan A3 potret adaptasi FOLUR) dengan logo dan tanda **Built with EcoBiometrics**. Ekspor **PNG, JPG, PDF, GeoPDF**, dan SVG.

### 11. Pusat pembelajaran
Katalog materi bergaya kursus: pencarian, filter kelompok/tingkat/jenis metode, dan kartu bersampul. Setiap materi disajikan berurutan: asal-usul rumus (penemu dan tahun), fungsi, rumus dan simbol, contoh data dummy yang dihitung langsung, cara membaca grafik, interpretasi bergaya "Menurut …, hal ini berarti …", kesimpulan, dan referensi berlabel Zotero atau Standar.

### 12. Dua bahasa, tema, dan tampilan ponsel
Seluruh antarmuka dan teks hasil tersedia dalam Bahasa Indonesia baku dan bahasa Inggris melalui toggle ID/EN. Toggle tema terang/gelap memakai peralihan halus; latar grafik tetap putih untuk keperluan jurnal. Tata letak menyesuaikan layar ponsel.

### 13. Buku panduan
[Buku panduan](https://ecobiometrics.vercel.app/panduan.html) memuat langkah penggunaan setiap menu, landasan teori indeks dan uji statistik, tabel pemilihan uji, cara menulis hasil, pertanyaan umum, glosarium, dan daftar pustaka. Versi cetak tersedia sebagai [PDF](docs/Buku-Panduan-EcoBiometrics.pdf).


### 14. Ebook tutorial dan data dummy
[Ebook tutorial](docs/Ebook-Tutorial-EcoBiometrics.pdf) (PDF A4, ±120 halaman, juga tersedia sebagai [halaman web](https://ecobiometrics.vercel.app/tutorial.html)) memandu dari mengunggah data sampai menyusun bab hasil: konsep inventarisasi, aturan menyiapkan tabel, unggah dan pemetaan kolom, lembar data, setiap bagian analisis beserta rumus dan contoh hitung, 17 uji statistik satu per satu (tujuan, asumsi, langkah, hasil, cara membaca, contoh kalimat laporan), analisis komunitas, WebGIS dan tata letak, editor plot, studi kasus, pemecahan masalah, glosarium, rangkuman rumus, dan daftar pustaka ber-DOI.

Seluruh contoh memakai data dummy (fiktif) 40 plot, 1.009 baris, 30 spesies di sekitar TN Gunung Ciremai:
- [data_tutorial_ciremai.xlsx](data/tutorial/data_tutorial_ciremai.xlsx) · [CSV](data/tutorial/data_tutorial_ciremai.csv) · [data_latihan_kotor.csv](data/tutorial/data_latihan_kotor.csv) (untuk latihan pembersihan data)
- Buka langsung di aplikasi: `https://ecobiometrics.vercel.app/?data=data/tutorial/data_tutorial_ciremai.xlsx#analisis`

## Tangkapan layar

| Menu | Tampilan |
|---|---|
| **Menu utama** | ![Menu](docs/screenshots/02-menu.png) |
| **Lembar data** | ![Lembar data](docs/screenshots/03-lembar-data.png) |
| **Analisis keanekaragaman** | ![Analisis](docs/screenshots/04-analisis.png) |
| **Eksplorasi lingkungan** | ![Eksplorasi](docs/screenshots/05-eksplorasi.png) |
| **Statistik: regresi** | ![Regresi](docs/screenshots/06-statistik-regresi.png) |
| **Statistik: ANOVA** | ![ANOVA](docs/screenshots/07-statistik-anova.png) |
| **Analisis komunitas** | ![Komunitas](docs/screenshots/08-komunitas.png) |
| **WebGIS** | ![Peta](docs/screenshots/09-peta.png) |
| **Tata letak peta** | ![Tata letak](docs/screenshots/10-tata-letak.png) |
| **Editor plot** | ![Editor plot](docs/screenshots/11-editor-plot.png) |
| **Pusat pembelajaran** | ![Katalog metode](docs/screenshots/12-katalog-metode.png) |

## Arsitektur teknologi

```mermaid
flowchart TB
  subgraph Masukan["Masukan"]
    F1["CSV / TSV / XLSX"]
    F2["Tempel dari Excel"]
    F3["Data contoh TNGC"]
    G1["GeoJSON / SHP / KML / GPKG"]
  end

  subgraph Peramban["Peramban pengguna (tanpa server)"]
    direction TB
    SH["Lembar data<br/>SheetJS, deteksi tipe, filter, pivot"]
    ST["State proyek<br/>profil, peran kolom, strata"]
    subgraph Mesin["Mesin analisis (JavaScript)"]
      EC["Ekologi<br/>H′, D, E, INP, Sørensen"]
      SA["Statistik<br/>t, ANOVA, nonparametrik, regresi"]
      MV["Multivariat<br/>PCA Jacobi, k-means++, Ward"]
      KM["Komunitas<br/>Chao1, ACE, rarefaksi, Bray-Curtis"]
    end
    TX["Penyusun teks ilmiah<br/>paragraf dinamis, sitasi, daftar pustaka"]
    CH["Grafik SVG<br/>sumbu L, palet, PNG 600 dpi"]
    subgraph Geo["WebGIS"]
      ML["MapLibre GL 5.6<br/>3D, globe, hillshade"]
      IM["Impor<br/>shpjs, togeojson, sql.js"]
    end
    LC["Layout Composer<br/>template, PNG/JPG/PDF/GeoPDF"]
    PC["Ploots Click<br/>Fabric.js"]
  end

  subgraph Layanan["Layanan peta eksternal"]
    S1["BIG Satu Peta"]
    S2["Kemenhut ArcGIS"]
    S3["GFW, InaRISK"]
    S4["GBIF, iNaturalist"]
    S5["OSM, Esri, OpenFreeMap, Terrarium DEM"]
  end

  F1 & F2 & F3 --> SH --> ST --> Mesin
  Mesin --> TX & CH
  CH --> PC
  ST --> ML
  G1 --> IM --> ML
  Layanan --> ML
  ML --> LC
  TX --> O1["Naskah: salin paragraf dan tabel"]
  CH --> O2["Gambar PNG 600 dpi / SVG"]
  LC --> O3["Peta cetak PNG / JPG / GeoPDF"]
```

Struktur berkas:

```text
index.html                    aplikasi (HTML, CSS, dan JavaScript dalam satu berkas)
panduan.html                  buku panduan (versi PDF di docs/)
logo.svg                      logo EcoBiometrics
data/tngc_zonasi.geojson      zonasi TN Gunung Ciremai (BIG Satu Peta)
vendor/layout-composer/       Layout Composer (MIT) dan template EcoBiometrics
ploots/                       Ploots Click (Fabric.js)
docs/screenshots/             tangkapan layar README
legacy/                       versi lama Biomet Indeks
```

## Tumpukan teknologi

| Lapisan | Teknologi |
|---|---|
| Antarmuka | HTML5, CSS3 dengan token warna (mode terang dan gelap), JavaScript tanpa kerangka kerja |
| Grafik | SVG native, ekspor kanvas dengan chunk `pHYs` untuk metadata dpi |
| Statistik | Implementasi sendiri: fungsi beta dan gamma tak lengkap, Shapiro-Wilk (Royston), Levene, Welch, Holm, OLS dengan invers matriks, ANOVA dua arah, Jacobi eigen, k-means++, Ward |
| Tabel | SheetJS (XLSX/XLS), pengurai CSV/TSV dengan deteksi pemisah dan desimal koma |
| WebGIS | MapLibre GL JS 5.6, OpenFreeMap (bangunan 3D), DEM Terrarium, ArcGIS REST, Nominatim |
| Impor spasial | shpjs, @tmcw/togeojson, JSZip, sql.js (GeoPackage) |
| Tata letak peta | Layout Composer, penulis GeoPDF dengan kamus `Viewport`/`Measure` GEO |
| Editor plot | Ploots Click (Fabric.js) |
| Huruf dan ikon | Fira Sans; set ikon garis tipis satu warna buatan sendiri (navigasi, ribbon statistik, panel peta) dan Material Symbols Outlined untuk ikon kecil |
| Hosting | Vercel (deploy otomatis dari `main`); kompatibel dengan GitHub Pages |

## Cara memakai

1. Buka [ecobiometrics.vercel.app](https://ecobiometrics.vercel.app), pilih **Mulai proyek**, lalu isi profil proyek.
2. Di **Lembar data**, buka berkas CSV/TSV/XLSX, tempel dari Excel, atau muat data contoh.
3. Periksa peran dan tipe kolom, lalu rapikan data dengan filter, pengurutan, dan pengecualian baris.
4. Buka **Analisis**, pilih strata, dan sesuaikan kolom pada bilah "Kolom yang dianalisis" bila perlu.
5. Salin paragraf dan tabel ke naskah, atau ekspor gambar 600 dpi. Sunting gambar lebih lanjut di **Editor plot**.
6. Gunakan **Eksplorasi**, **Statistik**, **Komunitas**, dan **Peta** untuk analisis lanjutan dan peta cetak.

## Format data

Format panjang (satu baris per catatan) dengan nama kolom bebas, misalnya:

| Petak | Zona | Nama Ilmiah | Tingkat | Jml | Diameter (cm) | Lat | Long | Elevasi (m) | Suhu (°C) |
|---|---|---|---|---|---|---|---|---|---|
| P01 | Rimba | *Schima wallichii* | Pohon | 1 | 34,2 | -6.8512 | 108.4357 | 846 | 23,1 |

Tabel tanpa kolom spesies tetap dapat dianalisis; tingkat pertumbuhan dipakai sebagai kategori.

## Metode dan rujukan

Shannon (1948), Simpson (1949), Pielou (1966), Margalef (1958), Berger dan Parker (1970), Hill (1973), Curtis dan McIntosh (1951), Mueller-Dombois dan Ellenberg (1974), Sørensen (1948), Bray dan Curtis (1957), Hurlbert (1971), Chao (1984), Gotelli dan Colwell (2001), Magurran (2004), Shapiro dan Wilk (1965), Royston (1995), Levene (1960), Welch (1947), Mann dan Whitney (1947), Wilcoxon (1945), Kruskal dan Wallis (1952), Kendall (1938), Holm (1979), Ward (1963), MacQueen (1967), Cohen (1988), Legendre dan Legendre (2012). Rujukan lengkap dengan DOI tersedia di katalog metode dalam aplikasi.

## Pengembangan dan hosting

Aplikasi bersifat statis. Untuk menjalankannya secara lokal:

```bash
python -m http.server 8000
# buka http://localhost:8000
```

Parameter URL untuk demonstrasi: `?demo=1` memuat data contoh, `?lang=en` beralih ke bahasa Inggris, `?theme=dark` memakai tema gelap, `?an=reg` membuka analisis statistik tertentu, dan `?toed=0` mengirim gambar pertama ke Editor plot.

Setiap push ke `main` ter-deploy otomatis ke Vercel.

## Materi presentasi

| Slide | Judul | Isi |
|---|---|---|
| 1 | EcoBiometrics | Judul, tagline, logo, foto hutan pegunungan |
| 2 | Masalah | Data lapangan berformat beragam, analisis manual lambat, gambar belum siap jurnal |
| 3 | Solusi | Aplikasi peramban tanpa server: data → analisis → paragraf, gambar, dan tabel bernomor |
| 4 | Desain petak bersarang | Petak 2 × 2, 5 × 5, 10 × 10, dan 20 × 20 m serta alasan analisis per strata |
| 5 | Lembar data | Lembar seperti Excel, Enter menambah baris, tempel, filter, pivot, peran kolom |
| 6 | Bab hasil otomatis | Paragraf dengan sitasi, insight, kesimpulan, dan daftar pustaka |
| 7 | Grafik publikasi | Bingkai penuh, tick ke dalam dan minor, Arial, tab tabel, jenis grafik, 12 palet, ekspor 600 dpi |
| 8 | Editor plot | Ploots Click: grafik yang dapat disunting penuh di kanvas Fabric.js |
| 9 | Eksplorasi lingkungan | Strata terhadap elevasi dan suhu |
| 10 | Statistik | Antarmuka seret dan lepas, 17 analisis dalam 5 kategori |
| 11 | Komunitas | Akumulasi spesies, Chao1, rarefaksi, Bray-Curtis, klaster |
| 12 | WebGIS | Zonasi TNGC, katalog layer, impor data spasial, 3D dan globe |
| 13 | Tata letak peta | Layout Composer, lima template, GeoPDF |
| 14 | Katalog metode | Asal-usul rumus, contoh data, cara membaca grafik |
| 15 | Arsitektur | Diagram teknologi dan pemrosesan tanpa server |
| 16 | Penutup | Rencana pengembangan, tautan aplikasi, dan cara mengutip |

## Cara mengutip

Jika EcoBiometrics dipakai dalam penelitian atau publikasi, kutip sebagai berikut:

> Ismail, A. Y., & Alfitriansyah, D. A. (2026). *EcoBiometrics: Aplikasi analisis vegetasi untuk indeks keanekaragaman dan grafik kualitas publikasi* (Versi 2.0) [Perangkat lunak]. https://github.com/Defani/ecobiometrics

```bibtex
@software{ismail_alfitriansyah_2026_ecobiometrics,
  author  = {Ismail, Agus Yadi and Alfitriansyah, Defani Arman},
  title   = {EcoBiometrics: Aplikasi analisis vegetasi untuk indeks keanekaragaman dan grafik kualitas publikasi},
  year    = {2026},
  version = {2.0},
  url     = {https://github.com/Defani/ecobiometrics}
}
```

## Lisensi

Kode EcoBiometrics dirilis di bawah [Lisensi MIT](LICENSE), © 2026 Agus Yadi Ismail dan Defani Arman Alfitriansyah.

Komponen pihak ketiga tetap mengikuti lisensinya masing-masing: Layout Composer (MIT), Ploots Click (MIT), MapLibre GL JS (BSD-3-Clause), SheetJS Community Edition (Apache-2.0), shpjs (MIT), @tmcw/togeojson (BSD-2-Clause), JSZip (MIT), sql.js (MIT), Material Symbols (Apache-2.0), dan Fira Sans (OFL). Data peta dasar © kontributor OpenStreetMap (ODbL); zonasi TNGC dari BIG Satu Peta. Foto beranda: BastianKyle, *Taman Nasional Gunung Ciremai Jawa Barat*, CC BY-SA 4.0, Wikimedia Commons; foto hutan: Tni_fans111, CC BY-SA 4.0, Wikimedia Commons.
