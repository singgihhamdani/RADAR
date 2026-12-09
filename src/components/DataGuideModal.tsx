import React, { useState } from 'react';
import { X, Download, FileSpreadsheet, Database, Info, ShieldAlert, MapPin, Building2, Layers, CheckCircle2, Compass } from 'lucide-react';

interface DataGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DataGuideModal: React.FC<DataGuideModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'admin' | 'polaruang' | 'hazard' | 'facilities' | 'incidents' | 'invest'>('admin');

  if (!isOpen) return null;

  const downloadCsv = (filename: string, url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                Panduan Kustomisasi Data &amp; Template Atribut Tabel (CSV / GeoJSON / SHP)
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                Struktur kolom terpisah untuk Batas Administrasi, SHP Pola Ruang RTRW, Bahaya Bencana, dan Audit Tapak
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Download Bar */}
        <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs text-emerald-800 font-semibold">
            <Info className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Unduh berkas sampel CSV (atribut tabel SHP):</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => downloadCsv('Batas_Administrasi.csv', '/template_data/Batas_Administrasi.csv')}
              className="px-2 py-1 bg-white hover:bg-slate-100 text-emerald-800 border border-emerald-300 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3 h-3 text-emerald-600" />
              <span>1. Batas Administrasi</span>
            </button>
            <button
              onClick={() => downloadCsv('Pola_Ruang_RTRW.csv', '/template_data/Pola_Ruang_RTRW.csv')}
              className="px-2 py-1 bg-white hover:bg-slate-100 text-teal-800 border border-teal-300 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3 h-3 text-teal-600" />
              <span>2. SHP Pola Ruang</span>
            </button>
            <button
              onClick={() => downloadCsv('Peta_Bahaya_Bencana.csv', '/template_data/Peta_Bahaya_Bencana.csv')}
              className="px-2 py-1 bg-white hover:bg-slate-100 text-amber-800 border border-amber-300 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3 h-3 text-amber-600" />
              <span>3. Bahaya Bencana</span>
            </button>
            <button
              onClick={() => downloadCsv('Fasilitas_Kritis_Infrastruktur.csv', '/template_data/Fasilitas_Kritis_Infrastruktur.csv')}
              className="px-2 py-1 bg-white hover:bg-slate-100 text-blue-800 border border-blue-300 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3 h-3 text-blue-600" />
              <span>4. Fasilitas Kritis</span>
            </button>
            <button
              onClick={() => downloadCsv('Riwayat_Kejadian_Bencana.csv', '/template_data/Riwayat_Kejadian_Bencana.csv')}
              className="px-2 py-1 bg-white hover:bg-slate-100 text-rose-800 border border-rose-300 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3 h-3 text-rose-600" />
              <span>5. Riwayat Bencana</span>
            </button>
            <button
              onClick={() => downloadCsv('Analisis_Investasi_Tapak.csv', '/template_data/Analisis_Investasi_Tapak.csv')}
              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
            >
              <Download className="w-3 h-3" />
              <span>6. Audit Tapak</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-50 px-6 pt-3 flex gap-2 border-b border-slate-200 overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveTab('admin')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all border-t border-x flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-white border-slate-200 text-emerald-800 shadow-xs'
                : 'bg-slate-100 border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>1. Batas Administrasi</span>
          </button>

          <button
            onClick={() => setActiveTab('polaruang')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all border-t border-x flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'polaruang'
                ? 'bg-white border-slate-200 text-teal-800 shadow-xs'
                : 'bg-slate-100 border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-4 h-4 text-teal-600" />
            <span>2. SHP Pola Ruang RTRW (Terpisah)</span>
          </button>

          <button
            onClick={() => setActiveTab('hazard')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all border-t border-x flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'hazard'
                ? 'bg-white border-slate-200 text-amber-800 shadow-xs'
                : 'bg-slate-100 border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>3. Bahaya Bencana</span>
          </button>

          <button
            onClick={() => setActiveTab('facilities')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all border-t border-x flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'facilities'
                ? 'bg-white border-slate-200 text-blue-800 shadow-xs'
                : 'bg-slate-100 border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4 text-blue-600" />
            <span>4. Fasilitas Kritis</span>
          </button>

          <button
            onClick={() => setActiveTab('incidents')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all border-t border-x flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'incidents'
                ? 'bg-white border-slate-200 text-rose-800 shadow-xs'
                : 'bg-slate-100 border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin className="w-4 h-4 text-rose-600" />
            <span>5. Riwayat Bencana</span>
          </button>

          <button
            onClick={() => setActiveTab('invest')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all border-t border-x flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'invest'
                ? 'bg-white border-slate-200 text-emerald-800 shadow-xs'
                : 'bg-slate-100 border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-4 h-4 text-emerald-600" />
            <span>6. Audit Tapak</span>
          </button>
        </div>

        {/* Content Table Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 bg-white">
          {activeTab === 'admin' && (
            <div className="space-y-4">
              <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 text-xs text-slate-700 space-y-1">
                <span className="font-bold text-emerald-800 block text-sm">Layer 1: Batas Wilayah Administrasi (Pure Boundary SHP/CSV)</span>
                <p>
                  Khusus memuat batas wilayah pemerintahan (Kabupaten/Kecamatan/Desa), populasi, dan rincian luasan (Ha) per masing-masing kelas risiko bencana (Tinggi, Sedang, Rendah) tanpa dicampur data Pola Ruang.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3">Nama Kolom (Field)</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Wajib?</th>
                      <th className="p-3">Keterangan &amp; Format Nilai</th>
                      <th className="p-3">Contoh Nilai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">code / id</td>
                      <td className="p-3 font-mono text-slate-500">String/Number</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Kode BPS/Kemendagri unik wilayah.</td>
                      <td className="p-3 font-mono text-slate-600">330402</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">name</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Nama resmi Kabupaten, Kecamatan, atau Desa.</td>
                      <td className="p-3 font-mono text-slate-600">Kecamatan Banjarnegara</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">provinsi</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Nama Provinsi tempat wilayah berada.</td>
                      <td className="p-3 font-mono text-slate-600">Jawa Tengah</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">luas_ha / total_area_ha</td>
                      <td className="p-3 font-mono text-slate-500">Number</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Total luas daratan wilayah dalam Hektar (Ha).</td>
                      <td className="p-3 font-mono text-slate-600">9379</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">populasi</td>
                      <td className="p-3 font-mono text-slate-500">Number</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Jumlah penduduk dalam jiwa.</td>
                      <td className="p-3 font-mono text-slate-600">68000</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">luas_risiko_tinggi_ha</td>
                      <td className="p-3 font-mono text-slate-500">Number (Ha)</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Luasan wilayah yang masuk kelas bencana Risiko Tinggi (Ha).</td>
                      <td className="p-3 font-mono text-rose-700">3422</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">luas_risiko_sedang_ha</td>
                      <td className="p-3 font-mono text-slate-500">Number (Ha)</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Luasan wilayah yang masuk kelas bencana Risiko Sedang (Ha).</td>
                      <td className="p-3 font-mono text-amber-700">2872</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">luas_risiko_rendah_ha</td>
                      <td className="p-3 font-mono text-slate-500">Number (Ha)</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Luasan wilayah yang masuk kelas bencana Risiko Rendah (Ha).</td>
                      <td className="p-3 font-mono text-emerald-700">3085</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">koordinat_lat / lng</td>
                      <td className="p-3 font-mono text-slate-500">Float (WGS84)</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Titik tengah centroid geografis wilayah.</td>
                      <td className="p-3 font-mono text-slate-600">-7.3970, 109.6970</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'polaruang' && (
            <div className="space-y-4">
              <div className="bg-teal-50/70 p-4 rounded-xl border border-teal-200 text-xs text-slate-700 space-y-1">
                <span className="font-bold text-teal-800 block text-sm">Layer 2: Standalone SHP Pola Ruang &amp; Zonasi RTRW (Terpisah)</span>
                <p>
                  Layer khusus penataan Pola Ruang RTRW Kabupaten Banjarnegara hasil pemetaan GIS/SHP. Memuat zonasi rinci Kawasan Lindung vs Kawasan Budi Daya beserta pedoman teknis pemanfaatan ruang.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3">Nama Kolom (Field)</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Wajib?</th>
                      <th className="p-3">Keterangan &amp; Format Nilai</th>
                      <th className="p-3">Contoh Nilai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-teal-700">id_pola_ruang</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Kode Unik Poligon Pola Ruang RTRW.</td>
                      <td className="p-3 font-mono text-slate-600">PR-3304-01</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-teal-700">kode_zona</td>
                      <td className="p-3 font-mono text-slate-500">String Code</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Kode standar RTRW (contoh: HL, SS, PDR, PKT, KPI).</td>
                      <td className="p-3 font-mono text-slate-600">HL / SS / PDR</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-teal-700">nama_zona</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Nama lengkap kawasan tata ruang.</td>
                      <td className="p-3 font-mono text-slate-600">HUTAN LINDUNG / SEMPADAN SUNGAI</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-teal-700">kategori_utama</td>
                      <td className="p-3 font-mono text-slate-500">Enum String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Harus diisi: <strong className="text-emerald-700">Kawasan Lindung</strong>, <strong className="text-sky-700">Badan Air</strong>, atau <strong className="text-amber-700">Kawasan Budi Daya</strong>.</td>
                      <td className="p-3 font-mono text-slate-600">Kawasan Lindung</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-teal-700">sub_zona_pola_ruang</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Rincian sub-fungsi lahan (Hutan Konservasi, Resapan Air, Sempadan DAS Serayu, Pemukiman).</td>
                      <td className="p-3 font-mono text-slate-600">Hutan Konservasi &amp; Resapan Air Lereng Utara</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-teal-700">kabupaten_kota</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Lokasi administratif poligon zona.</td>
                      <td className="p-3 font-mono text-slate-600">Kabupaten Banjarnegara</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-teal-700">luas_ha</td>
                      <td className="p-3 font-mono text-slate-500">Number</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Luas poligon zona dalam satuan Hektar (Ha).</td>
                      <td className="p-3 font-mono text-slate-600">2471.51</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-teal-700">pedoman_zonasi</td>
                      <td className="p-3 font-mono text-slate-500">Text</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Pedoman teknis pemanfaatan ruang dan arahan mitigasi kawasan.</td>
                      <td className="p-3 font-mono text-slate-600">Wajib fungsi lindung dan resapan air hulu DAS Serayu</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-teal-700">status_konservasi</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Status konservasi zona (Zona Merah Protected, Zona Sempadan, Zona Budi Daya).</td>
                      <td className="p-3 font-mono text-slate-600">Zona Merah (Protected / Konservasi)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'hazard' && (
            <div className="space-y-4">
              <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200 text-xs text-slate-700 space-y-2">
                <span className="font-bold text-amber-800 block text-sm">Layer 3: Peta Bahaya &amp; Kerentanan Bencana (Format Raster .tif &amp; Vector SHP/CSV)</span>
                <p>
                  Sistem mendukung format <strong>Raster GeoTIFF (.tif)</strong> dan <strong>Vector (SHP/GeoJSON/CSV)</strong> untuk memuat data spasial 5 ancaman utama Banjarnegara (Longsor, Banjir, Banjir Bandang, Gempa Bumi, Likuifaksi).
                </p>
              </div>

              {/* GeoTIFF Raster Guide */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-amber-200 space-y-3">
                <div className="flex items-center justify-between text-amber-800 text-xs font-mono font-bold uppercase tracking-wider">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300">FORMAT RASTER .TIF</span>
                    <span>Spesifikasi Layer GeoTIFF (Sub-Layer Kelas &amp; Indeks)</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
                    <div className="text-emerald-700 font-bold font-mono">1. Sub-Layer Kelas Bahaya (Raster Diskrit / Integer):</div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      Menggunakan file raster 1-band berskala ordinal integer dengan visualisasi 3 kelas:
                    </p>
                    <div className="grid grid-cols-3 gap-2 pt-0.5 font-mono text-xs">
                      <div className="p-2 rounded bg-emerald-50 border border-emerald-200 flex flex-col gap-0.5">
                        <span className="text-emerald-800 font-bold">Pixel: 1</span>
                        <span className="text-slate-700 text-[11px]">Kelas Rendah</span>
                        <span className="text-[10px] text-emerald-700 font-sans">Palet Hijau (#15803d)</span>
                      </div>
                      <div className="p-2 rounded bg-amber-50 border border-amber-200 flex flex-col gap-0.5">
                        <span className="text-amber-800 font-bold">Pixel: 2</span>
                        <span className="text-slate-700 text-[11px]">Kelas Sedang</span>
                        <span className="text-[10px] text-amber-700 font-sans">Palet Kuning (#f59e0b)</span>
                      </div>
                      <div className="p-2 rounded bg-rose-50 border border-rose-200 flex flex-col gap-0.5">
                        <span className="text-rose-800 font-bold">Pixel: 3</span>
                        <span className="text-slate-700 text-[11px]">Kelas Tinggi</span>
                        <span className="text-[10px] text-rose-700 font-sans">Palet Merah (#ef4444)</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
                    <div className="text-amber-700 font-bold font-mono">2. Sub-Layer Indeks Bahaya (Raster Kontinu / Float 0.0 - 1.0):</div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      Menggunakan raster float nilai kontinu dari 0.0 sampai 1.0 dengan pewarnaan gradasi halus:
                    </p>
                    <div className="space-y-1 pt-1">
                      <div className="h-3.5 rounded bg-gradient-to-r from-[#15803d] via-[#f59e0b] to-[#ef4444] border border-slate-200" />
                      <div className="flex justify-between text-[10px] font-mono text-slate-600">
                        <span>Min: 0.0 (Hijau - Rendah)</span>
                        <span>Mid: 0.5 (Kuning - Sedang)</span>
                        <span>Max: 1.0 (Merah - Tinggi)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3">Nama Kolom (Field)</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Wajib?</th>
                      <th className="p-3">Keterangan &amp; Format Nilai</th>
                      <th className="p-3">Contoh Nilai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-amber-700">id / hazard_id</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Kode Unik Poligon/Titik Hazard.</td>
                      <td className="p-3 font-mono text-slate-600">HZ-01</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-amber-700">jenis_bahaya</td>
                      <td className="p-3 font-mono text-slate-500">Enum String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Jenis Bencana: Tanah Longsor, Banjir, Banjir Bandang, Gempa Bumi, Likuifaksi.</td>
                      <td className="p-3 font-mono text-slate-600">Tanah Longsor &amp; Gerakan Tanah</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-amber-700">tingkat_risiko</td>
                      <td className="p-3 font-mono text-slate-500">Enum String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Level Risiko: Tinggi, Sedang, Rendah.</td>
                      <td className="p-3 font-mono text-slate-600">Tinggi</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-amber-700">skor_kerentanan</td>
                      <td className="p-3 font-mono text-slate-500">Number (0-100)</td>
                      <td className="p-3 font-bold text-emerald-700">Opsional</td>
                      <td className="p-3">Nilai indeks ancaman spasial.</td>
                      <td className="p-3 font-mono text-slate-600">88.5</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-amber-700">luas_zona_berisiko_ha</td>
                      <td className="p-3 font-mono text-slate-500">Number</td>
                      <td className="p-3 font-bold text-emerald-700">Opsional</td>
                      <td className="p-3">Luas wilayah terdampak bahaya (Ha).</td>
                      <td className="p-3 font-mono text-slate-600">12500</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-amber-700">deskripsi_potensi_bencana</td>
                      <td className="p-3 font-mono text-slate-500">Text</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Penjelasan kondisi geologis / iklim pemicu bencana.</td>
                      <td className="p-3 font-mono text-slate-600">Lereng &gt;35% rawan longsor saat hujan deras di Wanayasa.</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-amber-700">rekomendasi_mitigasi</td>
                      <td className="p-3 font-mono text-slate-500">Text</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Langkah penanggulangan teknis &amp; sipil.</td>
                      <td className="p-3 font-mono text-slate-600">Pemasangan sub-drain, DPT, dan penanaman akar wangi.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'facilities' && (
            <div className="space-y-4">
              <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-200 text-xs text-slate-700 space-y-1">
                <span className="font-bold text-blue-800 block text-sm">Layer 4: Fasilitas Kritis, Logistik, &amp; Posko Kebencanaan</span>
                <p>
                  Lokasi titik infrastruktur tanggap darurat dan evakuasi seperti Rumah Sakit, Posko BPBD, Pemadam, Polisi, Sekolah/Pengungsian, dan GOR di Kabupaten Banjarnegara.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3">Nama Kolom (Field)</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Wajib?</th>
                      <th className="p-3">Keterangan &amp; Format Nilai</th>
                      <th className="p-3">Contoh Nilai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-blue-700">id_fasilitas</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Kode unik fasilitas.</td>
                      <td className="p-3 font-mono text-slate-600">FAC-BNJ-001</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-blue-700">nama_fasilitas</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Nama instansi / gedung tempat fasilitas.</td>
                      <td className="p-3 font-mono text-slate-600">RSUD Hj. Anna Lasmanah Banjarnegara</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-blue-700">kategori_utama</td>
                      <td className="p-3 font-mono text-slate-500">Enum String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Kategori: kritis / umum (RS, Posko BPBD, Pemadam, Polisi, Sekolah/Pengungsian, GOR).</td>
                      <td className="p-3 font-mono text-slate-600">Fasilitas Kesehatan</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-blue-700">kapasitas_penampungan</td>
                      <td className="p-3 font-mono text-slate-500">String/Number</td>
                      <td className="p-3 font-bold text-emerald-700">Opsional</td>
                      <td className="p-3">Jumlah tempat tidur, armada, atau kapasitas pengungsi.</td>
                      <td className="p-3 font-mono text-slate-600">280 Tempat Tidur / 1.500 Pengungsi</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-blue-700">nomor_kontak_darurat</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Nomor telepon call center / hotline darurat.</td>
                      <td className="p-3 font-mono text-slate-600">(0286) 591464 / (0286) 592881</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-blue-700">latitude / longitude</td>
                      <td className="p-3 font-mono text-slate-500">Float (WGS84)</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Koordinat presisi posisi titik fasilitas di peta.</td>
                      <td className="p-3 font-mono text-slate-600">-7.3985, 109.6962</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'incidents' && (
            <div className="space-y-4">
              <div className="bg-rose-50/70 p-4 rounded-xl border border-rose-200 text-xs text-slate-700 space-y-1">
                <span className="font-bold text-rose-800 block text-sm">Layer 5: Catatan Riwayat Kejadian Bencana &amp; Status Pemulihan</span>
                <p>
                  Catatan historis &amp; kejadian aktif (2022–2026) untuk memantau dampak jiwa, kerusakan rumah, serta status pemulihan wilayah di Kabupaten Banjarnegara.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3">Nama Kolom (Field)</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Wajib?</th>
                      <th className="p-3">Keterangan &amp; Format Nilai</th>
                      <th className="p-3">Contoh Nilai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-rose-700">id_kejadian</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Kode unik laporan kejadian BPBD.</td>
                      <td className="p-3 font-mono text-slate-600">INC-FLD-2024-001</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-rose-700">jenis_bencana</td>
                      <td className="p-3 font-mono text-slate-500">String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Tanah Longsor, Banjir, Banjir Bandang, Gempa Bumi, atau Likuifaksi.</td>
                      <td className="p-3 font-mono text-slate-600">Banjir Bandang</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-rose-700">tanggal_kejadian</td>
                      <td className="p-3 font-mono text-slate-500">Date (YYYY-MM-DD)</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Tanggal terjadinya peristiwa (rentang 2022–2026).</td>
                      <td className="p-3 font-mono text-slate-600">2024-02-14</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-rose-700">rumah_rusak / status</td>
                      <td className="p-3 font-mono text-slate-500">Number / String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Jumlah unit rumah rusak dan status pemulihan (Aktif / Penanganan, Telah Tertangani).</td>
                      <td className="p-3 font-mono text-slate-600">8 Unit • Telah Tertangani</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-rose-700">kerugian_estimasi_rp</td>
                      <td className="p-3 font-mono text-slate-500">Number (Rupiah)</td>
                      <td className="p-3 font-bold text-emerald-700">Opsional</td>
                      <td className="p-3">Estimasi dampak finansial / kerusakan infrastruktur.</td>
                      <td className="p-3 font-mono text-slate-600">450000000</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-rose-700">penyebab_utama</td>
                      <td className="p-3 font-mono text-slate-500">Text</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Uraian singkat faktor pemicu kejadian.</td>
                      <td className="p-3 font-mono text-slate-600">Hujan intensitas tinggi memicu luapan Sungai Serayu.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'invest' && (
            <div className="space-y-4">
              <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 text-xs text-slate-700 space-y-1">
                <span className="font-bold text-emerald-800 block text-sm">Layer 6: Atribut Hasil Analisis Risiko (Audit Tapak)</span>
                <p>
                  Atribut hasil evaluasi mesin kalkulator <strong>Audit Tapak</strong> (berbasis <code>@turf/turf</code>, data dasimetrik desa, &amp; Pola Ruang RTRW) untuk menentukan ZONA MERAH, ZONA KUNING, dan ZONA HIJAU beserta paket mitigasi dan pemulihannya.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3">Nama Kolom (Field)</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Wajib?</th>
                      <th className="p-3">Keterangan &amp; Penjelasan Fungsi</th>
                      <th className="p-3">Contoh Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">status_zona_kelayakan</td>
                      <td className="p-3 font-mono text-slate-500">Enum String</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3 font-semibold text-rose-700">
                        ZONA MERAH (Tidak Direkomendasikan) / ZONA KUNING (Syarat Ketat) / ZONA HIJAU (Direkomendasikan)
                      </td>
                      <td className="p-3 font-mono text-slate-600">TIDAK DIREKOMENDASIKAN (ZONA MERAH)</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">alasan_deskripsi_zona_merah_kuning</td>
                      <td className="p-3 font-mono text-slate-500">Text Array / List</td>
                      <td className="p-3 font-bold text-amber-700">Wajib untuk Zona Merah/Kuning</td>
                      <td className="p-3">
                        Deskripsi penyebab penetapan zona berdasarkan irisan Pola Ruang RTRW, data dasimetrik desa, atau ancaman geologis/banjir.
                      </td>
                      <td className="p-3 font-mono text-slate-600">
                        Zona RTRW Hutan Lindung / kerentanan longsor tinggi di Lereng Wanayasa.
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">mitigasi_struktural</td>
                      <td className="p-3 font-mono text-slate-500">Text List</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Paket rekomendasi rekayasa teknik fisik &amp; konstruksi sipil (DPT, drainase, dll).</td>
                      <td className="p-3 font-mono text-slate-600">DPT bertingkat, sub-drain lereng, rumput akar wangi (vetiver)</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-700">rekomendasi_pemulihan</td>
                      <td className="p-3 font-mono text-slate-500">Text List</td>
                      <td className="p-3 font-bold text-amber-700">Wajib</td>
                      <td className="p-3">Arahan pemulihan pascabencana, huntara, dan kontinuitas sentra UMKM/Ekraf beserta rujukan shelter terdekat.</td>
                      <td className="p-3 font-mono text-slate-600">Siapkan Business Continuity Plan (BCP) &amp; jalur logistik ke posko terdekat.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Format CSV/SHP kompatibel dengan ArcGIS Pro, QGIS, GeoJSON, Excel, &amp; PostGIS.</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            Tutup Panduan
          </button>
        </div>
      </div>
    </div>
  );
};
