import { Hono } from 'hono';
import { taskService } from '../services/task.service';
import { AppError, NotFoundError } from '../lib/errors';
import { TaskInputSchema, TaskReorderSchema } from '../lib/validators';

const app = new Hono();

// GET / - List tasks for project (projectId from parent route param :id)
app.get('/', (c) => {
  const projectId = Number(c.req.param('id'));
  const result = taskService.findByProject(projectId);
  return c.json(result);
});

// POST / - Create task
app.post('/', async (c) => {
  const projectId = Number(c.req.param('id'));
  const body = await c.req.json();
  const parsed = TaskInputSchema.safeParse(body);
  if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', parsed.error.message);

  const result = taskService.create(projectId, parsed.data);
  return c.json(result, 201);
});

// PATCH /reorder - Batch reorder tasks
app.patch('/reorder', async (c) => {
  const body = await c.req.json();
  const parsed = TaskReorderSchema.safeParse(body);
  if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', parsed.error.message);

  taskService.reorder(parsed.data.items);
  return c.json({ ok: true });
});

// PATCH /:taskId - Update task
app.patch('/:taskId', async (c) => {
  const taskId = Number(c.req.param('taskId'));
  const body = await c.req.json();
  const parsed = TaskInputSchema.partial().safeParse(body);
  if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', parsed.error.message);

  const result = taskService.update(taskId, parsed.data);
  return c.json(result);
});

// DELETE /:taskId - Delete task
app.delete('/:taskId', (c) => {
  const taskId = Number(c.req.param('taskId'));
  taskService.remove(taskId);
  return c.body(null, 204);
});

export default app;
