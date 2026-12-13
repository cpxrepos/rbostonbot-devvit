import {
  formatMbtaAlerts,
  formatWeather,
  type MbtaAlert,
  type WeatherSnapshot,
} from './content.ts';

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredRecord(parent: JsonRecord, key: string): JsonRecord {
  const value = parent[key];
  if (!isRecord(value)) throw new Error(`WeatherAPI response is missing ${key}`);
  return value;
}

function requiredArray(parent: JsonRecord, key: string): unknown[] {
  const value = parent[key];
  if (!Array.isArray(value)) throw new Error(`API response is missing ${key}`);
  return value;
}

function requiredNumber(parent: JsonRecord, key: string): number {
  const value = parent[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`API response has an invalid ${key}`);
  }
  return value;
}

function requiredString(parent: JsonRecord, key: string): string {
  const value = parent[key];
  if (typeof value !== 'string') throw new Error(`API response has an invalid ${key}`);
  return value;
}

async function fetchJson(url: URL, serviceName: string): Promise<unknown> {
  const response = await fetch(url, { signal: AbortSignal.timeout(8_000) });
  if (!response.ok) {
    throw new Error(`${serviceName} returned HTTP ${response.status}`);
  }
  return await response.json();
}

export async function fetchMbtaStatus(apiKey: string, minimumSeverity: number): Promise<string> {
  const url = new URL('https://api-v3.mbta.com/alerts');
  if (apiKey.trim()) url.searchParams.set('api_key', apiKey.trim());
  url.searchParams.set('filter[route_type]', '0,1');
  url.searchParams.set('sort', 'created_at');
  url.searchParams.set('page[limit]', '10');

  const payload = await fetchJson(url, 'MBTA API');
  if (!isRecord(payload)) throw new Error('MBTA API returned an invalid response');

  const alerts: MbtaAlert[] = requiredArray(payload, 'data').flatMap((item) => {
    if (!isRecord(item) || !isRecord(item.attributes)) return [];
    const attributes = item.attributes;
    const header = attributes.header;
    const serviceEffect = attributes.service_effect;
    const severity = attributes.severity;
    const timeframe = attributes.timeframe;
    if (
      typeof header !== 'string' ||
      typeof serviceEffect !== 'string' ||
      typeof severity !== 'number' ||
      typeof timeframe !== 'string'
    ) {
      return [];
    }
    return [{ header, serviceEffect, severity, timeframe }];
  });

  return formatMbtaAlerts(alerts, minimumSeverity);
}

export async function fetchWeatherStatus(apiKey: string, now: Date): Promise<string> {
  if (!apiKey.trim()) throw new Error('WeatherAPI key is not configured');

  const url = new URL('https://api.weatherapi.com/v1/forecast.json');
  url.searchParams.set('key', apiKey.trim());
  url.searchParams.set('q', 'Boston');
  url.searchParams.set('days', '2');
  url.searchParams.set('aqi', 'yes');
  url.searchParams.set('alerts', 'no');

  const payload = await fetchJson(url, 'WeatherAPI');
  if (!isRecord(payload)) throw new Error('WeatherAPI returned an invalid response');

  const current = requiredRecord(payload, 'current');
  const forecast = requiredRecord(payload, 'forecast');
  const forecastDays = requiredArray(forecast, 'forecastday');
  const firstDayValue = forecastDays[0];
  if (!isRecord(firstDayValue)) throw new Error('WeatherAPI response has no forecast day');
  const firstDay = firstDayValue;
  const day = requiredRecord(firstDay, 'day');
  const astro = requiredRecord(firstDay, 'astro');
  const condition = requiredRecord(day, 'condition');
  const currentAirQuality = requiredRecord(current, 'air_quality');

  const hourly = forecastDays.flatMap((forecastDay) => {
    if (!isRecord(forecastDay) || !Array.isArray(forecastDay.hour)) return [];
    return forecastDay.hour.filter(isRecord);
  });
  const nextHour = hourly
    .filter((hour) => requiredNumber(hour, 'time_epoch') * 1_000 > now.getTime())
    .sort((left, right) => requiredNumber(left, 'time_epoch') - requiredNumber(right, 'time_epoch'))[0];
  if (!nextHour) throw new Error('WeatherAPI response has no future hourly forecast');
  const nextHourCondition = requiredRecord(nextHour, 'condition');

  const snapshot: WeatherSnapshot = {
    currentTempF: requiredNumber(current, 'temp_f'),
    currentFeelsLikeF: requiredNumber(current, 'feelslike_f'),
    nextHourTempF: requiredNumber(nextHour, 'temp_f'),
    nextHourCondition: requiredString(nextHourCondition, 'text'),
    maxTempF: requiredNumber(day, 'maxtemp_f'),
    minTempF: requiredNumber(day, 'mintemp_f'),
    averageTempF: requiredNumber(day, 'avgtemp_f'),
    condition: requiredString(condition, 'text'),
    chanceOfRain: requiredNumber(day, 'daily_chance_of_rain'),
    sunrise: requiredString(astro, 'sunrise'),
    sunset: requiredString(astro, 'sunset'),
    airQualityIndex: requiredNumber(currentAirQuality, 'us-epa-index'),
    pm25: requiredNumber(currentAirQuality, 'pm2_5'),
    pm10: requiredNumber(currentAirQuality, 'pm10'),
    ozone: requiredNumber(currentAirQuality, 'o3'),
    carbonMonoxide: requiredNumber(currentAirQuality, 'co'),
    nitrogenDioxide: requiredNumber(currentAirQuality, 'no2'),
    sulfurDioxide: requiredNumber(currentAirQuality, 'so2'),
  };

  return formatWeather(snapshot);
}
