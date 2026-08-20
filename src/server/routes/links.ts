import { Hono } from 'hono';
import { linkService } from '../services/link.service';
import { AppError, NotFoundError } from '../lib/errors';
import { LinkInputSchema } from '../lib/validators';

const app = new Hono();

// GET / - List links for project
app.get('/', (c) => {
  const projectId = Number(c.req.param('id'));
  const result = linkService.findByProject(projectId);
  return c.json(result);
});

// POST / - Create link
app.post('/', async (c) => {
  const projectId = Number(c.req.param('id'));
  const body = await c.req.json();
  const parsed = LinkInputSchema.safeParse(body);
  if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', parsed.error.message);

  const result = linkService.create(projectId, parsed.data);
  return c.json(result, 201);
});

// PATCH /:linkId - Update link
app.patch('/:linkId', async (c) => {
  const linkId = Number(c.req.param('linkId'));
  const body = await c.req.json();
  const parsed = LinkInputSchema.partial().safeParse(body);
  if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', parsed.error.message);

  const result = linkService.update(linkId, parsed.data);
  return c.json(result);
});

// DELETE /:linkId - Delete link
app.delete('/:linkId', (c) => {
  const linkId = Number(c.req.param('linkId'));
  linkService.remove(linkId);
  return c.body(null, 204);
});

export default app;
