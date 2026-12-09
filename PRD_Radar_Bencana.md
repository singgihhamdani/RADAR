# Product Requirement Document (PRD)
## RADAR Bencana — Web GIS Kebencanaan, Mitigasi Preventif & Pemulihan (Kabupaten Banjarnegara)

**Versi Dokumen:** 2.0.0 *(Pembaruan dari v1.0.0 berdasarkan `implementation_plan.md` Fase 1–4)*  
**Tanggal:** 9 Desember 2026  
**Status:** Active — Aligned with Implementation Plan (Fase 1–4)  
**Wilayah Fokus:** Kabupaten Banjarnegara, Provinsi Jawa Tengah  
**Platform:** Web Application (React 19 + TypeScript + Vite 6 + TailwindCSS v4 + Express.js + Leaflet + Turf.js + Qwen 2.5 AI + Open-Meteo)

> [!IMPORTANT]
> **Keputusan Scope Produk (v2.0.0):**
> * **Tema Utama:** *Disaster Mapping, Preventive Mitigation & Recovery* (**EKRAF Peduli**).
> * **Cakupan Rilis Saat Ini (Fase 1–4):** **Murni Web GIS** — seluruh modul difokuskan pada keandalan visualisasi spasial, audit risiko tapak, pemantauan cuaca preventif, pencarian shelter terdekat, serta dukungan pemulihan (*recovery*). Integrasi telemetry sensor IoT fisik diposisikan pada *Future Roadmap (Fase 5)* agar stabilitas demo dan operasional Web GIS terjaga 100%.
> * **Reposisi Modul Inti:** Modul `Radar Invest` direposisi dan diganti namanya menjadi **`Audit Tapak`** *(subjudul panel: **Audit Risiko & Mitigasi Tapak**)* untuk menghilangkan framing komersial/properti dan berfokus pada keselamatan permukiman, fasilitas publik, shelter, sentra UMKM/ekraf, serta infrastruktur vital.

---

## 1. Latar Belakang, Evolusi Scope & Visi Produk

### 1.1 Latar Belakang
Kabupaten Banjarnegara memiliki kondisi topografis pegunungan (dataran tinggi Dieng dan perbukitan Serayu Utara–Selatan) serta sistem Daerah Aliran Sungai (DAS) Kali Serayu dan Kali Merawu yang rentan terhadap bencana hidrometeorologi dan geologi. Ancaman utama yang teridentifikasi di wilayah ini meliputi **Tanah Longsor (`landslide`)**, **Banjir (`flood`)**, **Banjir Bandang (`flashflood`)**, **Gempa Bumi (`earthquake`)**, dan **Likuifaksi (`liquefaction`)**.

Di lapangan, pengambilan keputusan kebencanaan membutuhkan integrasi cepat antara peta kerentanan resolusi tinggi, data paparan tapak bangunan dan penduduk hingga level desa, status zonasi Pola Ruang RTRW, informasi curah hujan harian untuk kewaspadaan dini, serta akses cepat ke lokasi shelter/fasilitas kritis terdekat dan status penanganan kejadian pascabencana.

