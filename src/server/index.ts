import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { config } from './config';
import { errorHandler } from './lib/errors';

// Import routes
import projectsRoute from './routes/projects';
import tagsRoute from './routes/tags';

const app = new Hono();

// Error handling
app.onError(errorHandler);

// API routes
app.route('/api/projects', projectsRoute);
app.route('/api/tags', tagsRoute);

// Health check
app.get('/api/health', (c) => c.json({ status: 'ok' }));

// Serve static files in production
app.use(
  '/*',
  serveStatic({
    root: './dist/web',
  }),
);

// Fallback to index.html for SPA
app.get('*', (c) => {
  try {
    const html = readFileSync(resolve('./dist/web/index.html'), 'utf-8');
    return c.html(html);
  } catch {
    return c.text('Not Found', 404);
  }
});

console.log(`🚀 Server starting at http://${config.host}:${config.port}`);
serve({
  fetch: app.fetch,
  port: config.port,
  hostname: config.host,
});
