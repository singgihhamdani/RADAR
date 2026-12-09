import { centroid, distance, point } from '@turf/turf';
import {
  AdminFeature,
  DisasterIncident,
  FacilityItem,
  NearestFacilityInfo,
  RecoverySummary,
} from '../types';
import { VillageBuildingStat } from '../data/villageBuildingStatsData';

export const BANJARNEGARA_DEFAULT_COORDS = {
  lat: -7.397,
  lng: 109.697,
};

const REGION_ALIASES: Record<string, string> = {
  'purworejo klampo': 'purwareja klampok',
  'purworejo klampok': 'purwareja klampok',
  'purwareja klampok': 'purwareja klampok',
  'purwonegoro': 'purwanegara',
  'purwanegara': 'purwanegara',
};

/**
 * Normalize Indonesian administrative names for resilient cross-dataset matching.
 */
export function normalizeRegionName(name: string): string {
  if (!name) return '';
  let cleaned = name
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Strip repeated administrative prefixes such as "Kecamatan Kec.Purwanegara"
  let prev = '';
  while (cleaned !== prev) {
    prev = cleaned;
    cleaned = cleaned
      .replace(/^(kabupaten|kota|kecamatan|kec\.?|desa|kelurahan|kel\.?)[\s.]+/i, '')
      .trim();
  }

  return REGION_ALIASES[cleaned] || cleaned;
}

/**
 * Resolve building stats record from buildingStatsSummary.json handling spelling variants.
 */
export function findDistrictBuildingStat(
  districtStats: Record<string, any> | undefined,
  districtName: string
): any | null {
  if (!districtStats || !districtName) return null;
  const targetClean = normalizeRegionName(districtName);
  for (const [key, val] of Object.entries(districtStats)) {
    const keyClean = normalizeRegionName(key);
    if (keyClean === targetClean || keyClean.includes(targetClean) || targetClean.includes(keyClean)) {
      return val;
    }
  }
  return null;
}

/**
 * Filter facilities belonging to the selected subdistrict (kecamatan) or regency (kabupaten).
 * Prevents matching Kabupaten-level districtName when a Kecamatan polygon is selected.
 */
export function filterFacilitiesByDistrict(
  facilities: FacilityItem[],
  selectedDistrict: AdminFeature | null
): FacilityItem[] {
  if (!selectedDistrict) return facilities;

  const rawName = selectedDistrict.properties?.name || '';
  const targetClean = normalizeRegionName(rawName);
  const isRegencyLevel =
    /^(kabupaten|kota)\b/i.test(rawName) ||
    selectedDistrict.properties?.type?.toLowerCase() === 'kabupaten';

  return facilities.filter((fac) => {
    const subClean = normalizeRegionName(fac.subdistrictName || '');
    const distClean = normalizeRegionName(fac.districtName || '');

    if (subClean) {
      if (subClean === targetClean || subClean.includes(targetClean) || targetClean.includes(subClean)) {
        return true;
      }
    }

    if (isRegencyLevel && distClean) {
      return distClean === targetClean || distClean.includes(targetClean) || targetClean.includes(distClean);
    }

    return false;
  });
}

/**
 * Compute straight-line Haversine/geodesic distances to critical facilities and shelters.
 */
export function findNearestFacilities(
  lat: number,
  lng: number,
  facilities: FacilityItem[],
  limit = 3,
  categoryFilter?: 'kritis' | 'umum'
): NearestFacilityInfo[] {
  const origin = point([lng, lat]);
  const pool = categoryFilter
    ? facilities.filter((f) => f.category === categoryFilter)
    : facilities;

  return pool
    .map((facility) => {
      const target = point([facility.coordinates[1], facility.coordinates[0]]);
      const km = Number(distance(origin, target, { units: 'kilometers' }).toFixed(2));
      return {
        facility,
        distanceKm: km,
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

/**
 * Resolve centroid coordinates [lat, lng] of an AdminFeature polygon with safe fallback.
 */
export function getFeatureCentroidLatLng(
  feature: AdminFeature | null
): { lat: number; lng: number } {
  if (!feature?.geometry) return BANJARNEGARA_DEFAULT_COORDS;

  try {
    const c = centroid(feature as any);
    const [lng, lat] = c.geometry.coordinates;
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return {
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
      };
    }
  } catch {
    // Fallback below if geometry is malformed
  }
  return BANJARNEGARA_DEFAULT_COORDS;
}

/**
 * Return top priority villages sorted by number of buildings in high-risk zones.
 */
export function getTopPriorityVillages(
  statsRecord: Record<string, VillageBuildingStat>,
  selectedDistrictName?: string | null,
  limit = 5
): VillageBuildingStat[] {
  const targetKec = selectedDistrictName ? normalizeRegionName(selectedDistrictName) : '';
  const isRegency = selectedDistrictName ? /^(kabupaten|kota)\b/i.test(selectedDistrictName) : false;

  return Object.values(statsRecord)
    .filter((v) => {
      if (!targetKec || isRegency) return true;
      const kecClean = normalizeRegionName(v.kecamatan);
      return kecClean === targetKec || kecClean.includes(targetKec) || targetKec.includes(kecClean);
    })
    .sort((a, b) => {
      if (b.highRiskBuildings !== a.highRiskBuildings) {
        return b.highRiskBuildings - a.highRiskBuildings;
      }
      return b.totalBuildings - a.totalBuildings;
    })
    .slice(0, limit);
}

/**
 * Filter disaster incidents by selected kecamatan (or return all for regency level).
 */
export function filterIncidentsByDistrict(
  incidents: DisasterIncident[],
  selectedDistrict: AdminFeature | null
): DisasterIncident[] {
  if (!selectedDistrict) return incidents;
  const rawName = selectedDistrict.properties?.name || '';
  const targetClean = normalizeRegionName(rawName);
  const isRegencyLevel =
    /^(kabupaten|kota)\b/i.test(rawName) ||
    selectedDistrict.properties?.type?.toLowerCase() === 'kabupaten';

  if (isRegencyLevel || !targetClean) return incidents;

  return incidents.filter((inc) => {
    const subClean = normalizeRegionName(inc.subdistrictName || '');
    const locClean = normalizeRegionName(inc.locationName || '');
    return (
      (subClean && (subClean === targetClean || subClean.includes(targetClean) || targetClean.includes(subClean))) ||
      (locClean && locClean.includes(targetClean))
    );
  });
}

/**
 * Aggregate recovery & damage metrics for the active region.
 */
export function getRegionRecoverySummary(
  incidents: DisasterIncident[],
  selectedDistrict: AdminFeature | null
): RecoverySummary {
  const scoped = filterIncidentsByDistrict(incidents, selectedDistrict);
  const totalIncidents = scoped.length;
  const handledCount = scoped.filter((inc) => inc.status === 'Telah Tertangani').length;
  const activeRecoveryCount = Math.max(0, totalIncidents - handledCount);
  const totalAffectedVictims = scoped.reduce((sum, inc) => sum + (inc.affectedVictims || 0), 0);
  const totalEvacuatedPeople = scoped.reduce((sum, inc) => sum + (inc.evacuatedPeople || 0), 0);
  const totalDamagedHouses = scoped.reduce((sum, inc) => sum + (inc.damagedHouses || 0), 0);
  const recoveryProgressPct =
    totalIncidents > 0 ? Math.round((handledCount / totalIncidents) * 100) : 100;

  return {
    totalIncidents,
    activeRecoveryCount,
    handledCount,
    totalAffectedVictims,
    totalEvacuatedPeople,
    totalDamagedHouses,
    recoveryProgressPct,
  };
}
