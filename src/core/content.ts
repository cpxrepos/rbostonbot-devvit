export const STATUS_MARKER = '### Boston Status Update ###';

export const DISCUSSION_PREFACE = `Hey [r/Boston](https://www.reddit.com/r/Boston/)

This thread is for chatting about what is going on in Boston this week. This includes the news about today's commute, what is going on around Boston, commonly asked questions, as well as a general free chat throughout the week.

Example topics include:

* Regularly asked questions
* Best places to go for a hike/walk in or around Boston
* Best places to go out to eat or drink
* Things going on in and around Boston
* General questions that you feel do not require an entire thread
* Music you have been listening to lately, or shows you have started watching
* Skyline or sunset pictures

Here are some useful links as well:

1. [The weather](https://darksky.net/forecast/42.3555,-71.0486/us12/en)
2. [MBTA alerts and delays](https://www.mbta.com/alerts/subway?alerts_timeframe=current)

Please be civil and keep things SFW.

Self promotion of Boston related events, activities, and news is allowed so long as the event is happening within the next 7 days and not a regularly occurring event.

If there is something you'd like to see here please [message the moderators](https://www.reddit.com/message/compose?to=%2Fr%2FBoston) and let us know.`;

export type MbtaAlert = {
  header: string;
  serviceEffect: string;
  severity: number;
  timeframe: string;
};

export type WeatherSnapshot = {
  currentTempF: number;
  currentFeelsLikeF: number;
  nextHourTempF: number;
  nextHourCondition: string;
  maxTempF: number;
  minTempF: number;
  averageTempF: number;
  condition: string;
  chanceOfRain: number;
  sunrise: string;
  sunset: string;
  airQualityIndex: number;
  pm25: number;
  pm10: number;
  ozone: number;
  carbonMonoxide: number;
  nitrogenDioxide: number;
  sulfurDioxide: number;
};

const AQI_CATEGORIES: Readonly<Record<number, string>> = {
  1: 'Good',
  2: 'Moderate',
  3: 'Unhealthy for Sensitive Groups',
  4: 'Unhealthy',
  5: 'Very Unhealthy',
  6: 'Hazardous',
};

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function formatMbtaAlerts(alerts: readonly MbtaAlert[], minimumSeverity: number): string {
  const relevantAlerts = alerts.filter(
    (alert) =>
      alert.severity >= minimumSeverity &&
      !alert.serviceEffect.toLocaleLowerCase('en-US').includes('change'),
  );

  if (relevantAlerts.length === 0) {
    return 'No current delays on the MBTA.';
  }

  const details = relevantAlerts.map(
    (alert) => `**${alert.serviceEffect}** - ${alert.timeframe}\n\nCause: ${alert.header}`,
  );

  return `# Current delays on the MBTA:\n\n${details.join('\n\n')}`;
}

export function formatWeather(snapshot: WeatherSnapshot): string {
  const aqiCategory = AQI_CATEGORIES[snapshot.airQualityIndex] ?? 'Hazardous';

  return `### Daily Weather Forecast for Today in Boston ###

Current Temperature is **${formatNumber(snapshot.currentTempF)}°F** but it feels like **${formatNumber(snapshot.currentFeelsLikeF)}°F**

The next hour will be **${formatNumber(snapshot.nextHourTempF)}°F** and **${snapshot.nextHourCondition.trim()}**

**Daily Forecast**

* Max Temperature: ${formatNumber(snapshot.maxTempF)}°F

* Min Temperature: ${formatNumber(snapshot.minTempF)}°F

* Avg Temperature: ${formatNumber(snapshot.averageTempF)}°F

* Condition: ${snapshot.condition}

* Chance of Rain: ${formatNumber(snapshot.chanceOfRain)}%

* Sunrise Time: ${snapshot.sunrise}

* Sunset Time: ${snapshot.sunset}

### Air Quality Index (AQI) ###

* **AQI Level:** ${aqiCategory} (${snapshot.airQualityIndex}/6)

* **PM2.5:** ${formatNumber(snapshot.pm25)} µg/m³

* **PM10:** ${formatNumber(snapshot.pm10)} µg/m³

* **Ozone (O3):** ${formatNumber(snapshot.ozone)} µg/m³

* **Carbon Monoxide (CO):** ${formatNumber(snapshot.carbonMonoxide)} µg/m³

* **Nitrogen Dioxide (NO2):** ${formatNumber(snapshot.nitrogenDioxide)} µg/m³

* **Sulfur Dioxide (SO2):** ${formatNumber(snapshot.sulfurDioxide)} µg/m³`;
}

export function formatBostonTimestamp(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
    minute: '2-digit',
    month: '2-digit',
    second: '2-digit',
    timeZone: 'America/New_York',
    timeZoneName: 'short',
    year: 'numeric',
  }).formatToParts(date);

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}:${values.second} ${values.timeZoneName}`;
}

export function composeFullUpdate(
  weatherText: string,
  mbtaText: string,
  updatedAt: Date,
): string {
  const status = `${STATUS_MARKER}

Last Update: ${formatBostonTimestamp(updatedAt)}

________________

${weatherText}

________________

${mbtaText}

________________

This update was made by a bot. If the bot is broken please [message the mods](https://www.reddit.com/message/compose/?to=/r/boston).`;

  return `${DISCUSSION_PREFACE}\n\n${status}`;
}
