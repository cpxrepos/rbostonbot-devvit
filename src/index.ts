import { serve } from '@hono/node-server';
import { createServer, getServerPort } from '@devvit/web/server';
import { Hono } from 'hono';

import { scheduler } from './routes/scheduler.ts';

const app = new Hono();
const internal = new Hono();

internal.route('/scheduler', scheduler);
app.route('/internal', internal);

serve({
  fetch: app.fetch,
  createServer,
  port: getServerPort(),
});
