import { HazardType, WeatherAlertStatus } from '../types';

interface CachedWeatherEntry {
  fetchedAt: number;
  data: {
    currentTempC: number;
    currentRainMm: number;
    rain24hMm: number;
    maxHourlyRainMm: number;
    weatherSummary: string;
    source: 'open-meteo' | 'fallback';
  };
}

const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;
const weatherCache = new Map<string, CachedWeatherEntry>();

function buildAlertAssessment(
  raw: CachedWeatherEntry['data'],
  locationLabel: string,
  dominantRiskClass: 'Rendah' | 'Sedang' | 'Tinggi',
  activeHazard: HazardType
): WeatherAlertStatus {
  const { rain24hMm, maxHourlyRainMm } = raw;
  const isWetHazard = activeHazard === 'landslide' || activeHazard === 'flood' || activeHazard === 'flashflood';

  let level: WeatherAlertStatus['level'] = 'Normal';
  let label = 'Kondisi Cuaca Relatif Kondusif';
  let description =
    'Curah hujan prakiraan 24 jam tergolong rendah. Tetap lakukan pemantauan rutin pada lereng dan saluran drainase.';

  if ((rain24hMm >= 50 || maxHourlyRainMm >= 15) && (dominantRiskClass === 'Tinggi' || isWetHazard)) {
    level = 'Siaga Preventif';
    label = 'Siaga Hujan Lebat di Zona Rawan';
    description =
      'Akumulasi hujan 24 jam berpotensi memicu kejenuhan tanah / luapan sungai. Aktifkan pemantauan warga, jalur evakuasi, dan kesiapan shelter terdekat.';
  } else if (
    rain24hMm >= 20 ||
    maxHourlyRainMm >= 7 ||
    (rain24hMm >= 10 && dominantRiskClass === 'Tinggi')
  ) {
    level = 'Waspada';
    label = 'Waspada Peningkatan Curah Hujan';
    description =
      'Terdeteksi potensi hujan menengah hingga lebat dalam 24 jam ke depan. Periksa kondisi drainase lereng, retakan tanah, dan tinggi muka air.';
  }

  return {
    level,
    label,
    description,
    currentTempC: raw.currentTempC,
    currentRainMm: raw.currentRainMm,
    rain24hMm: raw.rain24hMm,
    maxHourlyRainMm: raw.maxHourlyRainMm,
    weatherSummary: raw.weatherSummary,
    locationLabel,
    source: raw.source,
    updatedAt: new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

export async function fetchWeatherAlertStatus(
  lat: number,
  lng: number,
  locationLabel: string,
  dominantRiskClass: 'Rendah' | 'Sedang' | 'Tinggi' = 'Sedang',
  activeHazard: HazardType = 'landslide'
): Promise<WeatherAlertStatus> {
  const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < WEATHER_CACHE_TTL_MS) {
    return buildAlertAssessment(cached.data, locationLabel, dominantRiskClass, activeHazard);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,precipitation,rain&hourly=precipitation&forecast_days=2&timezone=Asia%2FJakarta`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    const currentTempC = Number((json?.current?.temperature_2m ?? 25).toFixed(1));
    const currentRainMm = Number((json?.current?.precipitation ?? json?.current?.rain ?? 0).toFixed(1));

    const hourlyPrecip: number[] = Array.isArray(json?.hourly?.precipitation)
      ? json.hourly.precipitation.slice(0, 24).map((v: any) => Number(v) || 0)
      : [];

    const rain24hMm = Number(hourlyPrecip.reduce((sum, v) => sum + v, 0).toFixed(1));
    const maxHourlyRainMm = Number((hourlyPrecip.length > 0 ? Math.max(...hourlyPrecip) : 0).toFixed(1));

    const weatherSummary =
      maxHourlyRainMm >= 10
        ? 'Berpotensi Hujan Lebat'
        : rain24hMm >= 5
        ? 'Berawan / Hujan Ringan-Sedang'
        : 'Cerah Berawan';

    const data: CachedWeatherEntry['data'] = {
      currentTempC,
      currentRainMm,
      rain24hMm,
      maxHourlyRainMm,
      weatherSummary,
      source: 'open-meteo',
    };

    weatherCache.set(cacheKey, { fetchedAt: Date.now(), data });
    return buildAlertAssessment(data, locationLabel, dominantRiskClass, activeHazard);
  } catch {
    const fallbackData: CachedWeatherEntry['data'] = {
      currentTempC: 24.5,
      currentRainMm: 0.4,
      rain24hMm: 14.2,
      maxHourlyRainMm: 4.5,
      weatherSummary: 'Prakiraan Musiman (Mode Offline)',
      source: 'fallback',
    };
    return buildAlertAssessment(fallbackData, locationLabel, dominantRiskClass, activeHazard);
  } finally {
    clearTimeout(timeoutId);
  }
}
