import { context, settings } from '@devvit/web/server';
import type { TaskRequest, TaskResponse } from '@devvit/web/server';
import { Hono } from 'hono';

import { composeFullUpdate } from '../core/content.ts';
import { cleanCrowdControlComments } from '../core/moderation.ts';
import { updateWeeklyDiscussion } from '../core/reddit-updater.ts';
import { fetchMbtaStatus, fetchWeatherStatus } from '../core/services.ts';

export const scheduler = new Hono();

function requireInstallationContext(): {
  appSlug: string;
  subredditName: string;
} {
  const { appSlug, subredditName } = context;
  if (!appSlug || !subredditName) {
    throw new Error('The scheduler did not receive an app installation context');
  }
  return { appSlug, subredditName };
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function serviceText(result: PromiseSettledResult<string>, fallback: string, service: string): string {
  if (result.status === 'fulfilled') return result.value;
  console.error(`${service} request failed:`, result.reason);
  return fallback;
}

scheduler.post('/update-boston-status', async (c) => {
  await c.req.json<TaskRequest>();
  const { appSlug, subredditName } = requireInstallationContext();
  const [mbtaApiKey, weatherApiKey, minimumSeverityValue, titleValue] = await Promise.all([
    settings.get('mbtaApiKey'),
    settings.get('weatherApiKey'),
    settings.get('minimumMbtaSeverity'),
    settings.get('weeklyThreadTitle'),
  ]);

  const weatherKey = asString(weatherApiKey, '');
  if (!weatherKey) throw new Error('WeatherAPI key is not configured');

  const now = new Date();
  const [weatherResult, mbtaResult] = await Promise.allSettled([
    fetchWeatherStatus(weatherKey, now),
    fetchMbtaStatus(asString(mbtaApiKey, ''), asNumber(minimumSeverityValue, 1)),
  ]);
  const weatherText = serviceText(
    weatherResult,
    'Failed to fetch weather data. Please try again later.',
    'WeatherAPI',
  );
  const mbtaText = serviceText(
    mbtaResult,
    'Failed to fetch MBTA data. Please try again later.',
    'MBTA API',
  );
  const result = await updateWeeklyDiscussion({
    appSlug,
    subredditName,
    text: composeFullUpdate(weatherText, mbtaText, now),
    titleText: asString(titleValue, 'Weekly Discussion Thread'),
  });

  console.log('Boston status update result:', result);
  return c.json<TaskResponse>({ status: result.action }, 200);
});

scheduler.post('/clean-crowd-control', async (c) => {
  await c.req.json<TaskRequest>();
  const { subredditName } = requireInstallationContext();
  const enabled = await settings.get('crowdControlCleanupEnabled');
  if (enabled === false) {
    return c.json<TaskResponse>({ status: 'disabled' }, 200);
  }

  const result = await cleanCrowdControlComments(subredditName);
  console.log('Crowd Control cleanup result:', result);
  return c.json<TaskResponse>({
    status: `checked-${result.checked}-marked-spam-${result.markedSpam}`,
  });
});
