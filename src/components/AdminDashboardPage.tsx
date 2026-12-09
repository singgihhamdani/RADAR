import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Upload, 
  FileSpreadsheet, 
  Database, 
  Info, 
  CheckCircle2, 
  Trash2, 
  Download, 
  ShieldCheck,
  FileText,
  AlertCircle,
  RefreshCw,
  Sparkles,
  MapPin,
  Building2,
  AlertTriangle,
  Activity,
  Map,
  Compass,
  LogOut
} from 'lucide-react';

export type CategoryType = 'admin_boundary' | 'pola_ruang' | 'kelas_bahaya' | 'indeks_bahaya' | 'incidents' | 'facilities';

interface UploadedLayer {
  id: string;
  name: string;
  category: CategoryType;
  type: string;
  filename: string;
  url: string;
  uploadTime: string;
  rowCount: number;
  description?: string;
  content?: string;
  spatialAttributes?: any;
}

interface AdminDashboardPageProps {
  onBackToMap: () => void;
  onDataUploaded?: () => void;
  onLogout?: () => void;
}

const CATEGORY_LABELS: Record<CategoryType, { name: string; icon: any; color: string; desc: string }> = {
  admin_boundary: { name: 'SHP Administrasi', icon: Map, color: 'text-emerald-800 border-emerald-300 bg-emerald-50', desc: 'Batas wilayah kabupaten, kecamatan & statistik populasi' },
  pola_ruang: { name: 'Pola Ruang (RTRW)', icon: Compass, color: 'text-teal-800 border-teal-300 bg-teal-50', desc: 'Zona pemanfaatan ruang (Hutan Lindung, Pemukiman, Industri)' },
  kelas_bahaya: { name: 'Kelas Bahaya', icon: AlertTriangle, color: 'text-amber-800 border-amber-300 bg-amber-50', desc: 'Peta Raster GeoTIFF (.tif/.tiff) & Vector Klasifikasi Bahaya (Rendah, Sedang, Tinggi)' },
  indeks_bahaya: { name: 'Indeks Bahaya', icon: Activity, color: 'text-orange-800 border-orange-300 bg-orange-50', desc: 'Peta Raster GeoTIFF (.tif/.tiff) & Vector Nilai Indeks Kerawanan (0.0 - 100.0)' },
  incidents: { name: 'Titik Bencana', icon: MapPin, color: 'text-rose-800 border-rose-300 bg-rose-50', desc: 'Sebaran koordinat titik lokasi kejadian bencana' },
  facilities: { name: 'Fasilitas (Kritis & Umum)', icon: Building2, color: 'text-blue-800 border-blue-300 bg-blue-50', desc: 'Fasilitas Kritis (RSUD, Posko BPBD, Pemadam, Polisi) & Fasilitas Umum (Sekolah, Masjid, Pasar, GOR)' },
};

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onBackToMap, onDataUploaded, onLogout }) => {
  const [activeUploadTab, setActiveUploadTab] = useState<'file' | 'manual'>('file');
  const [targetCategory, setTargetCategory] = useState<CategoryType>('admin_boundary');

  // File Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [layerName, setLayerName] = useState('');
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Category 1: Admin Boundary Form State
  const [adminName, setAdminName] = useState('Kecamatan Banjarnegara');
  const [adminCode, setAdminCode] = useState('330402');
  const [adminProvince, setAdminProvince] = useState('Jawa Tengah');
  const [adminTotalArea, setAdminTotalArea] = useState('9379');
  const [adminPopulation, setAdminPopulation] = useState('68000');
  const [adminRiskHigh, setAdminRiskHigh] = useState('3422');
  const [adminRiskMed, setAdminRiskMed] = useState('2872');
  const [adminRiskLow, setAdminRiskLow] = useState('3085');

  // Category 2: Pola Ruang Form State
  const [polaName, setPolaName] = useState('Hutan Lindung Wanayasa');
  const [polaCode, setPolaCode] = useState('HL');
  const [polaCategory, setPolaCategory] = useState('Kawasan Lindung');
  const [polaDistrict, setPolaDistrict] = useState('Kabupaten Banjarnegara');
  const [polaArea, setPolaArea] = useState('1250');
  const [polaKkpr, setPolaKkpr] = useState('Dilarang Komersial');
  const [polaColor, setPolaColor] = useState('#16a34a');

  // Category 3: Kelas Bahaya Form State
  const [hazardZoneName, setHazardZoneName] = useState('Zona Bahaya Longsor Wanayasa');
  const [hazardType, setHazardType] = useState('landslide');
  const [hazardClass, setHazardClass] = useState('Tinggi');
  const [hazardScore, setHazardScore] = useState('3');
  const [hazardArea, setHazardArea] = useState('1500');
  const [hazardDistrict, setHazardDistrict] = useState('Kecamatan Wanayasa');
  const [hazardLat, setHazardLat] = useState('-7.2579');
  const [hazardLng, setHazardLng] = useState('109.9158');

  // Category 4: Indeks Bahaya Form State
  const [indexDistrict, setIndexDistrict] = useState('Kecamatan Batur');
  const [indexHazardType, setIndexHazardType] = useState('landslide');
  const [indexScore, setIndexScore] = useState('88.5');
  const [indexCategory, setIndexCategory] = useState('Sangat Tinggi');
  const [indexVulnerability, setIndexVulnerability] = useState('Kritis');
  const [indexLat, setIndexLat] = useState('-7.2150');
  const [indexLng, setIndexLng] = useState('109.7890');

  // Category 5: Incidents Form State
  const [incidentTitle, setIncidentTitle] = useState('Banjir Luapan Serayu Sigaluh');
  const [incidentHazard, setIncidentHazard] = useState('flood');
  const [incidentDistrict, setIncidentDistrict] = useState('Kecamatan Sigaluh');
  const [incidentYear, setIncidentYear] = useState('2024');
  const [incidentImpact, setIncidentImpact] = useState('50 Jiwa Mengungsi & 5 Rumah Terdampak');
  const [incidentLat, setIncidentLat] = useState('-7.3920');
  const [incidentLng, setIncidentLng] = useState('109.7350');

  // Category 6: Facilities Form State
  const [facilityName, setFacilityName] = useState('RSUD Hj. Anna Lasmanah Banjarnegara');
  const [facilityCategory, setFacilityCategory] = useState('kritis');
  const [facilitySubType, setFacilitySubType] = useState('Rumah Sakit');
  const [facilityDistrict, setFacilityDistrict] = useState('Kecamatan Banjarnegara');
  const [facilityCapacity, setFacilityCapacity] = useState('Kapasitas 280 Bed');
  const [facilityContact, setFacilityContact] = useState('(0286) 591464');
  const [facilityLat, setFacilityLat] = useState('-7.3985');
  const [facilityLng, setFacilityLng] = useState('109.6962');

  const [isSavingManual, setIsSavingManual] = useState(false);
  const [uploadedLayers, setUploadedLayers] = useState<UploadedLayer[]>([]);
  const [isLoadingLayers, setIsLoadingLayers] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  // Spatial Attributes Input Fields for Administrative Upload (Format Sistem)
  const [spatialCode, setSpatialCode] = useState('3304.010.001');
  const [spatialKabupaten, setSpatialKabupaten] = useState('Kabupaten Banjarnegara');
  const [spatialKecamatan, setSpatialKecamatan] = useState('Kecamatan Banjarnegara');
  const [spatialDesa, setSpatialDesa] = useState('Desa Kutabanjarnegara');
  const [spatialPopLongsor, setSpatialPopLongsor] = useState('1450');
  const [spatialPopBanjir, setSpatialPopBanjir] = useState('2850');
  const [spatialPopKebakaran, setSpatialPopKebakaran] = useState('420');
  const [spatialPopGempa, setSpatialPopGempa] = useState('3100');
  const [spatialTotalPop, setSpatialTotalPop] = useState('12450');
  const [spatialAreaHa, setSpatialAreaHa] = useState('1580');

  // Modal / Editing state for layer attributes
  const [editingLayer, setEditingLayer] = useState<UploadedLayer | null>(null);
  const [editSpatialAttrs, setEditSpatialAttrs] = useState<any>({});
  const [isSavingAttrs, setIsSavingAttrs] = useState(false);

  const [activeGuideTab, setActiveGuideTab] = useState<CategoryType>('admin_boundary');

  // Fetch uploaded layers list
  const fetchUploadedLayers = async () => {
    setIsLoadingLayers(true);
    try {
      const res = await fetch('/api/uploaded-layers');
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        setUploadedLayers(data.layers || []);
      }
    } catch (err) {
      console.error('Failed to fetch layers:', err);
    } finally {
      setIsLoadingLayers(false);
    }
  };

  useEffect(() => {
    fetchUploadedLayers();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!layerName) {
        setLayerName(file.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const openAttributeModal = (layer: UploadedLayer) => {
    setEditingLayer(layer);
    const attrs = layer.spatialAttributes || {};
    setEditSpatialAttrs({
      code: attrs.code || spatialCode,
      nama_kabupaten: attrs.nama_kabupaten || spatialKabupaten,
      nama_kecamatan: attrs.nama_kecamatan || spatialKecamatan,
      nama_desa: attrs.nama_desa || spatialDesa,
      populasi_terpapar_longsor: attrs.populasi_terpapar_longsor ?? spatialPopLongsor,
      populasi_terpapar_banjir: attrs.populasi_terpapar_banjir ?? spatialPopBanjir,
      populasi_terpapar_kebakaran: attrs.populasi_terpapar_kebakaran ?? spatialPopKebakaran,
      populasi_terpapar_gempa: attrs.populasi_terpapar_gempa ?? spatialPopGempa,
      total_populasi: attrs.total_populasi ?? spatialTotalPop,
      luas_wilayah_ha: attrs.luas_wilayah_ha ?? spatialAreaHa,
    });
  };

  const handleSaveLayerAttributes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLayer) return;

    setIsSavingAttrs(true);
    try {
      const res = await fetch('/api/update-layer-attributes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          layerId: editingLayer.id,
          spatialAttributes: editSpatialAttrs,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setUploadMessage({
          type: 'error',
          text: 'Penyimpanan layer permanen hanya tersedia di server Node lokal (`npm run dev`). Pada hosting Vercel serverless, gunakan fitur "Geometri Saya" di peta utama untuk preview GeoJSON.',
        });
        return;
      }

      if (res.ok) {
        setUploadMessage({ type: 'success', text: `Atribut spasial untuk dataset "${editingLayer.name}" berhasil diperbarui & disinkronkan ke peta!` });
        setEditingLayer(null);
        fetchUploadedLayers();
        if (onDataUploaded) onDataUploaded();
      } else {
        const err = await res.json();
        setUploadMessage({ type: 'error', text: err.error || 'Gagal memperbarui atribut.' });
      }
    } catch (err: any) {
      setUploadMessage({ type: 'error', text: `Terjadi kesalahan: ${err.message}` });
    } finally {
      setIsSavingAttrs(false);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadMessage({ type: 'error', text: 'Silakan pilih berkas Raster GeoTIFF (.tif/.tiff), GeoJSON, atau CSV terlebih dahulu.' });
      return;
    }

    setIsUploading(true);
    setUploadMessage(null);

    try {
      const fileNameLower = selectedFile.name.toLowerCase();
      const isTif = fileNameLower.endsWith('.tif') || fileNameLower.endsWith('.tiff');
      const isGeoJson = fileNameLower.endsWith('.geojson') || fileNameLower.endsWith('.json');
      const fileType = isTif ? 'geotiff' : (isGeoJson ? 'geojson' : 'csv');

      const spatialAttributes = targetCategory === 'admin_boundary' ? {
        code: spatialCode,
        nama_kabupaten: spatialKabupaten,
        nama_kecamatan: spatialKecamatan,
        nama_desa: spatialDesa,
        populasi_terpapar_longsor: Number(spatialPopLongsor) || 0,
        populasi_terpapar_banjir: Number(spatialPopBanjir) || 0,
        populasi_terpapar_kebakaran: Number(spatialPopKebakaran) || 0,
        populasi_terpapar_gempa: Number(spatialPopGempa) || 0,
        total_populasi: Number(spatialTotalPop) || 0,
        luas_wilayah_ha: Number(spatialAreaHa) || 0,
      } : undefined;

      const fileText = await selectedFile.text();
      const payload = {
        filename: selectedFile.name,
        layerName: layerName || selectedFile.name,
        category: targetCategory,
        description,
        fileType,
        fileContent: fileText,
        spatialAttributes,
      };

      const res = await fetch('/api/upload-layer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setUploadMessage({
          type: 'error',
          text: 'Upload layer permanen membutuhkan server Node lokal (`npm run dev`). Di mode Vercel serverless, gunakan menu "Geometri Saya" di peta utama untuk preview GeoJSON.',
        });
        return;
      }

      if (res.ok) {
        const result = await res.json();
        const rowStr = result.layer.rowCount === 'Raster Grid' ? 'Raster Overlay' : `${result.layer.rowCount} record`;
        setUploadMessage({ type: 'success', text: `Berhasil meng-upload dataset "${result.layer.name}" (${rowStr}) dengan atribut spasial sistem!` });
        setSelectedFile(null);
        setLayerName('');
        setDescription('');
        fetchUploadedLayers();
        if (onDataUploaded) onDataUploaded();
      } else {
        const errData = await res.json();
        setUploadMessage({ type: 'error', text: errData.error || 'Gagal mengunggah berkas.' });
      }
    } catch (err: any) {
      setUploadMessage({ type: 'error', text: `Terjadi kesalahan: ${err.message}` });
    } finally {
      setIsUploading(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingManual(true);
    setUploadMessage(null);

    try {
      let csvContent = '';
      let layerTitle = '';

      if (targetCategory === 'admin_boundary') {
        layerTitle = `Batas Administrasi: ${adminName}`;
        csvContent = `code,name,province,total_area_ha,population,luas_risiko_tinggi_ha,luas_risiko_sedang_ha,luas_risiko_rendah_ha\n${adminCode},${adminName},${adminProvince},${adminTotalArea},${adminPopulation},${adminRiskHigh},${adminRiskMed},${adminRiskLow}`;
      } else if (targetCategory === 'pola_ruang') {
        layerTitle = `Pola Ruang: ${polaName}`;
        csvContent = `id_pola_ruang,kode_zona,nama_zona,kategori_utama,kabupaten_kota,luas_ha,ketentuan_kkpr,color\nPR-${Date.now()},${polaCode},${polaName},${polaCategory},${polaDistrict},${polaArea},${polaKkpr},${polaColor}`;
      } else if (targetCategory === 'kelas_bahaya') {
        layerTitle = `Kelas Bahaya: ${hazardZoneName}`;
        csvContent = `hazard_type,zone_name,kelas_bahaya,score,area_ha,district,lat,lng\n${hazardType},${hazardZoneName},${hazardClass},${hazardScore},${hazardArea},${hazardDistrict},${hazardLat},${hazardLng}`;
      } else if (targetCategory === 'indeks_bahaya') {
        layerTitle = `Indeks Bahaya: ${indexDistrict} (${indexHazardType})`;
        csvContent = `hazard_type,district,index_score,risk_category,vulnerability_level,lat,lng\n${indexHazardType},${indexDistrict},${indexScore},${indexCategory},${indexVulnerability},${indexLat},${indexLng}`;
      } else if (targetCategory === 'incidents') {
        layerTitle = `Kejadian Bencana: ${incidentTitle}`;
        csvContent = `id,name,hazard,district,year,impact,lat,lng\nINC-${Date.now()},${incidentTitle},${incidentHazard},${incidentDistrict},${incidentYear},${incidentImpact},${incidentLat},${incidentLng}`;
      } else if (targetCategory === 'facilities') {
        layerTitle = `Fasilitas: ${facilityName}`;
        csvContent = `id,name,category,sub_type,district,capacity,contact,lat,lng\nFAC-${Date.now()},${facilityName},${facilityCategory},${facilitySubType},${facilityDistrict},${facilityCapacity},${facilityContact},${facilityLat},${facilityLng}`;
      }

      const filename = `manual_update_${targetCategory}_${Date.now()}.csv`;

      const payload = {
        filename,
        layerName: layerTitle,
        category: targetCategory,
        description: `Pembaruan data manual kategori ${CATEGORY_LABELS[targetCategory].name}`,
        fileType: 'csv',
        fileContent: csvContent,
      };

      const res = await fetch('/api/upload-layer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setUploadMessage({
          type: 'error',
          text: 'Simpan data manual ke disk hanya tersedia saat menjalankan server Node lokal (`npm run dev`).',
        });
        return;
      }

      if (res.ok) {
        setUploadMessage({ type: 'success', text: `Berhasil menyimpan pembaruan data "${layerTitle}" (${CATEGORY_LABELS[targetCategory].name}) dan disinkronkan ke peta frontend.` });
        fetchUploadedLayers();
        if (onDataUploaded) onDataUploaded();
      } else {
        const errData = await res.json();
        setUploadMessage({ type: 'error', text: errData.error || 'Gagal menyimpan pembaruan data.' });
      }
    } catch (err: any) {
      setUploadMessage({ type: 'error', text: `Terjadi kesalahan: ${err.message}` });
    } finally {
      setIsSavingManual(false);
    }
  };

  const handleDeleteLayer = async (layerId: string, layerNameStr: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus layer dataset "${layerNameStr}" dari peta dan server?`)) return;

    try {
      const res = await fetch('/api/delete-layer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: layerId }),
      });

      if (res.ok) {
        setUploadMessage({ type: 'success', text: `Layer "${layerNameStr}" berhasil dihapus dari frontend & server.` });
        fetchUploadedLayers();
        if (onDataUploaded) onDataUploaded();
      }
    } catch (err) {
      console.error('Failed to delete layer:', err);
    }
  };

  const handleDeleteAllLayers = async () => {
    if (!confirm('PERINGATAN: Apakah Anda yakin ingin menghapus SEMUA data pembaruan terunggah dari server dan mengosongkan layer kustom frontend?')) return;

    setIsDeletingAll(true);
    try {
      const res = await fetch('/api/delete-all-layers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.ok) {
        setUploadMessage({ type: 'success', text: 'Semua data pembaruan terunggah telah berhasil dihapus dari server dan frontend.' });
        fetchUploadedLayers();
        if (onDataUploaded) onDataUploaded();
      }
    } catch (err) {
      console.error('Failed to delete all layers:', err);
    } finally {
      setIsDeletingAll(false);
    }
  };

  const downloadSampleCsv = (category: CategoryType) => {
    let filename = '';
    let content = '';

    switch (category) {
      case 'admin_boundary':
        filename = 'SHP_Batas_Administrasi_Sample.csv';
        content = 'code,name,province,total_area_ha,population,luas_risiko_tinggi_ha,luas_risiko_sedang_ha,luas_risiko_rendah_ha\n330401,Kecamatan Banjarmangu,Jawa Tengah,5380,52000,1703,2100,1577\n330402,Kecamatan Banjarnegara,Jawa Tengah,2620,68000,750,1100,770\n330403,Kecamatan Batur,Jawa Tengah,4780,38000,1950,1800,1030';
        break;
      case 'pola_ruang':
        filename = 'Pola_Ruang_RTRW_Sample.csv';
        content = 'id_pola_ruang,kode_zona,nama_zona,kategori_utama,kabupaten_kota,luas_ha,ketentuan_kkpr,color\nPR-3304-01,HL,Hutan Lindung Wanayasa,Kawasan Lindung,Kabupaten Banjarnegara,2471,Dilarang Alih Fungsi / Wajib Konservasi,#15803d\nPR-3304-02,SS,Sempadan Sungai Serayu,Kawasan Lindung,Kabupaten Banjarnegara,2509,Bebas Bangunan Permanen (15-30m),#0891b2';
        break;
      case 'kelas_bahaya':
        filename = 'Kelas_Bahaya_Sample.csv';
        content = 'hazard_type,zone_name,kelas_bahaya,score,area_ha,district,lat,lng\nflood,Zona Bahaya Banjir DAS Serayu,Tinggi,3,1580,Kecamatan Sigaluh,-7.3920,109.7350\nlandslide,Zona Bahaya Longsor Wanayasa,Tinggi,3,2400,Kecamatan Wanayasa,-7.2579,109.9158\nflashflood,Zona Banjir Bandang Hulu,Sedang,2,890,Kecamatan Bawang,-7.4125,109.6234';
        break;
      case 'indeks_bahaya':
        filename = 'Indeks_Bahaya_Sample.csv';
        content = 'hazard_type,district,index_score,risk_category,vulnerability_level,lat,lng\nflood,Kecamatan Sigaluh,88.5,Sangat Tinggi,Kritis,-7.3920,109.7350\nlandslide,Kecamatan Wanayasa,92.1,Sangat Tinggi,Kritis,-7.2579,109.9158\nearthquake,Kecamatan Batur,64.2,Sedang,Moderat,-7.2150,109.7890';
        break;
      case 'incidents':
        filename = 'Titik_Kejadian_Bencana_Sample.csv';
        content = 'id,name,hazard,district,year,impact,lat,lng\nINC-2024-01,Banjir Luapan Serayu Sigaluh,flood,Kecamatan Sigaluh,2024,50 Jiwa Mengungsi & 5 Rumah Terdampak,-7.3920,109.7350\nINC-2024-02,Longsor Lereng Wanayasa,landslide,Kecamatan Wanayasa,2024,Akses Jalan Desa Tertutup Material Longsor,-7.2579,109.9158\nINC-2024-03,Banjir Bandang Hulu Kali Sapi,flashflood,Kecamatan Bawang,2024,Bronjong Tanggul Tergerus Arus,-7.4125,109.6234';
        break;
      case 'facilities':
        filename = 'Sample_Format_Fasilitas_Kritis_dan_Umum.csv';
        content = 'id,name,category,sub_type,district,capacity,contact,lat,lng\nFAC-BNJ-001,RSUD Hj. Anna Lasmanah,kritis,Rumah Sakit,Kecamatan Banjarnegara,Kapasitas 280 Bed,(0286) 591464,-7.3985,109.6962\nFAC-BNJ-002,Mako BPBD Banjarnegara,kritis,Posko BPBD,Kecamatan Banjarnegara,Pusdalops 24/7,(0286) 592881,-7.4012,109.6895\nFAC-BNJ-008,GOR Bambu Runcing,umum,Gedung Olahraga,Kecamatan Banjarnegara,Kapasitas 1500 Pengungsi,0813-9123-4567,-7.3912,109.6915';
        break;
    }

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-screen w-screen overflow-y-auto bg-slate-50 text-slate-800 flex flex-col font-sans scroll-smooth">
      {/* Top Admin Bar Navigation */}
      <header className="bg-white/95 border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              Dashboard Super Admin - Radar Bencana
            </h1>
            <p className="text-[11px] text-slate-500 font-mono">
              Pembaruan &amp; Manajemen Data GIS: SHP Administrasi, Pola Ruang, Kelas/Indeks Bahaya, Titik Bencana, Fasilitas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onBackToMap}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 rounded-xl text-xs font-semibold transition-all group cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-600 group-hover:-translate-x-0.5 transition-transform" />
            <span>Kembali ke Peta Utama</span>
          </button>

          <span className="text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl font-bold">
            Status: Super Admin Aktif
          </span>
          {onLogout && (
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              title="Keluar dari akun admin"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-8 pb-20">
        
        {/* SECTION 1: PEMILIHAN KATEGORI DATA UNTUK DIPERBAHARUI */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-tr from-emerald-500 to-amber-500 rounded-xl text-white font-bold shadow-xs">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Modul Pembaruan Data Sistem GIS (6 Kategori Utama)</h2>
                <p className="text-xs text-slate-500 font-mono">
                  Pilih jenis layer/data yang ingin diperbaharui atau diunggah agar disinkronkan secara langsung ke peta frontend
                </p>
              </div>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex bg-slate-100 p-1 border border-slate-200 rounded-xl text-xs font-mono font-bold">
              <button
                onClick={() => setActiveUploadTab('file')}
                className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                  activeUploadTab === 'file'
                    ? 'bg-white text-emerald-800 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>1. Fitur Upload Berkas Spatial (.tif, .geojson, .csv) &amp; Kelola Dataset</span>
              </button>
              <button
                onClick={() => setActiveUploadTab('manual')}
                className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                  activeUploadTab === 'manual'
                    ? 'bg-white text-emerald-800 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>2. Form Input Langsung (Dinamis Atribut)</span>
              </button>
            </div>
          </div>

          {/* Selector 6 Kategori Data */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 font-mono uppercase tracking-wider">
              Pilih Target Kategori Data Yang Akan Diperbaharui:
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {(Object.keys(CATEGORY_LABELS) as CategoryType[]).map((catKey) => {
                const cat = CATEGORY_LABELS[catKey];
                const Icon = cat.icon;
                const isSelected = targetCategory === catKey;

                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => {
                      setTargetCategory(catKey);
                      setActiveGuideTab(catKey);
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between space-y-2 cursor-pointer ${
                      isSelected
                        ? `${cat.color} border-2 shadow-sm scale-[1.02]`
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5" />
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{cat.name}</div>
                      <div className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">{cat.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {uploadMessage && (
            <div
              className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-mono ${
                uploadMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {uploadMessage.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{uploadMessage.text}</span>
            </div>
          )}

          {/* TAB 1: FORM INPUT PEMBARUAN DATA MANUAL LANGSUNG (DINAMIS SAMA DENGAN FORMAT PANDUAN ATRIBUT) */}
          {activeUploadTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-5 bg-slate-50 p-5 border border-slate-200 rounded-2xl shadow-xs">
              <div className="text-xs font-mono text-emerald-800 font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>Form Input Langsung - Atribut Spasial Kategori: {CATEGORY_LABELS[targetCategory].name}</span>
              </div>

              {/* DYNAMIC FORM FIELDS BASED ON SELECTED CATEGORY */}

              {/* CATEGORY 1: SHP ADMINISTRASI */}
              {targetCategory === 'admin_boundary' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kabupaten / Kota (name) *
                      </label>
                      <select
                        value={adminName}
                        onChange={(e) => setAdminName(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 font-sans font-bold shadow-xs"
                      >
                        <option value="Kecamatan Banjarnegara">Kecamatan Banjarnegara</option>
                        <option value="Kecamatan Banjarmangu">Kecamatan Banjarmangu</option>
                        <option value="Kecamatan Batur">Kecamatan Batur</option>
                        <option value="Kecamatan Wanayasa">Kecamatan Wanayasa</option>
                        <option value="Kecamatan Karangkobar">Kecamatan Karangkobar</option>
                        <option value="Kecamatan Sigaluh">Kecamatan Sigaluh</option>
                        <option value="Kecamatan Bawang">Kecamatan Bawang</option>
                        <option value="Kabupaten Banjarnegara">Kabupaten Banjarnegara</option>
                      </select>
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `name`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kode Administrasi (code)
                      </label>
                      <input
                        type="text"
                        value={adminCode}
                        onChange={(e) => setAdminCode(e.target.value)}
                        placeholder="330402"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 shadow-xs"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `code`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Provinsi (province)
                      </label>
                      <input
                        type="text"
                        value={adminProvince}
                        onChange={(e) => setAdminProvince(e.target.value)}
                        placeholder="Jawa Tengah"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-sans focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 shadow-xs"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `province`</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1 font-mono uppercase">
                        Total Luas (total_area_ha)
                      </label>
                      <input
                        type="number"
                        value={adminTotalArea}
                        onChange={(e) => setAdminTotalArea(e.target.value)}
                        placeholder="298620"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Satuan: Hektar</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1 font-mono uppercase">
                        Populasi (population)
                      </label>
                      <input
                        type="number"
                        value={adminPopulation}
                        onChange={(e) => setAdminPopulation(e.target.value)}
                        placeholder="5427068"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Jumlah Penduduk</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1 font-mono uppercase">
                        Risiko Tinggi (Ha)
                      </label>
                      <input
                        type="number"
                        value={adminRiskHigh}
                        onChange={(e) => setAdminRiskHigh(e.target.value)}
                        placeholder="104500"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-rose-300 font-mono focus:outline-none focus:border-rose-500"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">`luas_risiko_tinggi_ha`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1 font-mono uppercase">
                        Risiko Sedang (Ha)
                      </label>
                      <input
                        type="number"
                        value={adminRiskMed}
                        onChange={(e) => setAdminRiskMed(e.target.value)}
                        placeholder="119400"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-500"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">`luas_risiko_sedang_ha`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1 font-mono uppercase">
                        Risiko Rendah (Ha)
                      </label>
                      <input
                        type="number"
                        value={adminRiskLow}
                        onChange={(e) => setAdminRiskLow(e.target.value)}
                        placeholder="74720"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-emerald-300 font-mono focus:outline-none focus:border-emerald-500"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">`luas_risiko_rendah_ha`</span>
                    </div>
                  </div>
                </div>
              )}

              {/* CATEGORY 2: POLA RUANG RTRW */}
              {targetCategory === 'pola_ruang' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Nama Zona Kawasan (nama_zona) *
                      </label>
                      <input
                        type="text"
                        required
                        value={polaName}
                        onChange={(e) => setPolaName(e.target.value)}
                        placeholder="Contoh: Hutan Lindung Wanayasa"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 font-sans shadow-xs"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `nama_zona`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kode Zona RTRW (kode_zona)
                      </label>
                      <select
                        value={polaCode}
                        onChange={(e) => setPolaCode(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-teal-700 font-mono font-bold focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-xs"
                      >
                        <option value="HL">HL - Hutan Lindung</option>
                        <option value="KPU">KPU - Pemukiman Urban / Kepadatan Tinggi</option>
                        <option value="KPI">KPI - Kawasan Peruntukan Industri</option>
                        <option value="KPB">KPB - Kawasan Pertanian Budidaya</option>
                        <option value="HPT">HPT - Hutan Produksi Terbatas</option>
                      </select>
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `kode_zona`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kategori Utama (kategori_utama)
                      </label>
                      <select
                        value={polaCategory}
                        onChange={(e) => setPolaCategory(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 font-sans shadow-xs"
                      >
                        <option value="Kawasan Lindung">Kawasan Lindung</option>
                        <option value="Kawasan Budidaya">Kawasan Budidaya</option>
                      </select>
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `kategori_utama`</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kabupaten / Lokasi (kabupaten_kota)
                      </label>
                      <select
                        value={polaDistrict}
                        onChange={(e) => setPolaDistrict(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 font-sans shadow-xs"
                      >
                        <option value="Kabupaten Banjarnegara">Kabupaten Banjarnegara</option>
                        <option value="Kecamatan Wanayasa">Kecamatan Wanayasa</option>
                        <option value="Kecamatan Batur">Kecamatan Batur</option>
                        <option value="Kecamatan Sigaluh">Kecamatan Sigaluh</option>
                        <option value="Kecamatan Banjarmangu">Kecamatan Banjarmangu</option>
                        <option value="Kecamatan Banjarnegara">Kecamatan Banjarnegara</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Luas Area (luas_ha)
                      </label>
                      <input
                        type="number"
                        value={polaArea}
                        onChange={(e) => setPolaArea(e.target.value)}
                        placeholder="1250"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-xs"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Satuan Hektar</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Ketentuan KKPR (ketentuan_kkpr)
                      </label>
                      <select
                        value={polaKkpr}
                        onChange={(e) => setPolaKkpr(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 font-sans shadow-xs"
                      >
                        <option value="Dilarang Komersial">Dilarang Komersial</option>
                        <option value="Wajib K3 & Drainase">Wajib K3 &amp; Drainase</option>
                        <option value="Izin Terbatas BPBD">Izin Terbatas BPBD</option>
                        <option value="Kawasan Bebas Bangunan">Kawasan Bebas Bangunan</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Warna Simbol Pola Ruang (color)
                      </label>
                      <select
                        value={polaColor}
                        onChange={(e) => setPolaColor(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 font-mono shadow-xs"
                      >
                        <option value="#16a34a">#16a34a - Hijau Lindung</option>
                        <option value="#eab308">#eab308 - Kuning Pemukiman</option>
                        <option value="#0284c7">#0284c7 - Biru Perairan</option>
                        <option value="#64748b">#64748b - Abu Industri</option>
                        <option value="#dc2626">#dc2626 - Merah Bahaya</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* CATEGORY 3: KELAS BAHAYA */}
              {targetCategory === 'kelas_bahaya' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Nama Zona Bahaya (zone_name) *
                      </label>
                      <input
                        type="text"
                        required
                        value={hazardZoneName}
                        onChange={(e) => setHazardZoneName(e.target.value)}
                        placeholder="Contoh: Zona Bahaya Longsor Wanayasa"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 font-sans shadow-xs"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `zone_name`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Jenis Bahaya (hazard_type)
                      </label>
                      <select
                        value={hazardType}
                        onChange={(e) => setHazardType(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-amber-700 font-mono font-bold focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 shadow-xs"
                      >
                        <option value="landslide">Tanah Longsor (landslide)</option>
                        <option value="flood">Banjir Genangan (flood)</option>
                        <option value="flashflood">Banjir Bandang (flashflood)</option>
                        <option value="earthquake">Gempa Bumi (earthquake)</option>
                        <option value="liquefaction">Likuifaksi (liquefaction)</option>
                      </select>
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `hazard_type`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kelas Bahaya (kelas_bahaya)
                      </label>
                      <select
                        value={hazardClass}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHazardClass(val);
                          if (val === 'Tinggi') setHazardScore('3');
                          else if (val === 'Sedang') setHazardScore('2');
                          else setHazardScore('1');
                        }}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 font-sans shadow-xs"
                      >
                        <option value="Tinggi">Tinggi (Skor 3)</option>
                        <option value="Sedang">Sedang (Skor 2)</option>
                        <option value="Rendah">Rendah (Skor 1)</option>
                      </select>
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `kelas_bahaya` &amp; `score`</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kabupaten / Wilayah (district)
                      </label>
                      <select
                        value={hazardDistrict}
                        onChange={(e) => setHazardDistrict(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 font-sans shadow-xs"
                      >
                        <option value="Kecamatan Wanayasa">Kecamatan Wanayasa</option>
                        <option value="Kecamatan Batur">Kecamatan Batur</option>
                        <option value="Kecamatan Karangkobar">Kecamatan Karangkobar</option>
                        <option value="Kecamatan Sigaluh">Kecamatan Sigaluh</option>
                        <option value="Kecamatan Banjarnegara">Kecamatan Banjarnegara</option>
                        <option value="Kabupaten Banjarnegara">Kabupaten Banjarnegara</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Luas Area Bahaya (area_ha)
                      </label>
                      <input
                        type="number"
                        value={hazardArea}
                        onChange={(e) => setHazardArea(e.target.value)}
                        placeholder="1500"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 shadow-xs"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Satuan Hektar</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Latitude / Y (lat)
                      </label>
                      <input
                        type="text"
                        value={hazardLat}
                        onChange={(e) => setHazardLat(e.target.value)}
                        placeholder="-7.2579"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 shadow-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Longitude / X (lng)
                      </label>
                      <input
                        type="text"
                        value={hazardLng}
                        onChange={(e) => setHazardLng(e.target.value)}
                        placeholder="109.9158"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 shadow-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* CATEGORY 4: INDEKS BAHAYA */}
              {targetCategory === 'indeks_bahaya' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kabupaten / Wilayah (district) *
                      </label>
                      <select
                        value={indexDistrict}
                        onChange={(e) => setIndexDistrict(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 font-sans font-bold shadow-xs"
                      >
                        <option value="Kecamatan Batur">Kecamatan Batur</option>
                        <option value="Kecamatan Wanayasa">Kecamatan Wanayasa</option>
                        <option value="Kecamatan Karangkobar">Kecamatan Karangkobar</option>
                        <option value="Kecamatan Sigaluh">Kecamatan Sigaluh</option>
                        <option value="Kecamatan Banjarnegara">Kecamatan Banjarnegara</option>
                        <option value="Kabupaten Banjarnegara">Kabupaten Banjarnegara</option>
                      </select>
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `district`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Jenis Bahaya (hazard_type)
                      </label>
                      <select
                        value={indexHazardType}
                        onChange={(e) => setIndexHazardType(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-orange-700 font-mono font-bold focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 shadow-xs"
                      >
                        <option value="landslide">Tanah Longsor (landslide)</option>
                        <option value="flood">Banjir Genangan (flood)</option>
                        <option value="flashflood">Banjir Bandang (flashflood)</option>
                        <option value="earthquake">Gempa Bumi (earthquake)</option>
                        <option value="liquefaction">Likuifaksi (liquefaction)</option>
                      </select>
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `hazard_type`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Nilai Skor Indeks (index_score)
                      </label>
                      <input
                        type="text"
                        value={indexScore}
                        onChange={(e) => setIndexScore(e.target.value)}
                        placeholder="88.5"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-orange-700 font-mono font-bold focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 shadow-xs"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Rentang Skor: 0.0 - 100.0</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kategori Risiko (risk_category)
                      </label>
                      <select
                        value={indexCategory}
                        onChange={(e) => setIndexCategory(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 font-sans shadow-xs"
                      >
                        <option value="Sangat Tinggi">Sangat Tinggi</option>
                        <option value="Tinggi">Tinggi</option>
                        <option value="Sedang">Sedang</option>
                        <option value="Rendah">Rendah</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Tingkat Kerentanan (vulnerability_level)
                      </label>
                      <select
                        value={indexVulnerability}
                        onChange={(e) => setIndexVulnerability(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 font-sans shadow-xs"
                      >
                        <option value="Kritis">Kritis</option>
                        <option value="Tinggi">Tinggi</option>
                        <option value="Moderat">Moderat</option>
                        <option value="Rendah">Rendah</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Latitude / Y (lat)
                      </label>
                      <input
                        type="text"
                        value={indexLat}
                        onChange={(e) => setIndexLat(e.target.value)}
                        placeholder="-7.2150"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 shadow-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Longitude / X (lng)
                      </label>
                      <input
                        type="text"
                        value={indexLng}
                        onChange={(e) => setIndexLng(e.target.value)}
                        placeholder="109.7890"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 shadow-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* CATEGORY 5: TITIK BENCANA */}
              {targetCategory === 'incidents' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Nama / Judul Kejadian (name) *
                      </label>
                      <input
                        type="text"
                        required
                        value={incidentTitle}
                        onChange={(e) => setIncidentTitle(e.target.value)}
                        placeholder="Contoh: Banjir Luapan Serayu Sigaluh"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 font-sans shadow-xs"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `name`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Jenis Bencana (hazard)
                      </label>
                      <select
                        value={incidentHazard}
                        onChange={(e) => setIncidentHazard(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-rose-700 font-mono font-bold focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 shadow-xs"
                      >
                        <option value="landslide">Tanah Longsor (landslide)</option>
                        <option value="flood">Banjir Genangan (flood)</option>
                        <option value="flashflood">Banjir Bandang (flashflood)</option>
                        <option value="earthquake">Gempa Bumi (earthquake)</option>
                        <option value="liquefaction">Likuifaksi (liquefaction)</option>
                      </select>
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `hazard`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kabupaten / Wilayah (district)
                      </label>
                      <select
                        value={incidentDistrict}
                        onChange={(e) => setIncidentDistrict(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 font-sans shadow-xs"
                      >
                        <option value="Kecamatan Sigaluh">Kecamatan Sigaluh</option>
                        <option value="Kecamatan Wanayasa">Kecamatan Wanayasa</option>
                        <option value="Kecamatan Batur">Kecamatan Batur</option>
                        <option value="Kecamatan Banjarnegara">Kecamatan Banjarnegara</option>
                        <option value="Kecamatan Bawang">Kecamatan Bawang</option>
                        <option value="Kabupaten Banjarnegara">Kabupaten Banjarnegara</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Tahun Kejadian (year)
                      </label>
                      <select
                        value={incidentYear}
                        onChange={(e) => setIncidentYear(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 shadow-xs"
                      >
                        <option value="2026">2026</option>
                        <option value="2025">2025</option>
                        <option value="2024">2024</option>
                        <option value="2023">2023</option>
                        <option value="2022">2022</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Rincian Dampak &amp; Korban (impact)
                      </label>
                      <input
                        type="text"
                        value={incidentImpact}
                        onChange={(e) => setIncidentImpact(e.target.value)}
                        placeholder="50 Jiwa Mengungsi & 5 Rumah Terdampak"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 font-sans shadow-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-1 font-mono uppercase">
                          Lat
                        </label>
                        <input
                          type="text"
                          value={incidentLat}
                          onChange={(e) => setIncidentLat(e.target.value)}
                          placeholder="-7.3920"
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 shadow-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-1 font-mono uppercase">
                          Lng
                        </label>
                        <input
                          type="text"
                          value={incidentLng}
                          onChange={(e) => setIncidentLng(e.target.value)}
                          placeholder="109.7350"
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 shadow-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* CATEGORY 6: FASILITAS (KRITIS & UMUM) */}
              {targetCategory === 'facilities' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Nama Fasilitas / Gedung (name) *
                      </label>
                      <input
                        type="text"
                        required
                        value={facilityName}
                        onChange={(e) => setFacilityName(e.target.value)}
                        placeholder="Contoh: RSUD Hj. Anna Lasmanah / GOR Bambu Runcing"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 font-sans shadow-xs"
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `name`</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kategori Utama (category) *
                      </label>
                      <select
                        value={facilityCategory}
                        onChange={(e) => {
                          const newCat = e.target.value;
                          setFacilityCategory(newCat);
                          if (newCat === 'kritis') {
                            setFacilitySubType('Rumah Sakit');
                          } else {
                            setFacilitySubType('Sekolah / Pengungsian');
                          }
                        }}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-sky-700 font-mono font-bold focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 shadow-xs"
                      >
                        <option value="kritis">kritis — Fasilitas Kritis / Infrastruktur Vital</option>
                        <option value="umum">umum — Fasilitas Umum / Fasum &amp; Fasos (Shelter)</option>
                      </select>
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `category` (`kritis` / `umum`)</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Sub Jenis Fasilitas (sub_type) *
                      </label>
                      <select
                        value={facilitySubType}
                        onChange={(e) => setFacilitySubType(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 font-sans shadow-xs"
                      >
                        {facilityCategory === 'kritis' ? (
                          <>
                            <option value="Rumah Sakit">Rumah Sakit / Faskes Siaga</option>
                            <option value="Posko BPBD">Posko BPBD / Tagana</option>
                            <option value="Pemadam">Posko Pemadam Kebakaran (Damkar)</option>
                            <option value="Polisi">Kantor Polisi / Koramil / TNI</option>
                          </>
                        ) : (
                          <>
                            <option value="Sekolah / Pengungsian">Sekolah / Tempat Pengungsian</option>
                            <option value="Tempat Ibadah">Tempat Ibadah / Masjid / Gereja</option>
                            <option value="Pasar / Logistik">Pasar &amp; Depo Logistik Pangan</option>
                            <option value="Gedung Olahraga">Gedung Olahraga / GOR / Hall</option>
                          </>
                        )}
                      </select>
                      <span className="text-[10px] text-slate-500 font-mono">Atribut: `sub_type`</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kabupaten / Wilayah (district)
                      </label>
                      <select
                        value={facilityDistrict}
                        onChange={(e) => setFacilityDistrict(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 font-sans shadow-xs"
                      >
                        <option value="Kecamatan Banjarnegara">Kecamatan Banjarnegara</option>
                        <option value="Kecamatan Bawang">Kecamatan Bawang</option>
                        <option value="Kecamatan Karangkobar">Kecamatan Karangkobar</option>
                        <option value="Kecamatan Batur">Kecamatan Batur</option>
                        <option value="Kecamatan Wanayasa">Kecamatan Wanayasa</option>
                        <option value="Kabupaten Banjarnegara">Kabupaten Banjarnegara</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Daya Tampung / Bed (capacity)
                      </label>
                      <input
                        type="text"
                        value={facilityCapacity}
                        onChange={(e) => setFacilityCapacity(e.target.value)}
                        placeholder="Kapasitas 450 Bed"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 font-sans shadow-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 font-mono uppercase">
                        Kontak Emergency / PIC (contact)
                      </label>
                      <input
                        type="text"
                        value={facilityContact}
                        onChange={(e) => setFacilityContact(e.target.value)}
                        placeholder="0811-2001-113"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 shadow-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-1 font-mono uppercase">
                          Lat
                        </label>
                        <input
                          type="text"
                          value={facilityLat}
                          onChange={(e) => setFacilityLat(e.target.value)}
                          placeholder="-7.3985"
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 shadow-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-1 font-mono uppercase">
                          Lng
                        </label>
                        <input
                          type="text"
                          value={facilityLng}
                          onChange={(e) => setFacilityLng(e.target.value)}
                          placeholder="109.6962"
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 shadow-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingManual}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isSavingManual ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Menyimpan Pembaruan...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Simpan &amp; Tampilkan di Peta Frontend</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: UPLOAD BERKAS CSV / GEOJSON */}
          {activeUploadTab === 'file' && (
            <form onSubmit={handleUploadSubmit} className="space-y-5 bg-slate-50 p-5 border border-slate-200 rounded-2xl shadow-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2 font-mono uppercase">
                    Nama Layer / Judul Dataset *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={`Contoh: Dataset ${CATEGORY_LABELS[targetCategory].name} Terbaru`}
                    value={layerName}
                    onChange={(e) => setLayerName(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 font-mono shadow-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2 font-mono uppercase">
                    Deskripsi Singkat (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Pembaruan resmi instansi terkait bulan Juli 2025"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 font-mono shadow-xs"
                  />
                </div>
              </div>

              {/* File Dropzone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 font-mono uppercase">
                  Pilih Berkas Spatial Raster GeoTIFF (.tif, .tiff), GeoJSON, atau CSV untuk {CATEGORY_LABELS[targetCategory].name}
                </label>
                <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 text-center bg-white hover:bg-emerald-50/20 transition-all cursor-pointer group shadow-xs">
                  <input
                    type="file"
                    accept=".tif,.tiff,.geojson,.json,.csv"
                    onChange={handleFileChange}
                    className="hidden"
                    id="admin-file-upload"
                  />
                  <label htmlFor="admin-file-upload" className="cursor-pointer block space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 group-hover:border-emerald-500 flex items-center justify-center mx-auto transition-colors shadow-xs">
                      <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      {selectedFile ? (
                        <div className="text-emerald-700 font-bold font-mono text-sm">
                          Terpilih: {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
                        </div>
                      ) : (
                        <>
                          <div className="text-xs font-bold text-slate-800">
                            Klik untuk memilih atau seret file Raster GeoTIFF (.tif / .tiff), GeoJSON, atau CSV ke sini
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono mt-1">
                            Format Utama: GeoTIFF Raster (.tif, .tiff), GeoJSON (.geojson), CSV (.csv) (Maksimal 20MB)
                          </div>
                        </>
                      )}
                    </div>
                  </label>
                </div>
              </div>

              {/* Panel Input Field Atribut Spasial Administrasi (Format Sistem) */}
              {targetCategory === 'admin_boundary' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <h3 className="text-xs font-bold text-slate-800 font-mono uppercase">
                        Input Field Atribut Spasial Administrasi (Format Sistem)
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Format Atribut Otomatis Disinkronkan ke Frontend
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 font-mono">
                    Isi atau sesuaikan field atribut spasial administrasi di bawah ini agar data hasil upload langsung disinkronkan dan ditampilkan secara lengkap pada kartu informasi &amp; popup peta frontend.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 font-mono text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-emerald-700 mb-1">
                        Code / ID Wilayah *
                      </label>
                      <input
                        type="text"
                        value={spatialCode}
                        onChange={(e) => setSpatialCode(e.target.value)}
                        placeholder="3304.010.001"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Nama Kabupaten / Kota *
                      </label>
                      <input
                        type="text"
                        value={spatialKabupaten}
                        onChange={(e) => setSpatialKabupaten(e.target.value)}
                        placeholder="Kabupaten Banjarnegara"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Nama Kecamatan *
                      </label>
                      <input
                        type="text"
                        value={spatialKecamatan}
                        onChange={(e) => setSpatialKecamatan(e.target.value)}
                        placeholder="Kecamatan Banjarnegara"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Nama Desa / Kelurahan *
                      </label>
                      <input
                        type="text"
                        value={spatialDesa}
                        onChange={(e) => setSpatialDesa(e.target.value)}
                        placeholder="Desa Kutabanjarnegara"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-amber-700 mb-1">
                        Populasi Terpapar Longsor (Jiwa)
                      </label>
                      <input
                        type="number"
                        value={spatialPopLongsor}
                        onChange={(e) => setSpatialPopLongsor(e.target.value)}
                        placeholder="1450"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-blue-700 mb-1">
                        Populasi Terpapar Banjir (Jiwa)
                      </label>
                      <input
                        type="number"
                        value={spatialPopBanjir}
                        onChange={(e) => setSpatialPopBanjir(e.target.value)}
                        placeholder="2850"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-orange-700 mb-1">
                        Populasi Terpapar Kebakaran (Jiwa)
                      </label>
                      <input
                        type="number"
                        value={spatialPopKebakaran}
                        onChange={(e) => setSpatialPopKebakaran(e.target.value)}
                        placeholder="420"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-rose-700 mb-1">
                        Populasi Terpapar Gempa (Jiwa)
                      </label>
                      <input
                        type="number"
                        value={spatialPopGempa}
                        onChange={(e) => setSpatialPopGempa(e.target.value)}
                        placeholder="3100"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Total Populasi Wilayah (Jiwa)
                      </label>
                      <input
                        type="number"
                        value={spatialTotalPop}
                        onChange={(e) => setSpatialTotalPop(e.target.value)}
                        placeholder="12450"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Luas Wilayah (Hektar / Ha)
                      </label>
                      <input
                        type="number"
                        value={spatialAreaHa}
                        onChange={(e) => setSpatialAreaHa(e.target.value)}
                        placeholder="1580"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isUploading || !selectedFile}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isUploading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Mengunggah &amp; Memproses...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Upload &amp; Sinkronkan ke Peta Frontend</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* SECTION 2: INFORMASI PANDUAN FORMAT ATRIBUT LENGKAP BERSAMA TEMPLATE DOWNOAD UNTUK 6 KATEGORI */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Info className="w-5 h-5 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Panduan &amp; Instruksi Format Atribut Tabel Sistem (6 Kategori)
              </h2>
            </div>
            <span className="text-xs text-slate-500 font-mono">Petunjuk Format Atribut GIS</span>
          </div>

          {/* Quick Sample Download Bar */}
          <div className="bg-emerald-50/60 border-b border-emerald-200/80 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-emerald-900 font-medium">
              Unduh Sampel Template CSV untuk Kategori <b className="text-emerald-950 font-mono">{CATEGORY_LABELS[activeGuideTab].name}</b>:
            </div>
            <button
              onClick={() => downloadSampleCsv(activeGuideTab)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Template CSV {CATEGORY_LABELS[activeGuideTab].name}</span>
            </button>
          </div>

          {/* Format Guide Category Tabs */}
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 font-mono text-xs">
              {(Object.keys(CATEGORY_LABELS) as CategoryType[]).map((catKey) => {
                const cat = CATEGORY_LABELS[catKey];
                const Icon = cat.icon;
                const isActive = activeGuideTab === catKey;

                return (
                  <button
                    key={catKey}
                    onClick={() => setActiveGuideTab(catKey)}
                    className={`px-3 py-1.5 rounded-lg transition-all font-bold flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Content Table for Selected Guide Category */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-slate-100 text-slate-800 font-mono text-[11px] uppercase border-b border-slate-200">
                  <tr>
                    <th className="p-3">Nama Kolom (Field)</th>
                    <th className="p-3">Tipe Data</th>
                    <th className="p-3">Keterangan</th>
                    <th className="p-3">Contoh Nilai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {activeGuideTab === 'admin_boundary' && (
                    <>
                      <tr>
                        <td className="p-3 font-mono font-bold text-emerald-700">code / id</td>
                        <td className="p-3 font-mono">String / Angka</td>
                        <td className="p-3">Kode Administrasi Kemendagri / ID Wilayah</td>
                        <td className="p-3 font-mono text-slate-500">330402</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-emerald-700">name</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Nama Resmi Kecamatan / Kabupaten</td>
                        <td className="p-3 font-mono text-slate-500">Kecamatan Banjarnegara</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-emerald-700">total_area_ha</td>
                        <td className="p-3 font-mono">Angka (Numeric)</td>
                        <td className="p-3">Total Luas Wilayah Administrasi (Hektar)</td>
                        <td className="p-3 font-mono text-slate-500">298620</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-emerald-700">population</td>
                        <td className="p-3 font-mono">Angka (Numeric)</td>
                        <td className="p-3">Jumlah Penduduk Terpapar Bencana</td>
                        <td className="p-3 font-mono text-slate-500">5427068</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-emerald-700">luas_risiko_tinggi_ha</td>
                        <td className="p-3 font-mono">Angka (Numeric)</td>
                        <td className="p-3">Luas Area Berisiko Tinggi Bencana (Ha)</td>
                        <td className="p-3 font-mono text-slate-500">104500</td>
                      </tr>
                    </>
                  )}

                  {activeGuideTab === 'pola_ruang' && (
                    <>
                      <tr>
                        <td className="p-3 font-mono font-bold text-teal-700">id_pola_ruang</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">ID Unik Pola Ruang Zona RTRW</td>
                        <td className="p-3 font-mono text-slate-500">PR-3304-01</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-teal-700">kode_zona</td>
                        <td className="p-3 font-mono">String (HL, KPU, KPI, KPB, HPT)</td>
                        <td className="p-3">Kode Zona RTRW</td>
                        <td className="p-3 font-mono text-slate-500">HL</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-teal-700">nama_zona</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Nama Kawasan Pola Ruang</td>
                        <td className="p-3 font-mono text-slate-500">Hutan Lindung Wanayasa</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-teal-700">kategori_utama</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Kawasan Lindung / Kawasan Budidaya</td>
                        <td className="p-3 font-mono text-slate-500">Kawasan Lindung</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-teal-700">color</td>
                        <td className="p-3 font-mono">String (Hex)</td>
                        <td className="p-3">Kode Warna Tampilan Simbol Map</td>
                        <td className="p-3 font-mono text-slate-500">#16a34a</td>
                      </tr>
                    </>
                  )}

                  {activeGuideTab === 'kelas_bahaya' && (
                    <>
                      <tr className="bg-amber-50/80 border-b border-amber-200 font-bold">
                        <td className="p-3 font-mono text-amber-900">Format Utama: GeoTIFF (.tif / .tiff)</td>
                        <td className="p-3 font-mono text-amber-800">Single-Band Raster Grid</td>
                        <td className="p-3 text-amber-900">Format Raster Standar GIS BNPB / InaRISK. Proyeksi WGS84 (EPSG:4326)</td>
                        <td className="p-3 font-mono text-amber-800">1 (Rendah), 2 (Sedang), 3 (Tinggi)</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-amber-700">zone_name (Vektor)</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Nama Area/Zona Bahaya (GeoJSON / CSV)</td>
                        <td className="p-3 font-mono text-slate-500">Zona Bahaya Longsor Wanayasa</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-amber-700">hazard_type (Vektor)</td>
                        <td className="p-3 font-mono">String (landslide, flood, flashflood, earthquake, liquefaction)</td>
                        <td className="p-3">Jenis Bahaya Spesifik</td>
                        <td className="p-3 font-mono text-slate-500">landslide</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-amber-700">kelas_bahaya (Vektor)</td>
                        <td className="p-3 font-mono">String (Tinggi, Sedang, Rendah)</td>
                        <td className="p-3">Klasifikasi Tingkat Bahaya</td>
                        <td className="p-3 font-mono text-slate-500">Tinggi</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-amber-700">score (Vektor)</td>
                        <td className="p-3 font-mono">Angka (1 - 3)</td>
                        <td className="p-3">Skor Bahaya (1=Rendah, 2=Sedang, 3=Tinggi)</td>
                        <td className="p-3 font-mono text-slate-500">3</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-amber-700">lat, lng (Vektor)</td>
                        <td className="p-3 font-mono">Angka Decimal</td>
                        <td className="p-3">Koordinat Lintang &amp; Bujur Centroid</td>
                        <td className="p-3 font-mono text-slate-500">-7.2579, 109.9158</td>
                      </tr>
                    </>
                  )}

                  {activeGuideTab === 'indeks_bahaya' && (
                    <>
                      <tr className="bg-orange-50/80 border-b border-orange-200 font-bold">
                        <td className="p-3 font-mono text-orange-900">Format Utama: GeoTIFF (.tif / .tiff)</td>
                        <td className="p-3 font-mono text-orange-800">Float32 / Int Raster Grid</td>
                        <td className="p-3 text-orange-900">Format Grid Raster Kontinu Indeks Risiko Bencana GIS. Proyeksi WGS84 (EPSG:4326)</td>
                        <td className="p-3 font-mono text-orange-800">Skor 0.0 - 100.0</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-orange-700">district (Vektor)</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Nama Kabupaten / Kota Lokasi (GeoJSON / CSV)</td>
                        <td className="p-3 font-mono text-slate-500">Kecamatan Sigaluh</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-orange-700">hazard_type (Vektor)</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Jenis Bahaya Bencana</td>
                        <td className="p-3 font-mono text-slate-500">flood</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-orange-700">index_score (Vektor)</td>
                        <td className="p-3 font-mono">Angka (0.0 - 100.0)</td>
                        <td className="p-3">Nilai Kontinu Skor Indeks Kerawanan</td>
                        <td className="p-3 font-mono text-slate-500">88.5</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-orange-700">risk_category (Vektor)</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Kategori Risiko (Sangat Tinggi, Tinggi, Sedang, Rendah)</td>
                        <td className="p-3 font-mono text-slate-500">Sangat Tinggi</td>
                      </tr>
                    </>
                  )}

                  {activeGuideTab === 'incidents' && (
                    <>
                      <tr>
                        <td className="p-3 font-mono font-bold text-rose-700">name</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Nama / Judul Kejadian Bencana</td>
                        <td className="p-3 font-mono text-slate-500">Banjir Luapan Serayu Sigaluh</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-rose-700">hazard</td>
                        <td className="p-3 font-mono">String (landslide, flood, flashflood, earthquake, liquefaction)</td>
                        <td className="p-3">Jenis Bencana Kejadian</td>
                        <td className="p-3 font-mono text-slate-500">flood</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-rose-700">year</td>
                        <td className="p-3 font-mono">Angka / String</td>
                        <td className="p-3">Tahun Kejadian Bencana</td>
                        <td className="p-3 font-mono text-slate-500">2024</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-rose-700">lat, lng</td>
                        <td className="p-3 font-mono">Angka Decimal</td>
                        <td className="p-3">Koordinat Lintang &amp; Bujur GPS</td>
                        <td className="p-3 font-mono text-slate-500">-7.3920, 109.7350</td>
                      </tr>
                    </>
                  )}

                  {activeGuideTab === 'facilities' && (
                    <>
                      <tr>
                        <td className="p-3 font-mono font-bold text-blue-700">name</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Nama Fasilitas Kritis / Fasilitas Umum / Lokasi Shelter</td>
                        <td className="p-3 font-mono text-slate-500">RSUD Hj. Anna Lasmanah / GOR Bambu Runcing</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-blue-700">category</td>
                        <td className="p-3 font-mono">String (kritis / umum)</td>
                        <td className="p-3">Kategori Fasilitas: `kritis` (Vital) atau `umum` (Fasum/Fasos)</td>
                        <td className="p-3 font-mono text-slate-500">kritis / umum</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-blue-700">sub_type</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Rumah Sakit, Posko BPBD, Pemadam, Polisi (Kritis) | Sekolah / Pengungsian, Tempat Ibadah, Pasar / Logistik, Gedung Olahraga (Umum)</td>
                        <td className="p-3 font-mono text-slate-500">Rumah Sakit / Sekolah / Pengungsian</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-blue-700">capacity</td>
                        <td className="p-3 font-mono">String</td>
                        <td className="p-3">Informasi Daya Tampung / Bed / Logistik</td>
                        <td className="p-3 font-mono text-slate-500">Kapasitas 450 Bed / 1200 Jiwa</td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SECTION 3: DAFTAR LAYER TER-UPLOAD & SINKRONISASI MANAJEMEN HAPUS FRONTEND */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-amber-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Daftar Pembaruan Data Terunggah di Server ({uploadedLayers.length})
              </h2>
            </div>
            
            <div className="flex items-center gap-2">
              {uploadedLayers.length > 0 && (
                <button
                  onClick={handleDeleteAllLayers}
                  disabled={isDeletingAll}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                  title="Hapus Semua Pembaruan Terunggah"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isDeletingAll ? 'Mengeposkan...' : 'Hapus Semua Data Terunggah'}</span>
                </button>
              )}

              <button
                onClick={fetchUploadedLayers}
                className="px-3 py-1.5 text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLayers ? 'animate-spin' : ''}`} />
                <span>Refresh Data</span>
              </button>
            </div>
          </div>

          <div className="p-5">
            {uploadedLayers.length === 0 ? (
              <div className="p-8 text-center bg-slate-50/60 border border-slate-200 rounded-xl space-y-2">
                <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-600 font-mono">
                  Belum ada dataset kustom yang di-upload atau ditambahkan oleh Super Admin.
                </p>
                <p className="text-[11px] text-slate-500 font-mono">
                  Gunakan Form Input Langsung atau Upload Berkas CSV/GeoJSON di atas untuk memperbaharui peta frontend.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-slate-100 text-slate-800 font-mono text-[11px] uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3">Nama Dataset / Pembaruan</th>
                      <th className="p-3">Kategori GIS</th>
                      <th className="p-3">Format</th>
                      <th className="p-3">Jumlah Record</th>
                      <th className="p-3">Waktu Input</th>
                      <th className="p-3">Status Frontend</th>
                      <th className="p-3 text-right">Fitur Hapus Data</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    {uploadedLayers.map((layer) => (
                      <tr key={layer.id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{layer.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{layer.filename}</div>
                          {layer.spatialAttributes && (
                            <div className="mt-1 flex flex-wrap gap-1 text-[9px] font-mono text-emerald-700">
                              <span className="bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                                ID: {layer.spatialAttributes.code || '-'}
                              </span>
                              <span className="bg-slate-100 border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded">
                                {layer.spatialAttributes.nama_desa || layer.spatialAttributes.nama_kecamatan || '-'}
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="p-3 font-mono text-[11px]">
                          <span className="px-2 py-0.5 rounded-md font-bold bg-amber-50 border border-amber-200 text-amber-800">
                            {CATEGORY_LABELS[layer.category]?.name || layer.category}
                          </span>
                        </td>
                        <td className="p-3 font-mono uppercase text-emerald-700 font-bold">
                          {layer.type}
                        </td>
                        <td className="p-3 font-mono font-bold text-amber-700">
                          {layer.rowCount} record
                        </td>
                        <td className="p-3 font-mono text-slate-500 text-[11px]">
                          {new Date(layer.uploadTime).toLocaleString('id-ID')}
                        </td>
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Aktif di Peta</span>
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openAttributeModal(layer)}
                              className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 transition-colors shadow-xs cursor-pointer"
                              title="Edit Atribut Spasial Administrasi"
                            >
                              <Sparkles className="w-3 h-3 text-emerald-600" />
                              <span>Atribut Spasial</span>
                            </button>

                            <button
                              onClick={() => handleDeleteLayer(layer.id, layer.name)}
                              className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 transition-colors shadow-xs cursor-pointer"
                              title="Hapus Layer dari Frontend & Server"
                            >
                              <Trash2 className="w-3 h-3 text-rose-600" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* MODAL EDIT ATRIBUT SPASIAL LAYER */}
        {editingLayer && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-xl overflow-y-auto max-h-[90vh]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-mono">
                    Edit Atribut Spasial Dataset: {editingLayer.name}
                  </h3>
                </div>
                <button
                  onClick={() => setEditingLayer(null)}
                  className="text-slate-500 hover:text-slate-800 text-xs font-mono px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  ✕ Batal
                </button>
              </div>

              <form onSubmit={handleSaveLayerAttributes} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-700 mb-1">Code / ID Wilayah *</label>
                    <input
                      type="text"
                      value={editSpatialAttrs.code || ''}
                      onChange={(e) => setEditSpatialAttrs({ ...editSpatialAttrs, code: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Kabupaten / Kota *</label>
                    <input
                      type="text"
                      value={editSpatialAttrs.nama_kabupaten || ''}
                      onChange={(e) => setEditSpatialAttrs({ ...editSpatialAttrs, nama_kabupaten: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Kecamatan *</label>
                    <input
                      type="text"
                      value={editSpatialAttrs.nama_kecamatan || ''}
                      onChange={(e) => setEditSpatialAttrs({ ...editSpatialAttrs, nama_kecamatan: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Desa / Kelurahan *</label>
                    <input
                      type="text"
                      value={editSpatialAttrs.nama_desa || ''}
                      onChange={(e) => setEditSpatialAttrs({ ...editSpatialAttrs, nama_desa: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-amber-700 mb-1">Populasi Terpapar Longsor (Jiwa)</label>
                    <input
                      type="number"
                      value={editSpatialAttrs.populasi_terpapar_longsor ?? 0}
                      onChange={(e) => setEditSpatialAttrs({ ...editSpatialAttrs, populasi_terpapar_longsor: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-blue-700 mb-1">Populasi Terpapar Banjir (Jiwa)</label>
                    <input
                      type="number"
                      value={editSpatialAttrs.populasi_terpapar_banjir ?? 0}
                      onChange={(e) => setEditSpatialAttrs({ ...editSpatialAttrs, populasi_terpapar_banjir: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-orange-700 mb-1">Populasi Terpapar Kebakaran (Jiwa)</label>
                    <input
                      type="number"
                      value={editSpatialAttrs.populasi_terpapar_kebakaran ?? 0}
                      onChange={(e) => setEditSpatialAttrs({ ...editSpatialAttrs, populasi_terpapar_kebakaran: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-rose-700 mb-1">Populasi Terpapar Gempa (Jiwa)</label>
                    <input
                      type="number"
                      value={editSpatialAttrs.populasi_terpapar_gempa ?? 0}
                      onChange={(e) => setEditSpatialAttrs({ ...editSpatialAttrs, populasi_terpapar_gempa: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Total Populasi Wilayah (Jiwa)</label>
                    <input
                      type="number"
                      value={editSpatialAttrs.total_populasi ?? 0}
                      onChange={(e) => setEditSpatialAttrs({ ...editSpatialAttrs, total_populasi: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Luas Wilayah (Ha)</label>
                    <input
                      type="number"
                      value={editSpatialAttrs.luas_wilayah_ha ?? 0}
                      onChange={(e) => setEditSpatialAttrs({ ...editSpatialAttrs, luas_wilayah_ha: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingLayer(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono rounded-xl cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingAttrs}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold rounded-xl flex items-center gap-1.5 shadow-md disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingAttrs ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                    <span>Simpan &amp; Update Frontend</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};
