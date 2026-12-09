import { booleanPointInPolygon, point } from '@turf/turf';
import {
  PolaRuangFeature,
  RadarInvestInput,
  RadarInvestResult,
} from '../types';
import { ADMIN_BOUNDARIES } from '../data/mockAdminBoundaries';
import { DESA_BOUNDARIES } from '../data/mockDesaBoundaries';
import { MOCK_FACILITIES } from '../data/mockFacilities';
import { VILLAGE_BUILDING_STATS } from '../data/villageBuildingStatsData';
import { getDesaImpact } from '../data/impactData';
import { findNearestFacilities, normalizeRegionName } from './spatialHelpers';

let cachedPolaRuangFeatures: PolaRuangFeature[] | null = null;
let polaRuangFetchPromise: Promise<PolaRuangFeature[]> | null = null;

/**
 * Lazily load and cache official Banjarnegara Pola Ruang RTRW polygons once per session.
 */
export async function loadPolaRuangFeatures(): Promise<PolaRuangFeature[]> {
  if (cachedPolaRuangFeatures) return cachedPolaRuangFeatures;
  if (!polaRuangFetchPromise) {
    polaRuangFetchPromise = fetch('/data/polaRuangGeo.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((geo) => {
        const features = Array.isArray(geo?.features) ? (geo.features as PolaRuangFeature[]) : [];
        cachedPolaRuangFeatures = features;
        return features;
      })
      .catch(() => {
        polaRuangFetchPromise = null;
        return [];
      });
  }
  return polaRuangFetchPromise;
}

