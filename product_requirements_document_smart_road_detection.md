# Product Requirements Document (PRD)
**Nama Produk:** Smart Road Detection System  
**Versi Dokumen:** 1.0  
**Tanggal:** 10 Desember 2026  
**Status:** Draft Final  

---

## 1. Ringkasan Eksekutif (Executive Summary)
**Smart Road Detection** adalah sistem berbasis *Computer Vision* dan *Deep Learning* yang dirancang untuk mendeteksi, mengklasifikasikan, dan memetakan kerusakan permukaan jalan berupa **jalan berlubang (*pothole*)** serta **genangan air (*water puddle*)** secara otomatis melalui input citra gambar maupun aliran video (*real-time*). Sistem ini bertujuan meningkatkan keselamatan pengendara melalui peringatan dini serta menyediakan data spasial yang akurat bagi instansi pengelola jalan untuk mempercepat pemeliharaan infrastruktur.

---

## 2. Latar Belakang & Pernyataan Masalah (Problem Statement)
* **Risiko Keselamatan Tinggi:** Jalan berlubang dan genangan air (yang sering menutupi lubang) menjadi penyebab utama kecelakaan lalu lintas tunggal, tergelincir (*aquaplaning*), serta kerusakan mekanis kendaraan, terutama pada malam hari dan musim hujan.
* **Inspeksi Manual Tidak Efisien:** Pemantauan kondisi jalan oleh instansi terkait masih mengandalkan survei lapangan secara visual oleh petugas, yang memakan waktu lama, berbiaya tinggi, dan rentan terhadap subjektivitas penilaian.
* **Keterlambatan Data Infrastruktur:** Belum tersedianya sistem pelaporan kerusakan jalan berbasis koordinat GPS secara otomatis membuat prioritas perbaikan jalan sering kali terlambat ditangani.

---

## 3. Tujuan & Metrik Keberhasilan (Goals & Success Metrics)

| Tujuan Produk | Indikator Kinerja Utama (KPI) | Target |
| :--- | :--- | :--- |
| **Akurasi Deteksi Tinggi** | *mean Average Precision* (mAP@0.5) pada dataset uji | $\ge 85\%$ untuk kelas *pothole* dan *water puddle* |
| **Pemrosesan Real-Time** | Kecepatan inferensi video (*Frames Per Second*) | $\ge 25$ FPS pada perangkat *edge* / *mobile* |
| **Minim Kesalahan Deteksi** | *False Positive Rate* (bayangan/tambalan aspal dianggap lubang) | $\le 10\%$ |
| **Respons Peringatan Cepat** | Latensi dari frame tertangkap hingga notifikasi muncul | $< 200$ milidetik |

---

## 4. Target Pengguna (User Personas)
1. **Pengendara Kendaraan (Driver / End-User):** Pengemudi mobil atau motor yang membutuhkan peringatan visual dan audio secara *real-time* saat mendekati lubang atau genangan air di depan kendaraan.
2. **Petugas Survei & Dinas Pekerjaan Umum (Infrastructure Operator):** Staf pengelola jalan yang membutuhkan dasbor pemetaan titik kerusakan jalan lengkap dengan foto bukti dan koordinat GPS untuk menentukan prioritas perbaikan.
3. **Pengembang / Tim AI (System Administrator):** Tim teknis yang bertugas melatih ulang model, mengelola dataset dari Roboflow, serta memantau performa sistem.

---

## 5. Ruang Lingkup Fitur (Functional Requirements)

### A. Modul Deteksi Computer Vision (Core AI Engine)
* **FR-01 (Deteksi Multi-Kelas):** Sistem harus mampu mendeteksi dan membedakan minimal dua kelas objek: `pothole` (jalan berlubang) dan `water_puddle` (genangan air).
* **FR-02 (Dukungan Input Ganda):** Sistem dapat memproses input berupa file gambar (`.jpg`, `.png`), rekaman video (`.mp4`, `.avi`), serta *live video stream* dari kamera.
* **FR-03 (Visualisasi Deteksi):** Sistem harus menampilkan *bounding box*, label kelas, dan *confidence score* (ambang batas default $\ge 0.60$) di atas objek yang terdeteksi.

### B. Modul Peringatan Dini (Driver Alert System)
* **FR-04 (Notifikasi Real-Time):** Jika objek terdeteksi dalam zona bahaya (jarak dekat/tengah lajur kendaraan), sistem memicu peringatan suara (*audio beep/voice alert*) dan indikator warna pada layar antarmuka.
* **FR-05 (Filter Peringatan Berulang):** Sistem mencegah bunyi alarm berulang untuk objek lubang yang sama dalam rentang waktu 3 detik menggunakan pelacakan objek (*object tracking*).