### 1.2 Ringkasan Perubahan dari PRD v1.0.0 ke v2.0.0
Berdasarkan pembaruan [implementation_plan.md](file:///u:/Project/RADAR%20IOT/implementation_plan.md), dokumen PRD ini memperbarui baseline v1.0.0 pada aspek-aspek berikut:

| Aspek | Baseline PRD v1.0.0 | Pembaruan PRD v2.0.0 (Fase 1–3) |
| :--- | :--- | :--- |
| **Cakupan Wilayah & Ancaman** | Provinsi Jawa Barat (27 Kab/Kota); mencakup Karhutla & Banjir Rob | **Kabupaten Banjarnegara** (18 poligon batas kecamatan terpetakan dari 20 kecamatan administratif, **276 desa/kelurahan**, **24 titik fasilitas/shelter** tersebar di 18 kecamatan); 5 ancaman aktual (`landslide`, `flood`, `flashflood`, `earthquake`, `liquefaction`) |
| **Basemap Peta** | CartoDB Positron (`basemaps.cartocdn.com`) | Tile provider **100% bebas API key** (**Esri Light Gray Canvas** sebagai default, **Esri World Topo**, **OpenStreetMap**, **Google Satellite/Hybrid**, **Esri Imagery**) + fallback otomatis ke OSM saat `tileerror` |
| **Akses Layer Pola Ruang** | Terkunci di balik login Admin | **Terbuka untuk showcase publik** di peta utama (14 zonasi RTRW Kabupaten Banjarnegara), sementara portal `/admin-dashboard` tetap terproteksi login |
| **Kalkulator Lokasi** | `RadarInvest` (Investor, Developer, KKPR komersial) | **`Audit Tapak`** (*Audit Risiko & Mitigasi Tapak*) berbasis `@turf/turf`, data dasimetrik desa, Google Open Buildings AI (465.806 poligon), dan irisan Pola Ruang RTRW aktual |
| **Pilar Preventif & Recovery** | Belum tersedia | **Monitor Cuaca & Siaga Preventif** (*Open-Meteo Live + Fallback*), **3 Shelter & Fasilitas Kritis Terdekat**, **Desa Prioritas Mitigasi**, **Kartu Status Pemulihan & Rehabilitasi Wilayah**, rekomendasi *Recovery EKRAF*, serta **Filter Kecamatan & Status Pemulihan** kejadian (`2022–2026`) |
| **Engine & Tema AI** | Gemini AI (`@google/genai`), tema Dark Mode | **Qwen 2.5 (`qwen-plus` via DashScope)** dengan injeksi konteks cuaca, shelter terdekat, & hasil Audit Tapak + Knowledge Engine fallback lokal; tema **Light Mode** modern |

### 1.3 Visi Produk
**RADAR Bencana** (*Rekapitulasi Analisis Dampak Area & Risiko Bencana*) hadir sebagai platform *Web GIS Interaktif* untuk pemetaan bahaya 30 meter berbasis Google Earth Engine (GEE) & pemodelan dasimetrik QGIS, audit risiko & mitigasi tapak berbasis bukti spasial, pemantauan siaga preventif berbasis cuaca, rujukan evakuasi/pemulihan, serta asisten AI kebencanaan khusus Kabupaten Banjarnegara.

---

## 2. Target Pengguna (User Personas)

| Role Pengguna | Kebutuhan Utama | Fitur Utama yang Digunakan |
| :--- | :--- | :--- |
| **Masyarakat Umum, Warga & Pelaku UMKM/Ekraf** | Memantau zona rawan bencana di desanya, mengetahui peringatan dini curah hujan, mencari shelter pengungsian terdekat, dan memeriksa risiko lokasi rumah atau sentra usaha. | Peta Web GIS Multi-Layer, Monitor Cuaca & Siaga Preventif, 3 Shelter Terdekat, **Audit Tapak**, Modal Titik Bencana, Tanya AI Bencana. |
| **Analis BPBD, Pemerintah Desa & Dinas Teknis (PUPR/Bappeda)** | Menganalisis statistik risiko per kecamatan/desa (dasimetrik 30×30m), memetakan desa prioritas mitigasi, memeriksa irisan Pola Ruang RTRW, memantau status penanganan/pemulihan kejadian, dan mengunduh laporan. | Multi-Layer Hazard Switcher, Zonal Statistics Dashboard, Desa Prioritas Mitigasi, Layer Pola Ruang RTRW Publik, Analisis AI BPBD, Ekspor CSV. |
| **Perencana Tapak, Pengelola Fasilitas Publik & Relawan** | Mengevaluasi kelayakan dan paket mitigasi struktural/non-struktural untuk sekolah, puskesmas, shelter/huntara, jembatan, atau sentra ekraf sebelum/sesudah bencana. | **`Audit Tapak`** (`LeftSidebar` & `RightDashboard`), Interactive Map Point Picker, Preset Skenario Banjarnegara, Rekomendasi Mitigasi & 3 Shelter Rujukan. |
| **Super Admin / Pengelola Data GIS** | Memperbarui dataset geospasial (GeoJSON, GeoTIFF `.tif/.tiff`, CSV), memetakan atribut spasial, serta mengelola layer sistem secara terpusat. | Login (`/login`), Portal Admin Dashboard (`/admin-dashboard`), File Upload Hub, Attribute Mapping Engine, Form Manual Entry (default Banjarnegara `3304`). |

---

## 3. Arsitektur Sistem & Tech Stack

```
[ Frontend Client: React 19 + TypeScript + Vite 6 + TailwindCSS v4 + Leaflet + Recharts + Turf.js ]
                    │                                   │
                    ▼ (HTTPS Client Fetch)              ▼ (HTTP REST API)
[ Open-Meteo Forecast API ]             [ Backend Gateway: Express.js (server.ts) / Vercel API ]
(Prakiraan Hujan 24-48 Jam)                             │
                                                        ├──► [ Alibaba Cloud DashScope: Qwen 2.5 (qwen-plus) ]
                                                        │    (Chat Guardrails Banjarnegara & JSON AI Report)
                                                        │
                                                        └──► [ Layer Storage: public/uploads/layers_index.json ]
                                                             (GeoJSON / GeoTIFF / CSV Admin Upload Hub)

[ Subsystem Referensi/Riset: Python GEE Service (src/backend_python/gee_service.py) ]
(Pemrosesan Citra Satelit Google Earth Engine & ReduceRegion 30m — ditransparansikan via CodeViewerModal)
```

* **Frontend Core:** React `19.0.1`, TypeScript `~5.8.2`, Vite `6.2.3`, TailwindCSS v4 (`@tailwindcss/vite`), Motion (`motion`), Lucide React (`lucide-react`).
* **GIS & Spatial Engine:**
  * `leaflet` (`1.9.4`) dengan tile basemap bebas API key (**Esri Light Gray Canvas** default, **Esri World Topo**, **OpenStreetMap**, **Google Hybrid/Satellite**, **Esri World Imagery**) dan fallback otomatis ke OSM pada event `tileerror`.
  * `@turf/turf` (`7.3.5`) untuk kalkulasi spasial sisi klien (`booleanPointInPolygon`, `distance`, `centroid`, `point`) di [spatialHelpers.ts](file:///u:/Project/RADAR%20IOT/src/utils/spatialHelpers.ts) dan [radarInvestCalculator.ts](file:///u:/Project/RADAR%20IOT/src/utils/radarInvestCalculator.ts).
  * Raster Overlay 30m PNG (`/hazard_rasters/*.png` + `metadata.json`), Vector GeoJSON (`floodImpactGeo.json`, `landslideImpactGeo.json`, `polaRuangGeo.json`), dan *lazy-loaded village building footprints* (`public/data/buildings_by_village/`).
* **Data Visualization:** `recharts` (`3.10.0`) untuk Donut/Sunburst distribusi luas risiko kawasan.
* **Weather Monitoring Service:** [weatherMonitoring.ts](file:///u:/Project/RADAR%20IOT/src/utils/weatherMonitoring.ts) menggunakan **Open-Meteo API** (`api.open-meteo.com/v1/forecast`, bebas API key, cache memori TTL 10 menit, timeout 5 detik, dengan fallback offline aman).
* **Backend & Serverless API:** Express.js (`server.ts`, limit payload `20mb`, runner `tsx`) serta Vercel Serverless Functions ([api/chat-ai.ts](file:///u:/Project/RADAR%20IOT/api/chat-ai.ts), [api/generate-ai-report.ts](file:///u:/Project/RADAR%20IOT/api/generate-ai-report.ts)).
* **AI Engine:** Alibaba Cloud DashScope (`qwen-plus` via `QWEN_API_KEY`) dengan strict domain guardrails Kabupaten Banjarnegara dan fallback *Knowledge Engine* lokal.

---

## 4. Spesifikasi Fitur Utama (Core Functional Requirements)

### 4.1 Peta Interaktif Multi-Layer Web GIS & Sinkronisasi Showcase (Fase 1)
* **Titik Awal & Navigasi Peta Banjarnegara:**
  * Peta terbuka langsung di Kabupaten Banjarnegara (`-7.375, 109.68` pada [MapContainer.tsx](file:///u:/Project/RADAR%20IOT/src/components/MapContainer.tsx), default koordinat `-7.397, 109.697`, zoom `11`) tanpa sisa layer dummy luar daerah pada [layers_index.json](file:///u:/Project/RADAR%20IOT/public/uploads/layers_index.json).
  * Kontrol atas peta terpadu: pemilih basemap (`Light Canvas`, `Topografi`, `OSM`, `Satellite`, `Satellite Pure`, `Esri Imagery`), mode pengelompokan batas (`Kecamatan (18)`, `Batas Desa (276)`, `Gabungan`), tombol `Reset`, kunci geser peta (`Bebas` / `Terkunci`), dan mode `Fullscreen`.
* **Basemap Bebas API Key:**
  * Menghilangkan seluruh URL `basemaps.cartocdn.com` sehingga peta produksi bebas dari watermark **`API KEY REQUIRED`**.
  * Listener `tileerror` otomatis beralih ke OpenStreetMap (`tile.openstreetmap.org`) apabila provider utama gagal dimuat.
* **5 Layer Bahaya Aktual Banjarnegara (`src/data/hazardLayers.ts` & `/hazard_rasters/`):**
  1. **Tanah Longsor (`landslide`)** — Indeks Kerentanan Longsor (default aktif).
  2. **Banjir (`flood`)** — Indeks Risiko Banjir DAS Serayu & anak sungai.
  3. **Banjir Bandang (`flashflood`)** — Indeks Risiko Banjir Bandang alur sungai sempit & lereng curam.
  4. **Gempa Bumi (`earthquake`)** — Indeks Risiko Gempa Bumi & sesar aktif.
  5. **Likuifaksi (`liquefaction`)** — Indeks Risiko Likuifaksi kawasan aluvial DAS Serayu.
  * Mendukung dua mode visualisasi: **Tingkat Bahaya (Kelas: Rendah / Sedang / Tinggi)** dan **Indeks Bahaya (Kontinu `0.0 – 1.0`)**, pengaturan transparansi (`10% – 100%`), serta toggle overlay poligon dampak QGIS (`Zona Poligon QGIS`) untuk `flood` dan `landslide`.
* **Layer Batas Administrasi & Tapak Bangunan:**
  * **Batas Wilayah:** Badge UI `18 Kecamatan` (sesuai 18 poligon batas kecamatan terpetakan di `ADMIN_BOUNDARIES` dan **276 poligon batas desa/kelurahan** di `DESA_BOUNDARIES`).
  * **Tapak Bangunan (Mode Desa):** Memvisualisasikan dataset **Google Open Buildings AI (465.806 poligon bangunan)** secara ringan per desa (238 file GeoJSON di `/data/buildings_by_village/` melalui `villageBuildingsIndex.json`), dengan pewarnaan zona risiko per atap bangunan.
* **Layer Pola Ruang RTRW Publik:**
  * Toggle visualisasi **Pola Ruang (RTRW)** di [LeftSidebar.tsx](file:///u:/Project/RADAR%20IOT/src/components/LeftSidebar.tsx) dan [App.tsx](file:///u:/Project/RADAR%20IOT/src/App.tsx) terbuka langsung untuk publik tanpa login admin (`RTRW Publik`), memuat 14 zona resmi Kabupaten Banjarnegara (~116 ribu Ha) dari `/data/polaRuangGeo.json` untuk menunjukkan irisan kawasan lindung/sempadan terhadap permukiman.
* **Filter Titik Kejadian Bencana & Timelapse (`2022–2026`):**
  * Menampilkan **253 titik kejadian bencana** dengan 5 filter ancaman aktual (`Longsor`, `Banjir`, `Banjir Bandang`, `Gempa Bumi`, `Likuifaksi`) dan counter `/5 Dipilih` di [LeftSidebar.tsx](file:///u:/Project/RADAR%20IOT/src/components/LeftSidebar.tsx) serta [AllDisasterIncidentsModal.tsx](file:///u:/Project/RADAR%20IOT/src/components/AllDisasterIncidentsModal.tsx).
  * Slider Timelapse disinkronkan pada rentang **`2022–2026`** (sesuai dataset historis `2022`, `2023`, `2024`, `2026`) dengan tombol Play/Pause, toggle `Titik (Tahun)`, dan `Semua (253)`.
* **Filter Fasilitas Kritis & Umum per Kecamatan:**
  * Menggunakan helper bersama `filterFacilitiesByDistrict` pada [spatialHelpers.ts](file:///u:/Project/RADAR%20IOT/src/utils/spatialHelpers.ts) di `RightDashboard.tsx`, `MapContainer.tsx`, dan `MobileBottomSheet.tsx` agar pencocokan wilayah memprioritaskan `subdistrictName` (dengan fallback `districtName` hanya di level kabupaten), memastikan daftar & pin fasilitas tampil akurat saat kecamatan dipilih.
  * Mendukung 2 kategori utama: **Fasilitas Kritis** (`Rumah Sakit`, `Posko BPBD`, `Pemadam`, `Polisi`) dan **Fasilitas Umum** (`Sekolah / Pengungsian`, `Tempat Ibadah`, `Pasar / Logistik`, `Gedung Olahraga`).
* **Geometri Saya (`MyGeometryModal.tsx`):**
  * Memungkinkan pengguna mengunggah atau menempel teks GeoJSON (`Polygon`/`MultiPolygon`) untuk *clipping* area minat kustom di sesi peta aktif.

---

### 4.2 `Audit Tapak` — Audit Risiko & Mitigasi Tapak (Fase 2)
Modul ini menggantikan `Radar Invest` di seluruh UI (`LeftSidebar.tsx`, `RightDashboard.tsx`, `MobileNavBar.tsx`, `MobileBottomSheet.tsx`, dan popup pin `MapContainer.tsx`), sambil menjaga kompatibilitas simbol kode internal (`RadarInvestInput`, `RadarInvestResult`, dan alias `calculateAuditTapak = calculateRadarInvest`).

* **Input Parametrik & Pemilihan Titik Interaktif:**
  * Nama Objek / Lokasi Audit (opsional; otomatis menghasilkan judul per kategori & desa apabila dibiarkan kosong).
  * Koordinat Geografis (`Latitude Y` & `Longitude X`) melalui input manual atau tombol **Pilih Lokasi di Peta** (*crosshair point picker*).
  * Luas Area Tapak (Ha, default `5 Ha`, step `0.5 Ha`).
  * **5 Kategori Objek Audit:**
    1. `Pemukiman Warga / Perumahan Desa`
    2. `Sekolah, Puskesmas & Fasilitas Publik`
    3. `Titik Pengungsian / Shelter & Posko`
    4. `Sentra UMKM, Desa Wisata & Ekonomi Kreatif`
    5. `Infrastruktur Vital (Jembatan, Jalan & Utilitas)`
  * **5 Skenario Contoh Preventif Banjarnegara:**
    1. *Audit Pemukiman & Sekolah — Wanayasa (Longsor)*
    2. *Proteksi Sentra Wisata — Dieng, Batur (Lindung)*
    3. *Audit Bantaran DAS Serayu — Sigaluh (Banjir)*
    4. *Verifikasi Tapak Shelter — Banjarnegara Kota*
    5. *Ketahanan Sentra UMKM & Pangan — Bawang*
* **Engine Spasial Data Riil (`src/utils/radarInvestCalculator.ts`):**
  * **Pencocokan Desa & Kecamatan Presisi:** `booleanPointInPolygon` (`@turf/turf`) terhadap 276 poligon `DESA_BOUNDARIES` dan 18 poligon `ADMIN_BOUNDARIES`.
  * **Integrasi Data Dasimetrik & Tapak Bangunan:** Mengambil data riil desa `getDesaImpact('landslide', ...)` (244 desa terdampak terdata) dan `getDesaImpact('flood', ...)` (183 desa terdampak terdata) serta statistik bangunan `VILLAGE_BUILDING_STATS` (`totalBuildings`, `highRiskBuildings`, `totalPopulasi`) untuk menghitung proporsi luas risiko dan konteks bangunan terpapar di desa titik audit.
  * **Irisan Pola Ruang RTRW Aktual:** Fungsi asinkron `loadPolaRuangFeatures()` memuat `/data/polaRuangGeo.json` untuk mencocokkan koordinat tapak dengan poligon zonasi RTRW resmi (`polaRuangZoneName`, `polaRuangCode`, `isProtectedZone` untuk `Kawasan Lindung` / `Badan Air`).
* **Output Evaluasi Audit Tapak:**
  * **Skor Keamanan Tapak (`safetyScore`: `15–95 / 100`) & Status 3 Zona:**
    1. 🔴 **`TIDAK DIREKOMENDASIKAN (ZONA MERAH)`** (`safetyScore <= 45`) — Lokasi berada di zona risiko tinggi dan/atau kawasan lindung; disarankan relokasi atau rekayasa mitigasi ketat sebelum difungsikan.
    2. 🟡 **`BISA DIBANGUN DENGAN SYARAT KETAT (ZONA KUNING)`** (`safetyScore 46–70`) — Zona waspada/penyangga; pemanfaatan wajib disertai mitigasi struktural dan SOP kesiapsiagaan.
    3. 🟢 **`DIREKOMENDASIKAN (ZONA HIJAU)`** (`safetyScore > 70`) — Zona aman untuk permukiman, fasilitas publik, sentra usaha, atau lokasi shelter/evakuasi.
  * **Statistik Luas Tapak (Ha Breakdown):** Pembagian `Zona Aman / Layak Fungsi` (`buildableAreaHa`) vs `Zona Sempadan / Wajib Konservasi` (`protectedAreaHa`), serta rincian luas Risiko Tinggi, Sedang, dan Rendah (Ha).
  * **Status Potensi 5 Ancaman Bencana:** Evaluasi spesifik Tanah Longsor, Banjir, Banjir Bandang, serta Gempa Bumi & Likuifaksi.
  * **Paket Mitigasi Preventif & Pemulihan Terpisah:**
    * **Mitigasi Struktural (Fisik & Sipil):** DPT bertingkat/bronjong, sub-drain lereng, bio-engineering vetiver, peninggian elevasi lantai (+1.0m s.d. +1.5m di atas MAB), kolam retensi, standar struktur gempa SNI 1726, serta akses ambulans/pengamanan stok UMKM.
    * **Mitigasi Non-Struktural (Tata Kelola & EWS):** Pemantauan retakan tanah, aktivasi SOP evakuasi mandiri bila hujan `>50–80 mm/hari` atau hujan deras `>2 jam`, jarak sempadan sungai `15–30 meter`, pembentukan Tim Siaga Bencana Desa, rambu jalur evakuasi, serta pertahanan RTH/penyangga.
    * **Pemulihan & Kontinuitas (`recoveryRecommendations` — Recovery EKRAF):** Arahan *Business Continuity Plan* (BCP) sentra UMKM/ekraf, verifikasi sanitasi & logistik huntara/shelter, asesmen kerusakan cepat (JITUPASNA), serta rujukan koordinasi pemulihan lewat shelter terdekat.
  * **3 Shelter & Posko Terdekat:** Rujukan otomatis 3 fasilitas kritis/shelter terdekat dari koordinat tapak beserta jarak (`km`) dan nomor kontak darurat.

---

### 4.3 Dashboard Analitis, Monitoring Cuaca Preventif & Pilar Pemulihan (Fase 3)
* **Ringkasan Zonal Statistics & Paparan Dasimetrik (`RightDashboard.tsx`):**
  * Grafik Donut proporsi kelas bahaya (Tinggi, Sedang, Rendah) + badge sumber data (`Data Riil (Dasimetrik QGIS)` untuk `flood` & `landslide`, serta `Estimasi Proporsional` untuk `flashflood`, `earthquake`, `liquefaction`).
  * Rincian **Potensi Penduduk Terpapar** per kelas bahaya (30×30m dasimetrik) dan **Paparan Fisik Tapak Bangunan** (total kabupaten **465.806 unit**, dengan **344.747 unit** / `74,0%` di zona tinggi, **59.746 unit** / `12,8%` di zona sedang, dan **61.313 unit** / `13,2%` di zona rendah, terfilter per kecamatan/desa).
  * Unduh laporan statistik zona dalam format **CSV** (`GEE_Zonal_Stats_<Wilayah>.csv`).
* **Widget Monitor Cuaca & Peringatan Dini Preventif (`src/utils/weatherMonitoring.ts`):**
  * Mengambil data suhu terkini (`°C`), curah hujan saat ini, akumulasi prakiraan hujan 24 jam (`mm`), dan puncak curah hujan per jam (`mm/jam`) dari API publik **Open-Meteo** untuk centroid wilayah aktif (`activeRegionCenter`), dilengkapi cache 10 menit dan fallback mode offline yang tetap rapi.
  * Menyilangkan prakiraan hujan dengan `dominantRiskClass` wilayah dan jenis ancaman aktif (`activeHazard`) menjadi 3 level kesiapsiagaan:
    * **`Normal`**: Curah hujan rendah / relatif kondusif.
    * **`Waspada`**: `rain24hMm >= 20 mm` atau `maxHourlyRainMm >= 7 mm/j` atau `rain24hMm >= 10 mm` pada zona kerentanan `Tinggi`.
    * **`Siaga Preventif`**: `(rain24hMm >= 50 mm atau maxHourlyRainMm >= 15 mm/j)` pada zona kerentanan `Tinggi` atau ancaman hidrometeorologi basah (`landslide`, `flood`, `flashflood`).
* **Pencari 3 Shelter & Fasilitas Kritis Terdekat (*Evacuation & Recovery*):**
  * Fungsi `findNearestFacilities` (`@turf/turf` `distance`) menghitung jarak lurus geodesik (`km`) dari centroid desa/kecamatan aktif maupun titik `Audit Tapak` ke seluruh fasilitas di `MOCK_FACILITIES`.
  * Menampilkan top 3 fasilitas/posko terdekat lengkap dengan jenis (`Rumah Sakit`, `Posko BPBD`, `Gedung Olahraga`, `Sekolah / Pengungsian`, dll.), jarak (`km`), dan kontak darurat.
* **Desa Prioritas Mitigasi & Kesiapsiagaan (`getTopPriorityVillages`):**
  * Kartu khusus di tab *Ringkasan* `RightDashboard.tsx` yang mengurutkan top 5 desa pada kecamatan aktif (atau seluruh kabupaten) berdasarkan jumlah bangunan di zona risiko tinggi (`highRiskBuildings`) dari `VILLAGE_BUILDING_STATS`.
* **Dukungan Pemulihan (*Recovery*) di Dashboard & Rekapitulasi Kejadian (`RightDashboard.tsx`, `MobileBottomSheet.tsx` & `AllDisasterIncidentsModal.tsx`):**
  * Kartu **"Status Pemulihan & Rehabilitasi"** pada tab *Ringkasan* desktop & mobile menampilkan persentase progres tertangani, kejadian butuh aksi, jumlah rumah rusak (`damagedHouses`), pengungsi, serta tombol pintas ke modal kejadian yang sudah terfilter per wilayah/status.
  * Agregat total kejadian (`253 Event`), jiwa terdampak, pengungsi, dan rumah rusak pada rentang `2022–2026`.
  * Filter pencarian teks, jenis bencana (5 hazard), **filter Kecamatan**, tahun (`2022–2026`), dan **Filter Status Penanganan & Pemulihan** (`Aktif / Penanganan`, `Tanggap Darurat`, `Waspada`, `Telah Tertangani`) serta aksi *Fokus Lokasi di Peta*.

---

### 4.4 Asisten AI Kebencanaan (`Tanya AI Bencana`) & Analisis AI BPBD
* **Laporan Analisis AI BPBD (`POST /api/generate-ai-report`):**
  * Mengirimkan wilayah aktif, jenis ancaman, dan statistik zonal ke Qwen 2.5 (`qwen-plus`) untuk menghasilkan output JSON terstruktur: *Ringkasan Eksekutif Spasial*, *Faktor Kerentanan Utama*, *Rencana Aksi Tanggap Darurat BPBD*, serta protokol kontak darurat Mako BPBD Banjarnegara `(0286) 592881 / WA 0812-2630-111`.
  * Dilengkapi fallback *Knowledge Engine* lokal tanpa teks placeholder `[DEMO MODE]`.
* **Chatbot Interaktif (`POST /api/chat-ai` & `MaximizedChatModal.tsx`):**
  * Ditenagai **Qwen 2.5 (`qwen-plus`)** dengan **Strict Domain Guardrails** eksklusif Kabupaten Banjarnegara (menjawab seputar kebencanaan, tata ruang RTRW/hutan lindung, analisis spasial GEE, serta jumlah tapak bangunan 465.806 unit per desa; menolak pertanyaan *off-topic* secara sopan).
  * **Dynamic Context Injection (Fase 3):** Setiap percakapan menyertakan payload `activeContext` berisi `districtName`, `hazardType`, `stats`, **`weatherAlert`**, **`nearestFacilities` (3 shelter terdekat)**, dan **`auditTapak`** (jika sedang aktif).
  * Tersedia tombol *Pertanyaan Cepat* pada modal layar penuh (`MaximizedChatModal.tsx`) terkait cuaca & mitigasi wilayah aktif, shelter terdekat & faskes rentan, serta desa prioritas & kontak BPBD.

---

### 4.5 Portal Super Admin Hub (`/admin-dashboard`) & Autentikasi (`/login`)
Portal terproteksi bagi pengelola data GIS untuk memperbarui dan mengelola layer sistem.
* **Otentikasi Akses:** Halaman `/login` (`LoginPage.tsx`, status sesi disimpan pada `localStorage` key `radar_admin_auth`, akun demo default `admin / password`).
* **Pengelolaan 6 Kategori Dataset Spasial:**
  1. `SHP Administrasi` (`admin_boundary`)
  2. `Pola Ruang (RTRW)` (`pola_ruang`)
  3. `Kelas Bahaya` (`kelas_bahaya`)
  4. `Indeks Bahaya` (`indeks_bahaya`)
  5. `Titik Bencana` (`incidents`)
  6. `Fasilitas (Kritis & Umum)` (`facilities`)
* **Fitur Portal Admin (`AdminDashboardPage.tsx` & `server.ts`):**
  * **File Upload Hub (`POST /api/upload-layer`):** Mendukung GeoJSON, GeoTIFF (`.tif`/`.tiff`), dan CSV hingga `20MB`; tersimpan di `public/uploads/` dan terindeks pada `layers_index.json`.
  * **Field Mapping & Spatial Attributes Editor (`POST /api/update-layer-attributes`):** Pemetaan kolom dan pengeditan atribut paparan populasi secara dinamis.
  * **Form Manual Entry (Default Banjarnegara):** Nilai awal form disesuaikan ke Kabupaten Banjarnegara (`3304`, `Kecamatan Banjarnegara`, `Wanayasa`, `Batur`, `Sigaluh`, `RSUD Hj. Anna Lasmanah`).
  * **Manajemen Layer:** Ambil daftar (`GET /api/uploaded-layers`), hapus per item (`POST /api/delete-layer`), atau reset seluruh layer terunggah (`POST /api/delete-all-layers`).

---

### 4.6 Pengalaman Mobile (`MobileBottomSheet` & `MobileNavBar`) & Modal Pendukung
* **Navigasi & Sheet Mobile Responsif:**
  * `MobileNavBar.tsx` dengan 5 tab utama: `Peta`, `Layer`, `Risiko`, `Audit Tapak`, dan `Tanya AI` (memanfaatkan `useTransition` React 19 + `TopLoadingBar` dan feedback getar/haptik).
  * `MobileBottomSheet.tsx` dengan 3 snap state (`peek`, `half`, `full`) berbasis GPU `translateY`, menampilkan kartu risiko, donut chart, **Cuaca & Siaga Preventif**, **3 Shelter & Posko Terdekat**, statistik tapak bangunan (`BuildingDistrictStat` & `VillageBuildingStat`), serta ringkasan **Audit Tapak** yang telah disinkronkan 100% dengan field aktual `RadarInvestResult`.
  * `MobileSearchModal.tsx` untuk pencarian cepat kecamatan & desa di layar kecil.
* **Modal Pendukung Lainnya:**
  * `CodeViewerModal.tsx`: Inspeksi skrip Python GEE API (`gee_service.py` / `main.py`) untuk transparansi metodologi `reduceRegion`.
  * `DataGuideModal.tsx`: Panduan spesifikasi kolom & unduh 6 template CSV resmi di `/template_data/`.
  * `BuildingLoadingModal.tsx`: Indikator progres saat memuat poligon tapak bangunan desa.

---

## 5. Persyaratan Non-Fungsional (Non-Functional Requirements)

| Kategori | Persyaratan |
| :--- | :--- |
| **Performa (Performance)** | - Peta termuat cepat saat startup: layer tapak bangunan (465k poligon) default **OFF** dan dimuat *lazy/on-demand* per desa (`<50 KB` per file desa).<br>- Kalkulasi awal **Audit Tapak** berjalan instan (`<100 ms`) di sisi klien dan diperkaya secara asinkron dengan data Pola Ruang RTRW.<br>- Fetch cuaca Open-Meteo menggunakan cache 10 menit dan timeout maksimal `5 detik` agar tidak pernah menghambat rendering UI. |
| **Ketahanan & Ketersediaan (*Resilience*)** | - Fallback otomatis tile basemap ke **OpenStreetMap** saat event `tileerror`.<br>- Fallback status cuaca offline pada `weatherMonitoring.ts` bila koneksi ke Open-Meteo terputus.<br>- Fallback *Knowledge Engine* Markdown/JSON lokal saat `QWEN_API_KEY` tidak terpasang atau terjadi gangguan jaringan, tanpa menampilkan teks placeholder `[DEMO MODE]`. |
| **Keamanan (Security)** | - Proteksi akses `/admin-dashboard` via `/login`.<br>- Penyimpanan `QWEN_API_KEY` di environment variable server (`.env` / Vercel Env) sehingga tidak terekspos ke klien.<br>- Sanitasi nama berkas unggahan dan pembatasan payload JSON maksimal `20 MB` pada `server.ts`. |
| **Kenyamanan Pengguna (UX/UI)** | - Antarmuka **Light Mode** modern (aksen Emerald, Teal & Amber pada latar `slate-50`/`white` dengan `backdrop-blur`), layout 3-pane di desktop dan bottom-sheet adaptif di mobile.<br>- Dukungan toggle bahasa `ID` / `EN` pada header. |

---

## 6. Matrix Peran & Hak Akses (RBAC Matrix)

| Fitur / Halaman | Masyarakat Umum / UMKM | Relawan / Pengaudit Tapak | Analis BPBD / Pemdes | Super Admin |
| :--- | :---: | :---: | :---: | :---: |
| Eksplorasi Web GIS & 5 Layer Bahaya Banjarnegara | ✅ | ✅ | ✅ | ✅ |
| Toggle Layer Pola Ruang RTRW Publik (Showcase) | ✅ | ✅ | ✅ | ✅ |
| Monitor Cuaca Preventif & 3 Shelter Terdekat | ✅ | ✅ | ✅ | ✅ |
| Penggunaan Modul **Audit Tapak** (Point Picker & Preset) | ✅ | ✅ | ✅ | ✅ |
| Filter Kejadian Bencana & Status Pemulihan (`2022–2026`) | ✅ | ✅ | ✅ | ✅ |
| Tanya AI Bencana & Laporan Analisis AI BPBD | ✅ | ✅ | ✅ | ✅ |
| Ekspor Statistik Zonal ke CSV | ✅ | ✅ | ✅ | ✅ |
| Unggah GeoJSON Kustom Sementara (`Geometri Saya`) | ✅ | ✅ | ✅ | ✅ |
| Halaman Portal Admin (`/admin-dashboard`) | ❌ | ❌ | ❌ | ✅ |
| Unggah Permanen, Edit Atribut & Hapus Layer Sistem | ❌ | ❌ | ❌ | ✅ |

---

## 7. Verifikasi Rilis & Rencana Pengembangan Masa Depan

### 7.1 Kriteria Penerimaan & Verifikasi Rilis (v2.0.0)
Sesuai rencana verifikasi pada [implementation_plan.md](file:///u:/Project/RADAR%20IOT/implementation_plan.md):
1. **Validasi Build & TypeScript:** `npx tsc --noEmit` dan `npm run build` (Vite + esbuild `dist/server.js`) selesai tanpa error.
2. **Basemap & Peta Awal:** Basemap tampil bersih tanpa watermark `API KEY REQUIRED` di seluruh opsi gaya peta, dan peta langsung terpusat di Kabupaten Banjarnegara tanpa layer dummy luar wilayah.
3. **Konsistensi Filter & Interaksi Kecamatan/Desa:** Pemilihan kecamatan (mis. `Kecamatan Batur`, `Kecamatan Banjarnegara`) menampilkan daftar dan pin fasilitas sesuai `subdistrictName`, memperbarui widget cuaca Open-Meteo, serta menampilkan top 5 desa prioritas mitigasi.
4. **Filter Kejadian, Timelapse & Pola Ruang:** Seluruh 5 filter jenis ancaman, filter status pemulihan, rentang timelapse `2022–2026`, serta toggle **Pola Ruang RTRW** dapat dioperasikan langsung oleh publik tanpa login admin.
5. **Alur End-to-End `Audit Tapak`:** Klik titik peta maupun skenario preset menghasilkan kecocokan desa/kecamatan (`@turf/turf`), proporsi dasimetrik, irisan zona RTRW, paket mitigasi struktural/non-struktural, dan **3 shelter terdekat** secara sinkron di desktop maupun viewport mobile.

### 7.2 Rencana Pengembangan Masa Depan (Future Roadmap — Pasca Fase 4)
1. **Integrasi Telemetry Sensor IoT Peringatan Dini (Fase 5 — EWS Live):** Menghubungkan node sensor lapangan (curah hujan otomatis/ARG, ekstensometer/tiltmeter pergerakan tanah, dan tinggi muka air sungai DAS Serayu) melalui stream telemetry untuk memicu eskalasi status `Waspada` / `Siaga Preventif` secara *real-time* di peta.
2. **On-the-Fly Google Earth Engine Processing:** Menghubungkan frontend secara langsung ke backend Python GEE (`src/backend_python/main.py` & `gee_service.py`) untuk pemrosesan citra Sentinel-2/DEM dan `reduceRegion` langsung pada poligon ROI kustom pengguna.
3. **Ekspor Laporan PDF Resmi Audit Tapak & Pemulihan:** Fitur unduh dokumen PDF terformat siap cetak yang merangkum hasil `Audit Tapak`, statistik dasimetrik, daftar shelter rujukan, dan rekomendasi AI BPBD.
4. **Kelengkapan Spasial 100% Banjarnegara & Basis Data PostGIS:** Melengkapi poligon batas kecamatan ke seluruh 20 kecamatan administratif, menambahkan tabel dampak dasimetrik untuk `flashflood`, `earthquake`, dan `liquefaction` di `IMPACT_REGISTRY`, serta memperluas direktori `MOCK_FACILITIES` & persistensi ke PostgreSQL/PostGIS (Supabase).