export function calculateRadarInvest(
  input: RadarInvestInput,
  polaRuangFeatures?: PolaRuangFeature[]
): RadarInvestResult {
  const { lat, lng, plotAreaHa, sector, projectName } = input;
  const pt = point([lng, lat]);

  // 1. Exact Point-in-Polygon matching against 276 Desa & 20 Kecamatan boundaries
  let matchedDistrictName = 'Kecamatan Banjarnegara';
  let matchedSubdistrict = 'Kecamatan Banjarnegara';
  let matchedVillage = 'Desa Kutabanjarnegara';

  for (const desa of DESA_BOUNDARIES.features) {
    try {
      if (booleanPointInPolygon(pt, desa as any)) {
        matchedVillage = desa.properties.name || matchedVillage;
        matchedSubdistrict = desa.properties.subdistrict || matchedSubdistrict;
        matchedDistrictName = matchedSubdistrict;
        break;
      }
    } catch {
      // Skip invalid polygon geometries safely
    }
  }

  for (const kec of ADMIN_BOUNDARIES.features) {
    try {
      if (booleanPointInPolygon(pt, kec as any)) {
        matchedDistrictName = kec.properties.name;
        matchedSubdistrict = kec.properties.name;
        break;
      }
    } catch {
      // Skip invalid polygon geometries safely
    }
  }

  const distLower = normalizeRegionName(matchedDistrictName);
  const villageClean = normalizeRegionName(matchedVillage);

  // 2. Match real dasymetric impact & Google Open Buildings datasets
  const landslideImpact = getDesaImpact('landslide', matchedVillage, matchedSubdistrict);
  const floodImpact = getDesaImpact('flood', matchedVillage, matchedSubdistrict);

  const villageBuildingStat =
    Object.values(VILLAGE_BUILDING_STATS).find(
      (v) =>
        normalizeRegionName(v.desa) === villageClean &&
        (normalizeRegionName(v.kecamatan) === distLower || distLower.includes(normalizeRegionName(v.kecamatan)))
    ) ||
    Object.values(VILLAGE_BUILDING_STATS).find((v) => normalizeRegionName(v.desa) === villageClean) ||
    null;

  // 3. Match Pola Ruang RTRW polygon if loaded
  let matchedPolaRuang: PolaRuangFeature | null = null;
  const prPool = polaRuangFeatures || cachedPolaRuangFeatures;
  if (prPool && prPool.length > 0) {
    for (const pr of prPool) {
      try {
        if (booleanPointInPolygon(pt, pr as any)) {
          matchedPolaRuang = pr;
          break;
        }
      } catch {
        // Ignore invalid geometry
      }
    }
  }

  const prProps = matchedPolaRuang?.properties;
  const polaRuangZoneName = prProps?.nama_zona;
  const polaRuangCode = prProps?.kode_zona;
  const isLindungByRtrw =
    prProps?.kategori_utama === 'Kawasan Lindung' ||
    prProps?.kategori_utama === 'Badan Air' ||
    Boolean(prProps?.kategori_utama?.toLowerCase().includes('lindung'));

  // 4. Spatial topography + dasymetric risk evaluation
  const isNorthMountainSlope =
    lat < -7.34 ||
    ['batur', 'wanayasa', 'pagentan', 'pejawaran', 'karangkobar', 'kalibening', 'pandanarum'].some((k) =>
      distLower.includes(k)
    );
  const isRiverCorridor =
    (lat > -7.47 && lat < -7.36 && lng > 109.42 && lng < 109.78) ||
    ['sigaluh', 'madukara', 'banjarnegara', 'bawang', 'purwanegara', 'mandiraja', 'purwareja klampok', 'susukan', 'rakit'].some(
      (k) => distLower.includes(k)
    );

  const landslideHighPct =
    landslideImpact && landslideImpact.totalLuasHa > 0
      ? landslideImpact.luasTinggiHa / landslideImpact.totalLuasHa
      : 0;
  const landslideMedPct =
    landslideImpact && landslideImpact.totalLuasHa > 0
      ? landslideImpact.luasSedangHa / landslideImpact.totalLuasHa
      : 0;

  const floodHighPct =
    floodImpact && floodImpact.totalLuasHa > 0 ? floodImpact.luasTinggiHa / floodImpact.totalLuasHa : 0;
  const floodMedPct =
    floodImpact && floodImpact.totalLuasHa > 0 ? floodImpact.luasSedangHa / floodImpact.totalLuasHa : 0;

  const isProtectedZone = Boolean(
    isLindungByRtrw ||
      (!prProps && ((lat < -7.25 && lng > 109.85) || (lat < -7.32 && lng < 109.6)))
  );

  let zoneCategory: RadarInvestResult['zoneCategory'] = 'Zona Permukiman / Budi Daya Aman';
  if (polaRuangZoneName) {
    zoneCategory = `${prProps?.kategori_utama || 'RTRW'} — ${polaRuangZoneName}`;
  } else if (isProtectedZone) {
    zoneCategory = 'Kawasan Lindung / Hutan Konservasi';
  } else if (floodHighPct >= 0.25 || (isRiverCorridor && floodMedPct >= 0.2)) {
    zoneCategory = 'Kawasan Sempadan Sungai / Lembah Serayu';
  } else if (isNorthMountainSlope) {
    zoneCategory = 'Kawasan Resapan Air / Lereng Perbukitan';
  }

  // 5. Breakdown area (Ha) anchored to actual dasymetric risk ratios
  const buildingHighRatio =
    villageBuildingStat && villageBuildingStat.totalBuildings > 0
      ? villageBuildingStat.highRiskBuildings / villageBuildingStat.totalBuildings
      : 0;

  const hasDasymetricData = Boolean(landslideImpact || floodImpact || villageBuildingStat);

  let highRiskRatio = 0.12;
  let medRiskRatio = 0.28;

  if (hasDasymetricData) {
    highRiskRatio = Math.max(landslideHighPct, floodHighPct, buildingHighRatio * 0.85);
    medRiskRatio = Math.max(landslideMedPct, floodMedPct);
    if (highRiskRatio + medRiskRatio > 0.95) {
      medRiskRatio = Math.max(0.05, 0.95 - highRiskRatio);
    }
    if (highRiskRatio === 0 && medRiskRatio === 0) {
      highRiskRatio = isProtectedZone ? 0.45 : 0.08;
      medRiskRatio = 0.22;
    }
  } else if (isNorthMountainSlope || isProtectedZone) {
    highRiskRatio = 0.52;
    medRiskRatio = 0.30;
  } else if (isRiverCorridor) {
    highRiskRatio = 0.34;
    medRiskRatio = 0.38;
  }

  const protectedRatio = isProtectedZone
    ? Math.max(0.55, Number(highRiskRatio.toFixed(2)))
    : Math.min(0.45, Math.max(0.1, Number((highRiskRatio * 0.7).toFixed(2))));

  const protectedAreaHa = Number((plotAreaHa * protectedRatio).toFixed(2));
  const buildableAreaHa = Number(Math.max(0, plotAreaHa - protectedAreaHa).toFixed(2));

  const highRiskAreaHa = Number((plotAreaHa * highRiskRatio).toFixed(2));
  const mediumRiskAreaHa = Number((plotAreaHa * medRiskRatio).toFixed(2));
  const lowRiskAreaHa = Number(Math.max(0, plotAreaHa - highRiskAreaHa - mediumRiskAreaHa).toFixed(2));

  // 6. Multi-Hazard Potential Evaluation (5 Banjarnegara Hazards)
  const landslideRisk: 'Tinggi' | 'Sedang' | 'Rendah' =
    landslideHighPct >= 0.35 || landslideImpact?.kelasDominan === 'Tinggi'
      ? 'Tinggi'
      : landslideHighPct > 0.08 || landslideMedPct >= 0.25 || isNorthMountainSlope
      ? 'Sedang'
      : 'Rendah';

  const floodRisk: 'Tinggi' | 'Sedang' | 'Rendah' =
    floodHighPct >= 0.3 || floodImpact?.kelasDominan === 'Tinggi'
      ? 'Tinggi'
      : floodHighPct > 0.05 || floodMedPct >= 0.2 || isRiverCorridor
      ? 'Sedang'
      : 'Rendah';

  const flashfloodRisk: 'Tinggi' | 'Sedang' | 'Rendah' =
    landslideRisk === 'Tinggi' && ['sigaluh', 'madukara', 'banjarmangu', 'karangkobar', 'pagentan'].some((k) => distLower.includes(k))
      ? 'Tinggi'
      : landslideRisk !== 'Rendah' || floodRisk !== 'Rendah'
      ? 'Sedang'
      : 'Rendah';

  const earthquakeRisk: 'Tinggi' | 'Sedang' | 'Rendah' = ['batur', 'pejawaran', 'karangkobar', 'pagentan', 'wanayasa'].some(
    (k) => distLower.includes(k)
  )
    ? 'Tinggi'
    : 'Sedang';

  const liquefactionRisk: 'Tinggi' | 'Sedang' | 'Rendah' = isRiverCorridor ? 'Sedang' : 'Rendah';

  const hazardPotentials = [
    {
      hazard: 'Tanah Longsor & Gerakan Tanah',
      risk: landslideRisk,
      details: landslideImpact
        ? `Data dasimetrik desa: ${landslideImpact.luasTinggiHa.toLocaleString('id-ID')} Ha zona tinggi (${landslideImpact.popTinggi.toLocaleString('id-ID')} jiwa terpapar).`
        : isNorthMountainSlope
        ? 'Kemiringan lereng curam perbukitan utara berpotensi rayapan/gelincir saat hujan lebat.'
        : 'Topografi relatif landai dengan kerentanan longsor skala lokal.',
    },
    {
      hazard: 'Banjir & Luapan Aliran Sungai',
      risk: floodRisk,
      details: floodImpact
        ? `Data dasimetrik banjir desa: ${floodImpact.luasTinggiHa.toLocaleString('id-ID')} Ha zona tinggi (${floodImpact.popTinggi.toLocaleString('id-ID')} jiwa terpapar).`
        : isRiverCorridor
        ? 'Berada di koridor DAS Serayu/Merawu dengan potensi limpasan saat debit puncak.'
        : 'Risiko genangan sungai utama tergolong terkendali.',
    },
    {
      hazard: 'Banjir Bandang & Alur Lereng',
      risk: flashfloodRisk,
      details:
        flashfloodRisk === 'Tinggi'
          ? 'Pertemuan lembah sungai sempit dan lereng curam berisiko membawa material sedimen saat hujan ekstrem.'
          : 'Potensi aliran permukaan cepat terutama saat hujan intensitas tinggi >50 mm/hari.',
    },
    {
      hazard: 'Gempa Bumi & Likuifaksi',
      risk: earthquakeRisk,
      details:
        liquefactionRisk === 'Sedang'
          ? `Guncangan seismik zona sesar lokal disertai kerentanan likuifaksi sedang di endapan aluvial (${matchedDistrictName}).`
          : 'Potensi getaran seismik regional Jawa Tengah; struktur wajib mengikuti standar SNI 1726.',
    },
  ];

  // 7. Site Safety Score (0 - 100)
  let rawScore = 92 - highRiskRatio * 55 - medRiskRatio * 20;
  if (isProtectedZone) rawScore -= 18;
  if (landslideRisk === 'Tinggi') rawScore -= 8;
  if (floodRisk === 'Tinggi') rawScore -= 8;
  const safetyScore = Math.max(15, Math.min(95, Math.round(rawScore)));

  let siteRiskLevel: RadarInvestResult['siteRiskLevel'] = 'Rendah (Aman)';
  let feasibilityStatus: RadarInvestResult['feasibilityStatus'] = 'DIREKOMENDASIKAN (ZONA HIJAU)';
  let overallRiskLevel: RadarInvestResult['overallRiskLevel'] = 'Rendah';

  if (safetyScore <= 45) {
    siteRiskLevel = 'Tinggi (Rawan Bencana)';
    feasibilityStatus = 'TIDAK DIREKOMENDASIKAN (ZONA MERAH)';
    overallRiskLevel = 'Tinggi';
  } else if (safetyScore <= 70) {
    siteRiskLevel = 'Sedang (Waspada)';
    feasibilityStatus = 'BISA DIBANGUN DENGAN SYARAT KETAT (ZONA KUNING)';
    overallRiskLevel = 'Sedang';
  }

  // 8. Preventive Structural & Non-Structural Mitigation Synthesis
  const structuralMitigations: string[] = [];
  const nonStructuralMitigations: string[] = [];

  if (landslideRisk === 'Tinggi') {
    structuralMitigations.push(
      'Pembangunan Dinding Penahan Tanah (DPT) bertingkat/bronjong dan pengurangan beban di mahkota lereng kritis.'
    );
    structuralMitigations.push(
      'Pemasangan saluran drainase lereng kedap air dan pipa suling (sub-drain) untuk mencegah kejenuhan pori tanah.'
    );
    structuralMitigations.push(
      'Stabilisasi bio-engineering dengan penanaman akar wangi (Vetiver) dan vegetasi berakar tunjang di sekeliling tapak.'
    );
  } else if (landslideRisk === 'Sedang') {
    structuralMitigations.push(
      'Perkuatan talud pasangan batu kali dan saluran pengelak limpasan hujan (catch drain) di sisi atas tapak.'
    );
  }

  if (floodRisk === 'Tinggi' || flashfloodRisk === 'Tinggi') {
    structuralMitigations.push(
      'Peninggian elevasi lantai aman minimum +1.0m hingga +1.5m di atas Muka Air Banjir (MAB) rencana.'
    );
    structuralMitigations.push(
      'Penyediaan sumur resapan, kolam retensi lokal, dan penghindaran bangunan permanen di area sempadan sungai.'
    );
  } else if (floodRisk === 'Sedang') {
    structuralMitigations.push(
      'Penataan drainase tertutup berkapasitas memadai dan biopori resapan di halaman fasilitas.'
    );
  }

  structuralMitigations.push(
    'Penerapan struktur bangunan tahan gempa standar SNI 1726 dengan pengikatan kolom-balok (sloof & ring balk) penuh.'
  );

  const sectorLower = (sector || '').toLowerCase();
  if (sectorLower.includes('sekolah') || sectorLower.includes('puskesmas') || sectorLower.includes('shelter')) {
    structuralMitigations.push(
      'Penyediaan jalur akses ambulans/evakuasi bebas hambatan serta area terbuka aman untuk titik kumpul darurat.'
    );
  } else if (sectorLower.includes('umkm') || sectorLower.includes('ekraf') || sectorLower.includes('wisata')) {
    structuralMitigations.push(
      'Pengamanan gudang stok/peralatan usaha di lantai atas dan proteksi panel listrik di atas elevasi genangan.'
    );
  }

  if (landslideRisk === 'Tinggi') {
    nonStructuralMitigations.push(
      'Pemantauan retakan tanah berkala dan pemasangan alat peringatan dini sederhana/ekstensometer saat musim hujan.'
    );
    nonStructuralMitigations.push(
      'Aktivasi SOP evakuasi mandiri warga apabila curah hujan harian melampaui >50–80 mm/hari atau hujan deras >2 jam.'
    );
  }

  if (floodRisk === 'Tinggi' || flashfloodRisk === 'Tinggi') {
    nonStructuralMitigations.push(
      'Penetapan jarak bebas bangunan minimal 15–30 meter dari sempadan sungai serta pemantauan tinggi muka air hulu.'
    );
  }

  nonStructuralMitigations.push(
    'Pembentukan Tim Siaga Bencana Desa/Komunitas dan simulasi evakuasi ke shelter terdekat minimal 6 bulan sekali.'
  );
  nonStructuralMitigations.push(
    'Pemasangan rambu jalur evakuasi visual dan penentuan titik kumpul (assembly point) yang bebas dari tebing & aliran sungai.'
  );
  if (protectedAreaHa > 0) {
    nonStructuralMitigations.push(
      `Pertahankan ruang terbuka hijau / zona penyangga minimal ${protectedAreaHa} Ha (${(protectedRatio * 100).toFixed(0)}% dari tapak) sebagai area resapan.`
    );
  }

  // 9. Summary & Nearest Shelters / Critical Facilities
  let feasibilitySummary = '';
  const feasibilityReasons: string[] = [];

  if (feasibilityStatus.includes('ZONA MERAH')) {
    feasibilitySummary =
      'Lokasi tapak berada di ZONA RISIKO TINGGI / LINDUNG. Disarankan mencari tapak relokasi lebih aman atau menerapkan rekayasa mitigasi ketat sebelum difungsikan.';
    if (isProtectedZone) {
      feasibilityReasons.push(
        `${polaRuangZoneName ? `ZONA RTRW (${polaRuangZoneName})` : 'ZONA KONSERVASI / LINDUNG'}: Seluas ${protectedAreaHa} Ha berada pada fungsi lindung/konservasi yang wajib dipertahankan.`
      );
    }
    if (landslideRisk === 'Tinggi') {
      feasibilityReasons.push(
        `KERENTANAN LONGSOR TINGGI: Terindikasi pada zona merah pergerakan tanah di ${matchedVillage} (${matchedDistrictName}).`
      );
    }
    if (floodRisk === 'Tinggi' || flashfloodRisk === 'Tinggi') {
      feasibilityReasons.push(
        'KERENTANAN BANJIR / BANJIR BANDANG TINGGI: Terletak di koridor dataran banjir DAS dengan risiko genangan/luapan arus cepat.'
      );
    }
  } else if (feasibilityStatus.includes('ZONA KUNING')) {
    feasibilitySummary =
      'Lokasi tapak berada di ZONA WASPADA. Pemanfaatan ruang untuk fungsi publik, hunian, maupun sentra UMKM/Ekraf dapat berjalan dengan paket mitigasi struktural & SOP kesiapsiagaan.';
    feasibilityReasons.push(
      `ZONA PENYANGGA / MODERAT: Diperlukan alokasi zona penyangga & resapan minimal ${(protectedRatio * 100).toFixed(0)}% (${protectedAreaHa} Ha).`
    );
    feasibilityReasons.push(
      `POTENSI ANCAMAN TERIDENTIFIKASI: Terdapat potensi ${hazardPotentials
        .filter((h) => h.risk === 'Sedang' || h.risk === 'Tinggi')
        .map((h) => h.hazard)
        .join(', ')} yang wajib dimitigasi.`
    );
  } else {
    feasibilitySummary = `Lokasi tapak berada di ZONA AMAN. Kondisi topografi dan data kerentanan di ${matchedVillage} mendukung pemanfaatan aman untuk ${sector}.`;
    feasibilityReasons.push(
      'STABILITAS TAPAK BAIK: Rasio area risiko tinggi rendah berdasarkan layer bahaya dan data dasimetrik desa.'
    );
    feasibilityReasons.push(
      'LAYAK FUNGSI & EVAKUASI: Cocok untuk permukiman aman, fasilitas publik, maupun titik kumpul/shelter sementara.'
    );
  }

  if (villageBuildingStat) {
    feasibilityReasons.push(
      `KONTEKS BANGUNAN DESA: Tercatat ${villageBuildingStat.totalBuildings.toLocaleString('id-ID')} tapak bangunan di ${matchedVillage} (${villageBuildingStat.highRiskBuildings.toLocaleString('id-ID')} unit berada di zona risiko tinggi).`
    );
  }

  const nearestFacilities = findNearestFacilities(lat, lng, MOCK_FACILITIES, 3);

  // 10. Recovery & Business/Service Continuity Recommendations (EKRAF Peduli Pillar 3)
  const recoveryRecommendations: string[] = [];
  const primaryShelter = nearestFacilities[0];
  if (sectorLower.includes('umkm') || sectorLower.includes('ekraf') || sectorLower.includes('wisata')) {
    recoveryRecommendations.push(
      'Siapkan skema Business Continuity Plan (BCP): backup stok bahan baku/produk di zona aman dan pemetaan rute distribusi alternatif bebas titik longsor.'
    );
    recoveryRecommendations.push(
      'Prioritaskan pemulihan akses listrik, internet, dan logistik sentra ekonomi kreatif agar aktivitas usaha masyarakat dapat segera pulih pascabencana.'
    );
  } else if (sectorLower.includes('shelter') || sectorLower.includes('pengungsian')) {
    recoveryRecommendations.push(
      'Pastikan kelayakan sanitasi, air bersih, dapur umum, dan akses logistik apabila tapak difungsikan sebagai hunian sementara (huntara) pascabencana.'
    );
  } else if (sectorLower.includes('sekolah') || sectorLower.includes('puskesmas')) {
    recoveryRecommendations.push(
      'Siapkan protokol relokasi layanan pendidikan/kesehatan darurat dan rehabilitasi cepat utilitas air serta ruang layanan publik.'
    );
  } else {
    recoveryRecommendations.push(
      'Lakukan asesmen cepat kerusakan struktur (JITUPASNA) pascabencana sebelum rehabilitasi atau rekonstruksi di tapak yang sama.'
    );
  }

  if (feasibilityStatus.includes('ZONA MERAH')) {
    recoveryRecommendations.push(
      `Evaluasi opsi relokasi terencana ke zona aman di ${matchedDistrictName} apabila tapak mengalami kerusakan berulang atau masuk kawasan lindung.`
    );
  }

  if (primaryShelter) {
    recoveryRecommendations.push(
      `Koordinasikan rute evakuasi dan distribusi bantuan pemulihan melalui ${primaryShelter.facility.name} (${primaryShelter.distanceKm} km).`
    );
  }

  const sectorShortLabel = sectorLower.includes('umkm') || sectorLower.includes('ekraf')
    ? 'Sentra UMKM & Ekraf'
    : sectorLower.includes('sekolah') || sectorLower.includes('puskesmas')
    ? 'Sekolah & Faskes'
    : sectorLower.includes('shelter')
    ? 'Shelter & Posko'
    : sectorLower.includes('infrastruktur')
    ? 'Infrastruktur Vital'
    : 'Pemukiman & Fasilitas';

  const resolvedProjectName =
    (projectName || '').trim() || `Audit ${sectorShortLabel} — ${matchedVillage}`;

  return {
    lat,
    lng,
    plotAreaHa,
    sector,
    projectName: resolvedProjectName,
    districtName: matchedDistrictName,
    subdistrictName: matchedSubdistrict,
    villageName: matchedVillage,
    isProtectedZone,
    zoneCategory,
    polaRuangZoneName,
    polaRuangCode,
    feasibilityStatus,
    feasibilitySummary,
    feasibilityReasons,
    overallRiskLevel,
    hazardPotentials,
    disasterPotentials: {
      landslide: landslideRisk,
      flood: floodRisk,
      flashflood: flashfloodRisk,
      earthquake: earthquakeRisk,
      liquefaction: liquefactionRisk,
    },
    areaBreakdown: {
      totalPlotHa: plotAreaHa,
      protectedAreaHa,
      buildableAreaHa,
      highRiskAreaHa,
      mediumRiskAreaHa,
      lowRiskAreaHa,
    },
    siteRiskLevel,
    safetyScore,
    structuralMitigations,
    nonStructuralMitigations,
    recoveryRecommendations,
    mitigationNotes: [
      ...structuralMitigations.slice(0, 2),
      ...nonStructuralMitigations.slice(0, 2),
    ],
    technicalMitigation: structuralMitigations,
    nearestFacilities,
    villageContext: villageBuildingStat
      ? {
          totalBuildings: villageBuildingStat.totalBuildings,
          highRiskBuildings: villageBuildingStat.highRiskBuildings,
          totalPopulasi: villageBuildingStat.totalPopulasi,
          dataSource: hasDasymetricData ? 'dasimetrik' : 'estimasi',
        }
      : {
          totalBuildings: 0,
          highRiskBuildings: 0,
          totalPopulasi: 0,
          dataSource: hasDasymetricData ? 'dasimetrik' : 'estimasi',
        },
    analyzedAt: new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

export const calculateAuditTapak = calculateRadarInvest;
