import { Hono } from 'hono';
import { noteService } from '../services/note.service';
import { AppError, NotFoundError } from '../lib/errors';
import { NoteInputSchema } from '../lib/validators';

const app = new Hono();

// GET / - List notes for project
app.get('/', (c) => {
  const projectId = Number(c.req.param('id'));
  const result = noteService.findByProject(projectId);
  return c.json(result);
});

// POST / - Create note
app.post('/', async (c) => {
  const projectId = Number(c.req.param('id'));
  const body = await c.req.json();
  const parsed = NoteInputSchema.partial().safeParse(body);
  if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', parsed.error.message);

  const result = noteService.create(projectId, parsed.data);
  return c.json(result, 201);
});

// GET /:noteId - Note detail
app.get('/:noteId', (c) => {
  const noteId = Number(c.req.param('noteId'));
  const result = noteService.findById(noteId);
  return c.json(result);
});

// PATCH /:noteId - Update note
app.patch('/:noteId', async (c) => {
  const noteId = Number(c.req.param('noteId'));
  const body = await c.req.json();
  const parsed = NoteInputSchema.partial().safeParse(body);
  if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', parsed.error.message);

  const result = noteService.update(noteId, parsed.data);
  return c.json(result);
});

// DELETE /:noteId - Delete note
app.delete('/:noteId', (c) => {
  const noteId = Number(c.req.param('noteId'));
  noteService.remove(noteId);
  return c.body(null, 204);
});

export default app;
