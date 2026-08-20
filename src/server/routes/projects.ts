import { Hono } from 'hono';
import { projectService } from '../services/project.service';
import { AppError, NotFoundError } from '../lib/errors';
import { ProjectInputSchema } from '../lib/validators';
import type { ProjectDTO } from '@shared/types';

// Import nested sub-routes
import tasksRoute from './tasks';
import gitRoute from './git';
import notesRoute from './notes';
import linksRoute from './links';

const app = new Hono();

// GET / - List projects with optional filters
app.get('/', (c) => {
  const status = c.req.query('status');
  const tag = c.req.query('tag');
  const keyword = c.req.query('keyword');
  const result = projectService.findAll({ status, tag, keyword });
  return c.json(result);
});

// POST / - Create project
app.post('/', async (c) => {
  const body = await c.req.json();
  const parsed = ProjectInputSchema.safeParse(body);
  if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', parsed.error.message);

  const result = projectService.create(parsed.data);
  return c.json(result, 201);
});

// GET /:id - Project detail
app.get('/:id', (c) => {
  const id = Number(c.req.param('id'));
  const result = projectService.findById(id);
  return c.json(result);
});

// PATCH /:id - Update project
app.patch('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json();
  const parsed = ProjectInputSchema.partial().safeParse(body);
  if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', parsed.error.message);

  const result = projectService.update(id, parsed.data);
  return c.json(result);
});

// DELETE /:id - Delete project
app.delete('/:id', (c) => {
  const id = Number(c.req.param('id'));
  projectService.remove(id);
  return c.body(null, 204);
});

// Nested sub-routes
app.route('/:id/tasks', tasksRoute);
app.route('/:id/git', gitRoute);
app.route('/:id/notes', notesRoute);
app.route('/:id/links', linksRoute);

export default app;
