import { Hono } from 'hono';
import { gitService } from '../services/git.service';

const app = new Hono();

// GET /status - Git status for project
app.get('/status', async (c) => {
  const projectId = Number(c.req.param('id'));
  const result = await gitService.getStatus(projectId);
  return c.json(result);
});

// GET /log - Recent commits
app.get('/log', async (c) => {
  const projectId = Number(c.req.param('id'));
  const maxCount = Number(c.req.query('max') ?? 10);
  const result = await gitService.getLog(projectId, maxCount);
  return c.json(result);
});

// POST /refresh - Clear cache and re-read
app.post('/refresh', (c) => {
  const projectId = Number(c.req.param('id'));
  gitService.refresh(projectId);
  return c.json({ ok: true });
});

export default app;
