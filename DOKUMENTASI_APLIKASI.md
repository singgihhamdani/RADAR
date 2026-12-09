# 🌍 DOKUMENTASI APLIKASI RADAR BENCANA
## Arsitektur Sistem, Spesifikasi Fungsional Web GIS Kabupaten Banjarnegara & Integrasi AI

*(Diselaraskan dengan [PRD_Radar_Bencana.md](file:///u:/Project/RADAR%20IOT/PRD_Radar_Bencana.md) v2.0.0 dan [implementation_plan.md](file:///u:/Project/RADAR%20IOT/implementation_plan.md) Fase 1–4)*

---

## 📋 1. Ringkasan Eksekutif & Tujuan Sistem

**RADAR Bencana** (*Rekapitulasi Analisis Dampak Area & Risiko Bencana*) adalah platform **Web GIS Interaktif** yang dirancang untuk **Pemetaan Bencana (*Disaster Mapping*)**, **Mitigasi Preventif (*Mitigation*)**, serta **Dukungan Pemulihan (*Recovery*)** di wilayah **Kabupaten Banjarnegara, Provinsi Jawa Tengah**.

Aplikasi ini mengintegrasikan data raster bahaya 30 meter berbasis **Google Earth Engine (GEE)**, pemodelan dasimetrik **QGIS**, **465.806 poligon tapak bangunan** Google Open Buildings AI, **14 zona Pola Ruang RTRW**, prakiraan curah hujan *live* **Open-Meteo**, pencari **3 shelter terdekat** berbasis `@turf/turf`, serta kecerdasan buatan **Qwen 2.5 (`qwen-plus`)** dengan *strict domain guardrails* Kabupaten Banjarnegara.

---

## 🏗️ 2. Arsitektur Teknologi & Tech Stack

```
+-------------------------------------------------------------------+
|                        FRONTEND CLIENT                            |
|  - React 19 SPA (TypeScript) + Vite 6                             |
|  - TailwindCSS v4 (Light Mode Emerald, Teal & Amber)              |
|  - Leaflet.js + Basemap Bebas API Key (Esri Light/Topo, OSM, Sat) |
|  - Turf.js (@turf/turf) Spatial Point-in-Polygon & Distance       |
|  - Recharts (Donut Distribusi Risiko) & Lucide React              |
+-------------------------------------------------------------------+
                 |                                 |
      Open-Meteo Weather API                 HTTP REST API
   (Prakiraan Hujan 24-48 Jam)                     |
                                                   v
+-------------------------------------------------------------------+
|                EXPRESS BACKEND / VERCEL SERVERLESS                |
|  - server.ts & api/ (chat-ai.ts, generate-ai-report.ts)           |
|  - Persistence Storage (/public/uploads/layers_index.json)        |
|  - GeoJSON, GeoTIFF & CSV Attribute Mapping                       |
+-------------------------------------------------------------------+
                                 |
                          HTTPS API CALLS
                                 |
                                 v
+-------------------------------------------------------------------+
|                        AI ENGINE (EXTERNAL)                       |
|  - Alibaba Cloud DashScope (`qwen-plus`)                          |
|  - Dynamic Context Injection (Wilayah, Cuaca, Shelter, Tapak)     |
|  - Fallback Knowledge Engine Lokal Terstruktur                    |
+-------------------------------------------------------------------+
```

---

## 🛠️ 3. Modul & Fitur Utama Aplikasi

### 🗺️ A. Modul Web GIS & Visualisasi Spasial Interaktif
1. **5 Layer Bahaya Bencana Banjarnegara:**
   * ⛰️ **Tanah Longsor (`landslide`)** — Kerentanan gerakan tanah lereng utara/selatan.
   * 🌊 **Banjir (`flood`)** — Genangan koridor DAS Kali Serayu & Merawu.
   * 🌧️ **Banjir Bandang (`flashflood`)** — Alur sungai sempit & lereng curam.
   * 📳 **Gempa Bumi (`earthquake`)** — Proximity sesar lokal & historis guncangan.
   * ⚡ **Likuifaksi (`liquefaction`)** — Kerentanan tanah jenuh air pada endapan aluvial.
   * Mendukung mode **Tingkat Bahaya (Kelas)**, **Indeks Bahaya (`0.0–1.0`)**, slider opacity, dan overlay **Zona Poligon QGIS**.
2. **Layer Pola Ruang RTRW Publik (`/data/polaRuangGeo.json`):**
   * 14 zona RTRW resmi Kabupaten Banjarnegara (~116 ribu Ha) dapat diaktifkan langsung di peta publik untuk showcase irisan zona lindung/sempadan terhadap permukiman.
3. **Layer Batas Administrasi & Tapak Bangunan (`Mode Desa`):**
   * 18 poligon kecamatan (`ADMIN_BOUNDARIES`), **276 desa/kelurahan** (`DESA_BOUNDARIES`), dan **465.806 tapak bangunan** dipecah per desa (`public/data/buildings_by_village/`) agar tetap ringan saat startup.
4. **Layer Titik Kejadian (`2022–2026`) & Fasilitas Kritis/Shelter:**
   * **253 titik kejadian bencana** dengan timelapse `2022–2026`, filter 5 ancaman, filter kecamatan, dan filter status pemulihan.
   * **24 titik fasilitas kritis & umum** tersebar di seluruh 18 kecamatan terpetakan (`filterFacilitiesByDistrict` berbasis `subdistrictName` dengan normalisasi varian ejaan).

---

### 🛡️ B. Modul `Audit Tapak` (*Audit Risiko & Mitigasi Tapak*)
Menggantikan modul lama `Radar Invest`, modul ini mengevaluasi titik tapak (manual, *point picker* peta, atau 5 preset Banjarnegara) untuk 5 kategori objek:
* `Pemukiman Warga / Perumahan Desa`
* `Sekolah, Puskesmas & Fasilitas Publik`
* `Titik Pengungsian / Shelter & Posko`
* `Sentra UMKM, Desa Wisata & Ekonomi Kreatif`
* `Infrastruktur Vital (Jembatan, Jalan & Utilitas)`

Output meliputi **Safety Score (`15–95`)**, status 3 zona (`Merah / Kuning / Hijau`), rincian luas **Zona Aman / Layak Fungsi** vs **Zona Sempadan / Wajib Konservasi**, konteks bangunan desa, irisan zona Pola Ruang RTRW aktual, rekomendasi **Mitigasi Struktural**, **Mitigasi Non-Struktural**, **Pemulihan & Kontinuitas (EKRAF)**, serta **3 Shelter & Posko Terdekat**.

---

### 🌧️ C. Pilar Monitoring Preventif & Pemulihan (*Recovery*)
1. **Monitor Cuaca & Siaga Preventif (`src/utils/weatherMonitoring.ts`):** Mengambil prakiraan hujan 24 jam dari Open-Meteo dan menyilangkannya dengan kerentanan wilayah (`Normal`, `Waspada`, `Siaga Preventif`).
2. **Desa Prioritas Mitigasi:** Menampilkan 5 desa teratas berdasarkan jumlah bangunan pada zona risiko tinggi (`VILLAGE_BUILDING_STATS`).
3. **Status Pemulihan & Rehabilitasi Wilayah:** Menampilkan progres kejadian tertangani vs butuh aksi, total rumah rusak, dan pengungsi di dashboard serta filter status/kecamatan pada modal rekap kejadian.

---

### 🤖 D. Modul Tanya AI Bencana & Analisis AI BPBD
1. **`POST /api/generate-ai-report`:** Menghasilkan JSON Laporan Eksekutif, Faktor Kerentanan Utama, dan Rencana Aksi BPBD.
2. **`POST /api/chat-ai`:** Asisten obrolan Qwen 2.5 dengan injeksi konteks wilayah aktif, statistik zonal, status cuaca, 3 shelter terdekat, hasil `Audit Tapak`, dan basis data 465.806 tapak bangunan.

---

### 🔐 E. Portal Super Admin (`/admin-dashboard`)
Terproteksi `/login` untuk mengunggah GeoJSON, GeoTIFF, atau CSV (hingga `20 MB`), melakukan *field mapping*, entri manual default Banjarnegara (`3304`), serta mengelola layer pada `/api/uploaded-layers`.

---

## 📡 4. Ringkasan Endpoint Backend (`server.ts`)

| Endpoint | Method | Fungsi |
| :--- | :--- | :--- |
| `/api/generate-ai-report` | `POST` | Generasi laporan JSON Analisis AI BPBD |
| `/api/chat-ai` | `POST` | Percakapan Tanya AI Bencana dengan injeksi konteks penuh |
| `/api/upload-layer` | `POST` | Unggah GeoJSON / GeoTIFF / CSV & perbarui `layers_index.json` |
| `/api/update-layer-attributes` | `POST` | Pembaruan atribut spasial layer terunggah |
| `/api/uploaded-layers` | `GET` | Daftar layer custom terunggah |
| `/api/delete-layer` | `POST` | Hapus layer tertentu |
| `/api/delete-all-layers` | `POST` | Reset seluruh layer terunggah |
