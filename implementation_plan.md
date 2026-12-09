# Rencana Implementasi Final: Pembaruan Web GIS RADAR Bencana (`u:\Project\RADAR IOT`)

Dokumen ini menjadi acuan eksekusi untuk memfokuskan ulang aplikasi Web GIS **RADAR Bencana** di **`u:\Project\RADAR IOT`** agar selaras dengan tema **Disaster Mapping, Mitigation & Recovery** (EKRAF Peduli), dengan tetap menjaga kestabilan codebase yang sudah berjalan (workspace backup `u:\Project\RADAR REBUILD` tidak disentuh).

> [!IMPORTANT]
> **Keputusan Scope Final:**
> * **Workspace Eksekusi:** `u:\Project\RADAR IOT`
> * **Cakupan:** **Murni Web GIS (Fase 1–5)** — modul IoT tidak diimplementasikan pada tahap ini agar fokus 100% pada keandalan demo Web GIS (arsitektur tetap bersih dan tidak memutus fitur yang sudah berjalan).
> * **Penamaan Modul:** **`Audit Tapak`** *(subjudul panel: **Audit Risiko & Mitigasi Tapak**)* menggantikan `Radar Invest`.

---

## Ringkasan Status Fase Eksekusi

| Fase | Fokus Utama | Dampak Utama | Status |
| :--- | :--- | :--- | :---: |
| **Fase 1** | Perbaikan Bug Kritis & Sinkronisasi UX Showcase | Menghilangkan error filter fasilitas, ketidaksesuaian filter kejadian, center peta Bandung, crash mobile, dan membuka layer Pola Ruang untuk demo | ✅ Selesai |
| **Fase 2** | Reposisi `Radar Invest` $\rightarrow$ **`Audit Tapak`** + Engine Data Riil | Menghilangkan framing komersial/investasi dan menyinkronkan analisis tapak dengan `@turf/turf`, data dasimetrik desa, serta Pola Ruang RTRW | ✅ Selesai |
| **Fase 3** | Pilar **Monitoring Preventif & Pemulihan (*Recovery*)** | Menambah prakiraan hujan *live* (Open-Meteo) yang disilangkan dengan kerentanan wilayah, pencari 3 shelter/fasilitas kritis terdekat, & prioritas desa/pemulihan | ✅ Selesai |
| **Fase 4** | **Pemantapan Pilar Recovery, EKRAF Peduli & Pembersihan Legacy Pra-Showcase** | Memperkuat metrik *Recovery* & ekonomi kreatif, merapikan UX form `Audit Tapak`, memperluas data fasilitas antar-kecamatan, serta membersihkan sisa referensi Jawa Barat/Bandung di modal, template CSV, dan dokumentasi | ✅ Selesai |
| **Fase 5** | **Persiapan & Deployment ke Repository GitHub Baru & Proyek Vercel Baru** | Mengamankan `vercel.json`, melengkapi `api/uploaded-layers.ts`, membuat `.vercelignore` & memperbarui `.gitignore` (menghindari upload 2.17 GB folder `data/`), membersihkan file uji Bandung, serta menyiapkan langkah push GitHub & deploy Vercel baru | ✅ Disiapkan (Siap Push & Deploy User) |

---

## Fase 1 — Perbaikan Bug Kritis & Sinkronisasi UX Showcase *(✅ Selesai)*

