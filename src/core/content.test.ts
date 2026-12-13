import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DISCUSSION_PREFACE,
  STATUS_MARKER,
  composeFullUpdate,
  formatBostonTimestamp,
  formatMbtaAlerts,
  formatWeather,
  type WeatherSnapshot,
} from './content.ts';

const weather: WeatherSnapshot = {
  currentTempF: 70,
  currentFeelsLikeF: 71.5,
  nextHourTempF: 72,
  nextHourCondition: ' Sunny ',
  maxTempF: 78,
  minTempF: 61,
  averageTempF: 69.5,
  condition: 'Partly cloudy',
  chanceOfRain: 20,
  sunrise: '06:30 AM',
  sunset: '06:45 PM',
  airQualityIndex: 2,
  pm25: 4.25,
  pm10: 7,
  ozone: 33,
  carbonMonoxide: 201,
  nitrogenDioxide: 9,
  sulfurDioxide: 1,
};

test('filters low-severity and service-change MBTA alerts', () => {
  const output = formatMbtaAlerts(
    [
      { header: 'Signal issue', serviceEffect: 'Red Line delays', severity: 5, timeframe: 'Ongoing' },
      { header: 'Minor', serviceEffect: 'Orange Line delays', severity: 0, timeframe: 'Ongoing' },
      { header: 'Shuttle', serviceEffect: 'Route change', severity: 8, timeframe: 'Today' },
    ],
    1,
  );

  assert.match(output, /Red Line delays/);
  assert.doesNotMatch(output, /Orange Line delays/);
  assert.doesNotMatch(output, /Route change/);
});

test('reports no MBTA delays when all alerts are filtered out', () => {
  assert.equal(formatMbtaAlerts([], 1), 'No current delays on the MBTA.');
});

test('formats the weather and trims the hourly condition', () => {
  const output = formatWeather(weather);
  assert.match(output, /next hour will be \*\*72°F\*\* and \*\*Sunny\*\*/);
  assert.match(output, /AQI Level:\*\* Moderate \(2\/6\)/);
});

test('formats timestamps in Boston with the correct daylight-saving abbreviation', () => {
  assert.equal(formatBostonTimestamp(new Date('2026-07-01T16:00:00Z')), '2026-07-01 12:00:00 EDT');
  assert.equal(formatBostonTimestamp(new Date('2026-01-01T17:00:00Z')), '2026-01-01 12:00:00 EST');
});

test('places the discussion preface before the status marker', () => {
  const output = composeFullUpdate('weather', 'transit', new Date('2026-01-01T17:00:00Z'));
  assert.ok(output.startsWith(DISCUSSION_PREFACE));
  assert.ok(output.indexOf(DISCUSSION_PREFACE) < output.indexOf(STATUS_MARKER));
  assert.match(output, /weather[\s\S]*transit/);
});