### C. Modul Pemetaan & Pelaporan (Logging & Dashboard)
* **FR-06 (Geotagging Otomatis):** Setiap deteksi valid secara otomatis merekam titik koordinat (Latitude, Longitude), *timestamp*, jenis kerusakan, dan tangkapan layar (*frame capture*).
* **FR-07 (Dasbor Pemantauan Peta):** Menampilkan sebaran titik kerusakan jalan pada peta interaktif dengan kode warna berbeda untuk lubang dan genangan air.
* **FR-08 (Ekspor Laporan):** Pengguna admin dapat mengunduh rekap data kerusakan jalan dalam format `.csv` atau `.pdf`.

---

## 6. Kebutuhan Non-Fungsional (Non-Functional Requirements)
* **Performa & Komputasi:** Model AI harus ringan (*lightweight*, misalnya arsitektur **YOLOv8n / YOLOv8s** atau **YOLOv11**) agar dapat berjalan pada perangkat *edge* (Raspberry Pi 5, NVIDIA Jetson Nano) maupun *smartphone* kelas menengah.
* **Ketahanan Lingkungan (Robustness):** Sistem harus tetap berfungsi optimal pada variasi pencahayaan siang hari, mendung, jalan basah setelah hujan, serta meminimalkan bias akibat pantulan cahaya air.
* **Ketersediaan Offline (Offline-First):** Fitur deteksi dan perekaman data GPS lokal harus tetap berjalan tanpa koneksi internet, dan melakukan sinkronisasi ke *cloud database* saat jaringan kembali tersedia.
* **Privasi Data:** Sistem secara otomatis menyamarkan (*blur*) pelat nomor kendaraan lain atau wajah pejalan kaki jika data visual diunggah ke dasbor publik.

---

## 7. Arsitektur & Spesifikasi Teknis (Tech Stack)
* **Dataset & Manajemen Data:** Roboflow Universe (anotasi format YOLO, augmentasi rotasi, *brightness*, dan *noise*).
* **Model AI / Framework:** Python, PyTorch, Ultralytics (YOLOv8 / YOLOv11), OpenCV.
* **Backend & API:** FastAPI atau Flask untuk layanan inferensi *server-side* dan sinkronisasi data.
* **Frontend / Dasbor:** React.js / Next.js dengan integrasi Leaflet atau Google Maps API untuk visualisasi GIS.
* **Database:** PostgreSQL + PostGIS (penyimpanan data spasial koordinat) dan Cloud Storage untuk bukti foto.

---

## 8. Alur Pengguna Utama (User Flow)
1. **Mode Berkendara (Real-Time):** Pengguna membuka aplikasi/perangkat kamera dasbor $\rightarrow$ Kamera memindai permukaan jalan di depan $\rightarrow$ Model AI mendeteksi lubang pada jarak 15 meter $\rightarrow$ Layar menampilkan kotak merah `Pothole (0.89)` dan mengeluarkan peringatan suara $\rightarrow$ Koordinat GPS tersimpan otomatis di latar belakang.
2. **Mode Pemantauan (Admin Dinas):** Petugas membuka dasbor web $\rightarrow$ Memfilter laporan berdasarkan tanggal dan jenis kerusakan $\rightarrow$ Melihat foto bukti lubang beserta lokasi akurat di peta $\rightarrow$ Menandai status kerusakan menjadi *"Dalam Perbaikan"* atau *"Selesai"*.

---

## 9. Batasan & Risiko Proyek (Constraints & Risks)
* **Kondisi Malam Hari Ekstrem:** Akurasi deteksi dapat menurun pada jalan tanpa penerangan lampu jalan (*PJU*) dan hanya mengandalkan lampu utama kendaraan. *Mitigasi:* Menambahkan dataset malam hari dan penyesuaian *gamma/contrast* pada tahap *preprocessing*.
* **Lubang Tertutup Air Penuh:** Genangan air yang sangat keruh dapat menyembunyikan kedalaman lubang di bawahnya. *Mitigasi:* Melabeli kondisi tersebut sebagai peringatan prioritas tinggi karena berpotensi menyimpan lubang tersembunyi.

---

## 10. Rencana Tahapan Pengembangan (Roadmap)

| Fase | Aktivitas Utama | Output / Deliverable |
| :--- | :--- | :--- |
| **Fase 1: Persiapan Data** | Kurasi dataset dari Roboflow Universe + pengambilan sampel jalan lokal, pembersihan label, dan augmentasi. | Dataset siap latih (Train/Val/Test) |
| **Fase 2: Pelatihan Model** | Eksperimen pelatihan model (YOLOv8n vs YOLOv8s), *hyperparameter tuning*, dan evaluasi mAP & FPS. | File bobot model terbaik (`best.pt` / `.onnx`) |
| **Fase 3: Pengembangan Sistem** | Pembuatan antarmuka deteksi *real-time*, integrasi modul GPS, dan pembuatan dasbor peta pelaporan. | Prototipe aplikasi & dasbor web |
| **Fase 4: Uji Lapangan** | Pengujian langsung di kendaraan pada berbagai kondisi cuaca (cerah, mendung, pasca-hujan) dan evaluasi akurasi lapangan. | Laporan evaluasi & sistem siap rilis (v1.0) |