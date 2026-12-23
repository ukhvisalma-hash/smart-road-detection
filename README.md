# 🛣️ Smart Road Detection

**Sistem Pemantauan & Deteksi Jalan Berlubang (*Pothole*) dan Genangan Air (*Water Puddle*) Berbasis Computer Vision & GIS**

![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5.4.11-646CFF?style=flat-square&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4.15-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Leaflet](https://img.shields.io/badge/React_Leaflet-4.2.1-199900?style=flat-square&logo=leaflet&logoColor=white)

---

## 📖 Deskripsi Singkat

**Smart Road Detection** adalah aplikasi web frontend dashboard interaktif yang dirancang untuk membantu pemantauan kondisi infrastruktur jalan raya menggunakan pendekatan *Computer Vision* (simulasi deteksi objek **YOLOv8s**) dan pemetaan **Sistem Informasi Geografis (GIS)**. Aplikasi ini berfokus pada pendeteksian dua jenis anomali utama jalan raya—yaitu **jalan berlubang (*pothole*)** dan **genangan air (*water_puddle*)**—serta menyediakan sistem peringatan dini bagi pengemudi, peta sebaran lokasi kerusakan di wilayah Kota Bandar Lampung, dan manajemen laporan pemeliharaan jalan.

---

## 🎯 Latar Belakang & Tujuan Proyek

### Latar Belakang
Kerusakan permukaan jalan seperti lubang (*pothole*) dan genangan air (*water puddle*) sering kali menjadi penyebab kecelakaan lalu lintas, kerusakan kendaraan, serta kemacetan di kawasan perkotaan. Pendataan kerusakan jalan secara manual membutuhkan waktu lama dan tidak terintegrasi secara spasial untuk menentukan prioritas perbaikan.

### Tujuan Proyek
- **Deteksi & Peringatan Dini Berkendara:** Menyediakan antarmuka pemantauan kamera *dashcam* secara *real-time* yang mampu menandai lubang maupun genangan air beserta jarak dan tingkat *confidence*-nya, lengkap dengan peringatan audio saat objek memasuki zona bahaya (*Danger Zone ROI*).
- **Pemetaan Spasial (GIS):** Memvisualisasikan titik lokasi kerusakan jalan di atas peta interaktif Kota Bandar Lampung per kecamatan agar instansi terkait mudah memetakan area prioritas.
- **Pelaporan & Pelacakan Perbaikan:** Menyediakan riwayat deteksi terstruktur yang mendukung pembaruan status penanganan (*Belum Ditangani*, *Dalam Perbaikan*, *Selesai*) dan ekspor laporan ke format `.csv`.

---

## ✨ Fitur Utama

### 1. 🧭 Navigasi Ringkas, Telemetri Header & Dual Theme
- **Top Navigation Bar:** Navigasi horizontal dengan 3 modul utama (**Live Detection**, **GIS Monitoring**, dan **Laporan & Riwayat**) yang responsif untuk desktop maupun perangkat mobile.
- **Indikator Status Telemetri:** Menampilkan status model (`YOLOv8s (Active)`), kecepatan inferensi (`FPS`), koordinat GPS aktif (`-5.3971, 105.2668`), serta tombol **Audio Alert (On/Off)** berbasis Web Audio API.
- **Dual Theme (Light & Soft Dark Mode):** Tombol pengubah tema (Matahari / Bulan) dengan **Mode Terang** sebagai default dan **Mode Gelap** (*Soft Slate*), tersimpan otomatis di `localStorage`.

### 2. 🎥 Live Detection (Mode Berkendara)
- **4 Kartu Metrik Real-Time:** Menampilkan **FPS Saat Ini**, **Latensi Inferensi (ms)**, **Total Pothole**, dan **Total Water Puddle**.
- **3 Pilihan Sumber Input Viewport (16:9):**
  - **Simulasi Live Dashcam:** Animasi jalan raya berbasis HTML5 `<canvas>` lengkap dengan kontrol *Play/Pause*, *Reset*, dan pengatur kecepatan (`0.7x`, `1.0x`, `1.5x`).
  - **Upload Gambar:** Mendukung unggah foto jalan untuk simulasi *overlay bounding box* dan fitur **Re-Scan**.
  - **Upload Video:** Mendukung unggah rekaman video (`.mp4` / `.webm`) dengan *overlay bounding box* tersinkronisasi.
- **Confidence Threshold & Danger Zone ROI:** Slider ambang batas akurasi (`0.30` – `0.95`, default `0.60`) yang menyaring *bounding box* secara dinamis, serta toggle garis panduan **Danger Zone ROI (0–18m)**.
- **Floating Alert Pill & Peringatan Audio:** Notifikasi mengambang otomatis di bagian atas viewport saat objek masuk ke zona bahaya, disertai bunyi bip peringatan melalui **Web Audio API** jika audio aktif.
- **Live Detection Feed & Simpan ke GIS:** Log deteksi waktu nyata (waktu, kelas, *confidence*, koordinat GPS) dan tombol **Simpan ke GIS** untuk menambahkan hasil tangkapan ke peta dan tabel laporan.

### 3. 🗺️ GIS Monitoring Dashboard (Pemantauan Peta)
- **4 Kartu Ringkasan KPI:** Menampilkan **Total Titik Kerusakan**, persentase **Jalan Berlubang (Pothole)**, **Genangan Air (Water Puddle)**, serta rincian **Status Perbaikan**.
- **Peta Interaktif React-Leaflet (Bandar Lampung):**
  - Pin berwarna berbeda: **Rose/Merah** untuk *Pothole* dan **Sky/Biru** untuk *Water Puddle*.
  - **Popup Detail Lokasi:** Menampilkan pratinjau *frame capture* SVG lengkap dengan *bounding box*, ID deteksi, nama jalan, kecamatan, *confidence score*, waktu, koordinat GPS, serta tombol ubah status perbaikan langsung dari peta.
  - **Sinkronisasi Tema Peta:** Gaya peta **Otomatis** mengikuti Light/Dark Mode (CARTO Positron / CARTO DarkMatter), serta opsi manual **OSM** dan **Satelit**.
  - **Zona Daerah & Navigasi Kecamatan:** Overlay lingkaran zona kecamatan (*toggle* `Zona: ON/OFF`) dan panel kartu **Sebaran per Daerah** (10 kecamatan di Bandar Lampung) yang otomatis melakukan *zoom/fly-to* ke titik terkait saat diklik.
- **Filter Lengkap:** Filter berdasarkan kelas kerusakan, status perbaikan, kecamatan, dan rentang tanggal.

### 4. 📊 Laporan & Riwayat Deteksi
- **Tabel Data Terstruktur:** Menampilkan ID, thumbnail *frame capture* (dapat diklik untuk modal pratinjau ukuran penuh), waktu deteksi, kelas kerusakan, bar *confidence score*, lokasi & koordinat GPS, serta dropdown pengubah status penanganan secara langsung.
- **Pencarian & Filter Multi-Kriteria:** Pencarian berdasarkan ID, nama jalan, kecamatan, atau koordinat GPS, dikombinasikan dengan filter kelas, daerah, dan status.
- **Export CSV:** Tombol ekspor untuk mengunduh log deteksi hasil filter ke file `.csv` (dengan UTF-8 BOM agar rapi dibuka di Microsoft Excel).

---

## 🛠️ Teknologi & Tools yang Digunakan

| Kategori | Teknologi / Library | Versi | Kegunaan |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React & React DOM | `^18.3.1` | Membangun antarmuka berbasis komponen dan manajemen state |
| **Build Tool** | Vite (`@vitejs/plugin-react`) | `^5.4.11` | Server pengembangan cepat (*HMR*) dan *bundling* produksi |
| **Styling** | Tailwind CSS, PostCSS, Autoprefixer | `^3.4.15` | Utilitas styling responsif dan dukungan *Dual Theme* (`darkMode: 'class'`) |
| **Ikonografi** | Lucide React | `^0.460.0` | Kumpulan ikon UI modern yang ringan dan konsisten |
| **Pemetaan GIS** | Leaflet & React-Leaflet | `^1.9.4` / `^4.2.1` | Peta interaktif, marker kustom, popup, tooltip, dan zona wilayah |
| **Grafis & Audio Native** | HTML5 Canvas API & Web Audio API | Browser Native | Simulasi viewport dashcam/bounding box dan generator suara bip peringatan |

> **Catatan Data & Inferensi:** Pada versi frontend ini, proses inferensi YOLOv8s disimulasikan di sisi klien (*client-side canvas*) dan menggunakan data awal realistis pada `src/data/mockDetections.js` (14 titik deteksi di 10 kecamatan Kota Bandar Lampung) agar seluruh fitur dapat langsung diuji tanpa memerlukan server backend terpisah.

---

## 📂 Struktur Folder Proyek

```text
Smartroad/
├── index.html                      # Entry HTML, font Google (Inter & JetBrains Mono), inisialisasi tema
├── package.json                    # Daftar dependensi dan skrip npm (dev, build, preview)
├── package-lock.json               # Lockfile versi dependensi npm
├── postcss.config.js               # Konfigurasi PostCSS untuk Tailwind CSS & Autoprefixer
├── tailwind.config.js              # Konfigurasi Tailwind CSS (darkMode: 'class', custom fonts)
├── vite.config.js                  # Konfigurasi Vite dengan plugin React
├── .gitignore                      # Daftar file/folder yang diabaikan Git (termasuk node_modules & dist)
└── src/
    ├── App.jsx                     # Komponen root, manajemen state global (tab, tema, GPS, daftar deteksi)
    ├── index.css                   # Directive Tailwind CSS, scrollbar kustom, dan styling Leaflet Light/Dark
    ├── main.jsx                    # Mount aplikasi React ke DOM dan import stylesheet Leaflet
    ├── components/
    │   ├── DriverAlertBanner.jsx   # Floating alert pill peringatan bahaya di atas viewport kamera
    │   ├── HeaderStatus.jsx        # Top navigation bar, status model/FPS/GPS, toggle audio & tema
    │   ├── KpiCards.jsx            # 4 kartu ringkasan KPI pada dashboard GIS Monitoring
    │   ├── LiveMetricsPanel.jsx    # 4 kartu metrik baris atas Live Detection, slider threshold & Live Feed
    │   └── Sidebar.jsx             # Komponen sidebar navigasi alternatif
    ├── data/
    │   └── mockDetections.js       # Data dummy 14 titik deteksi Bandar Lampung, zona kecamatan, & SVG generator
    ├── pages/
    │   ├── GisMonitoringPage.jsx   # Halaman pemantauan peta interaktif, filter multi-parameter & daftar kecamatan
    │   ├── LiveDetectionPage.jsx   # Halaman utama deteksi kamera (Simulasi Dashcam, Upload Gambar & Video)
    │   └── ReportsPage.jsx         # Halaman tabel riwayat deteksi, modal bukti frame, dan fitur Export CSV
    └── utils/
        ├── audioAlert.js           # Utilitas Web Audio API untuk efek suara bip peringatan bahaya
        └── formatters.js           # Pemformat tanggal/waktu, style badge status, dan generator file CSV
```

---

## 📋 Persyaratan Sistem

Sebelum menjalankan proyek secara lokal, pastikan perangkat Anda telah terpasang:
- **Node.js** versi `18.x` atau lebih baru (disarankan versi LTS).
- **npm** (sudah termasuk dalam instalasi Node.js).
- Browser modern yang mendukung HTML5 Canvas, Web Audio API, dan ES Modules (Chrome, Edge, Firefox, atau Safari versi terbaru).
- Koneksi internet (diperlukan saat memuat *tile* peta OpenStreetMap / CARTO / Esri Satellite dan Google Fonts).

---

## 🚀 Langkah Instalasi & Menjalankan Proyek

1. **Clone repository ini** (atau masuk ke direktori proyek):
   ```bash
   git clone <url-repository-anda>
   cd Smartroad
   ```

2. **Instal seluruh dependensi:**
   ```bash
   npm install
   ```
   > **Tips Pengguna Windows PowerShell:** Jika muncul error *`running scripts is disabled on this system`*, gunakan `npm.cmd install` atau jalankan melalui Command Prompt (`cmd`).

3. **Jalankan server pengembangan (*development server*):**
   ```bash
   npm run dev
   ```
   *(Atau `npm.cmd run dev` di PowerShell jika skrip `.ps1` dibatasi).*

4. **Buka di browser:**
   Akses URL lokal yang ditampilkan oleh Vite di terminal (umumnya `http://localhost:5173`).

5. **Build untuk produksi (opsional):**
   ```bash
   npm run build
   npm run preview
   ```
   - `npm run build` akan menghasilkan berkas siap produksi di folder `dist/`.
   - `npm run preview` menjalankan pratinjau lokal dari hasil build `dist/`.

---

## 🖼️ Preview Dashboard

Aplikasi terdiri dari 3 tampilan utama yang dapat diakses langsung melalui *Top Navigation Bar*:

| Tampilan / Tab | Ringkasan Antarmuka |
| :--- | :--- |
| **1. Live Detection** | Menampilkan 4 kartu KPI (*FPS*, *Latensi*, *Total Pothole*, *Total Water Puddle*), viewport kamera 16:9 (*Simulasi Live Dashcam*, *Upload Gambar*, *Upload Video*) dengan *floating alert pill*, pengatur *Confidence Threshold*, dan *Live Detection Feed*. |
| **2. GIS Monitoring** | Menampilkan 4 kartu KPI infrastruktur, peta interaktif Kota Bandar Lampung dengan marker *Pothole* & *Water Puddle*, popup bukti *frame capture* + tombol ubah status, filter horizontal, serta kartu navigasi per kecamatan. |
| **3. Laporan & Riwayat** | Menampilkan tabel lengkap riwayat deteksi dengan pencarian, filter kelas/daerah/status, modal pratinjau gambar bukti, pengubah status penanganan, dan tombol **Export CSV**. |

> 💡 **Tips Dokumentasi GitHub:** Anda dapat menambahkan tangkapan layar aplikasi (misalnya `docs/live-detection.png`, `docs/gis-monitoring.png`, dan `docs/reports.png`) setelah menjalankan `npm run dev` dan menyematkannya pada bagian ini.

---

## 👨‍💻 Informasi Pengembang

- **Proyek:** Smart Road Detection — Mata Kuliah *Computer Vision* (Semester 5)
- **Cakupan Wilayah Studi:** Kota Bandar Lampung, Lampung
- **Kontributor / Pengembang:** *[Silakan isi Nama / NIM / Link Profil GitHub Anda di sini]*

---

<p align="center">
  Dibuat untuk mendukung pemantauan infrastruktur jalan yang lebih aman dan responsif.
</p>