1. **Perbaikan Basemap `API KEY REQUIRED` (CartoDB Positron) ke Tile Server Bebas API Key**
   * **Akar Masalah:** Basemap default di [MapContainer.tsx](file:///u:/Project/RADAR%20IOT/src/components/MapContainer.tsx#L150-L340) dan [MapView.tsx](file:///u:/Project/RADAR%20IOT/src/components/MapView.tsx#L65-L68) masih memakai `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`, yang di domain produksi (`vercel.app`) mengembalikan tile watermark **`API KEY REQUIRED`**.
   * **Perubahan:** Ganti basemap default ke **Esri Light Gray Canvas** (`World_Light_Gray_Base` + `World_Light_Gray_Reference`) bebas API key, tambah **Esri World Topo**, **OSM**, dan fallback otomatis ke OSM saat `tileerror`.
2. **Perbaikan Filter Fasilitas Kritis & Shelter per Kecamatan:** Menggunakan helper `filterFacilitiesByDistrict` berbasis `subdistrictName` di [spatialHelpers.ts](file:///u:/Project/RADAR%20IOT/src/utils/spatialHelpers.ts).
3. **Perbaikan Filter `TITIK BENCANA`:** Diselaraskan ke 5 hazard aktual (`Banjir`, `Banjir Bandang`, `Longsor`, `Gempa Bumi`, `Likuifaksi`).
4. **Sinkronisasi Titik Awal Peta, Timelapse & Default Wilayah:** Center ke Kabupaten Banjarnegara, rentang timelapse `2022–2026`, default admin Banjarnegara (`3304`), dan pembersihan `layers_index.json`.
5. **Perbaikan Crash Properti di `MobileBottomSheet.tsx`:** Menghubungkan langsung ke field aktual `RadarInvestResult` & `BuildingDistrictStat`.
6. **Pembukaan Layer Pola Ruang RTRW untuk Showcase Publik:** Toggle `Pola Ruang` dibuka langsung untuk publik di peta utama.

---

## Fase 2 — Reposisi `Radar Invest` $\rightarrow$ **`Audit Tapak`** & Engine Spasial Data Riil *(✅ Selesai)*

1. **Rebranding UI ke `Audit Tapak` (Audit Risiko & Mitigasi Tapak):** 5 kategori objek audit, 5 preset skenario Banjarnegara, dan output `Zona Aman / Layak Fungsi` vs `Zona Sempadan / Wajib Konservasi`.
2. **Upgrade Engine Kalkulasi ([radarInvestCalculator.ts](file:///u:/Project/RADAR%20IOT/src/utils/radarInvestCalculator.ts)):** Pencocokan `booleanPointInPolygon` (`@turf/turf`) terhadap 276 desa & 18 kecamatan, integrasi data dasimetrik (`getDesaImpact`) dan `VILLAGE_BUILDING_STATS`, serta irisan poligon [polaRuangGeo.json](file:///u:/Project/RADAR%20IOT/public/data/polaRuangGeo.json).

---

## Fase 3 — Pilar Monitoring Preventif & Pemulihan (*Recovery*) *(✅ Selesai)*

1. **Widget Monitor Cuaca & Peringatan Dini Preventif (`Open-Meteo Live + Fallback`)** di [weatherMonitoring.ts](file:///u:/Project/RADAR%20IOT/src/utils/weatherMonitoring.ts).
2. **Pencari 3 Shelter & Fasilitas Kritis Terdekat** via `findNearestFacilities` (`@turf/turf` `distance`).
3. **Dukungan Pemulihan & Desa Prioritas Mitigasi** (`getTopPriorityVillages` dan filter status penanganan).
4. **Pembaruan Konteks AI:** Injeksi cuaca aktif, 3 shelter terdekat, dan hasil `Audit Tapak` ke `activeContext`.

---

## Fase 4 — Pemantapan Pilar Recovery, EKRAF Peduli & Pembersihan Legacy Pra-Showcase *(✅ Selesai)*

1. **Penguatan Pilar Pemulihan (*Recovery*) & Konteks Ekonomi Kreatif (EKRAF):** Kartu **Status Pemulihan & Rehabilitasi** di `RightDashboard.tsx` & `MobileBottomSheet.tsx`, filter kecamatan di `AllDisasterIncidentsModal.tsx`, serta `recoveryRecommendations` di `radarInvestCalculator.ts`.
2. **Penyempurnaan UX Form `Audit Tapak`:** Label `Nama Objek / Lokasi Audit` dan judul otomatis berbasis desa jika input kosong.
3. **Perluasan Data Fasilitas & Konsistensi Kecamatan:** Penambahan 14 fasilitas (`FAC-BNJ-011`–`024`) menjadi 24 titik di seluruh 18 kecamatan, serta normalisasi ejaan `Purworejo Klampo` $\leftrightarrow$ `Purwareja Klampok` dan `Purwonegoro` $\leftrightarrow$ `Purwanegara`.
4. **Pembersihan Legacy Jawa Barat / Bandung:** Pembaruan `index.html`, `MyGeometryModal.tsx`, `MapContainer.tsx`, `RightDashboard.tsx`, `DataGuideModal.tsx` (Light Mode), 6 CSV di `public/template_data/`, `README.md`, `DOKUMENTASI_APLIKASI.md`, dan `PRD_Radar_Bencana.md`.

---

## Fase 5 — Persiapan & Deployment ke Repository GitHub Baru & Proyek Vercel Baru

### 5.1 Perbaikan Konfigurasi Vercel & Serverless Functions
1. **[vercel.json](file:///u:/Project/RADAR%20IOT/vercel.json):**
   * Ganti `buildCommand` menjadi `"npx vite build"` agar file server lokal (`dist/server.js`) tidak ikut dipublikasikan di dalam folder statis `dist/`.
   * Ubah SPA rewrite dari `"source": "/(.*)"` menjadi **`"source": "/((?!api/).*)"`** agar seluruh endpoint `/api/*` tidak pernah tertimpa oleh `/index.html`.
2. **[api/uploaded-layers.ts](file:///u:/Project/RADAR%20IOT/api/uploaded-layers.ts):**
   * Tambahkan endpoint serverless ringan `GET /api/uploaded-layers` yang mengembalikan `{ success: true, layers: [] }` (atau isi `layers_index.json`), sehingga panggilan dari [App.tsx](file:///u:/Project/RADAR%20IOT/src/App.tsx) dan [AdminDashboardPage.tsx](file:///u:/Project/RADAR%20IOT/src/components/AdminDashboardPage.tsx) saat runtime di Vercel tidak gagal mem-parsing HTML.
3. **Penanganan Aman API Admin & Fallback AI ([App.tsx](file:///u:/Project/RADAR%20IOT/src/App.tsx), [AdminDashboardPage.tsx](file:///u:/Project/RADAR%20IOT/src/components/AdminDashboardPage.tsx), [api/chat-ai.ts](file:///u:/Project/RADAR%20IOT/api/chat-ai.ts), [server.ts](file:///u:/Project/RADAR%20IOT/server.ts)):**
   * Tambahkan pengecekan `content-type: application/json` sebelum `res.json()` pada `fetchUploadedLayers` dan operasi admin lainnya, serta tampilkan pesan informatif apabila fitur tulis file admin dijalankan pada environment serverless Vercel yang bersifat *read-only*.
   * Pastikan `activeContext` ikut diteruskan pada fallback lokal [api/chat-ai.ts](file:///u:/Project/RADAR%20IOT/api/chat-ai.ts) dan [server.ts](file:///u:/Project/RADAR%20IOT/server.ts) ketika respons model AI kosong.

### 5.2 Pembersihan Ukuran Repository & Bundle Upload (2.17 GB $\rightarrow$ ~115 MB)
1. **[.gitignore](file:///u:/Project/RADAR%20IOT/.gitignore):**
   * Abaikan folder mentah berukuran raksasa dan proyek terpisah agar `git push` ke repository GitHub baru tidak gagal oleh batas 100 MB per file GitHub:
     * `data/03 PETA RENCANA/` (berisi file `.gdbtable` 496 MB & 545 MB)
     * `data/databaru/ciptabintar/` (proyek terpisah non-RADAR)
     * `*.gdb/`, `*.gdbtable`
2. **[.vercelignore](file:///u:/Project/RADAR%20IOT/.vercelignore):**
   * Buat `.vercelignore` untuk mengecualikan `data/`, `scripts/`, `server.ts`, `EWS.pptx`, `*.zip`, `*.rar`, `*.docx`, `.git/`, `node_modules/`, `dist/`, dan `.vercel/` saat deploy via Vercel CLI.
3. **Cleanup File Dummy Lama:**
   * Hapus file uji Bandung yang tidak terpakai di `public/uploads/1784873592925_test_batas_admin.geojson`.

### 5.3 Langkah Eksekusi Push GitHub Baru & Deploy Proyek Vercel Baru (oleh User)
Karena token Vercel CLI lokal saat ini tidak valid dan project ini akan di-deploy ke **repository GitHub baru** serta **proyek Vercel baru** (tanpa menimpa repo `studioinklusi/RADAR-Bencana` dan proyek `radar-bencana` lama):

1. **Buat Repository Kosong Baru di GitHub** (mis. `radarbencana-ekraf` atau `radar-bencana-banjarnegara`) tanpa README/gitignore awal.
2. **Arahkan Remote Git & Push ke Repository Baru:**
   ```powershell
   cd "u:\Project\RADAR IOT"
   git remote rename origin old-origin
   git remote add origin https://github.com/<username-github-anda>/<nama-repo-baru>.git
   git add .
   git commit -m "feat: RADAR Bencana Banjarnegara v2.0 (Mapping, Mitigation, Recovery & Vercel Ready)"
   git push -u origin main
   ```
3. **Import & Deploy di Dashboard Vercel (Paling Mudah & Otomatis):**
   * Buka [vercel.com/new](https://vercel.com/new) $\rightarrow$ **Import Git Repository** $\rightarrow$ pilih repository GitHub baru.
   * **Framework Preset:** `Vite` | **Build Command:** `npx vite build` | **Output Directory:** `dist` (otomatis terbaca dari `vercel.json`).
   * **Environment Variables:** Tambahkan `QWEN_API_KEY` (ambil nilainya dari `.env` lokal) pada Production & Preview. *(Tanpa `QWEN_API_KEY`, AI tetap berjalan menggunakan Knowledge Engine lokal.)*
   * Klik **Deploy**.
4. **Alternatif via Vercel CLI (jika ingin deploy langsung dari terminal):**
   ```powershell
   cd "u:\Project\RADAR IOT"
   Remove-Item -Recurse -Force .vercel -ErrorAction SilentlyContinue
   vercel login
   vercel --prod
   vercel env add QWEN_API_KEY production
   vercel --prod
   ```
