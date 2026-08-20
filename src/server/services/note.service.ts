import { db } from '../db';
import { notes } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import { NotFoundError } from '../lib/errors';

export const noteService = {
  findByProject(projectId: number) {
    return db.select().from(notes).where(eq(notes.projectId, projectId)).all();
  },

  findById(id: number) {
    const note = db.select().from(notes).where(eq(notes.id, id)).get();
    if (!note) throw new NotFoundError('笔记不存在');
    return note;
  },

  create(projectId: number, data: { title?: string; content?: string }) {
    const now = new Date();
    return db
      .insert(notes)
      .values({
        projectId,
        title: data.title ?? '未命名笔记',
        content: data.content ?? '',
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();
  },

  update(id: number, data: Partial<{ title: string; content: string }>) {
    const existing = db.select().from(notes).where(eq(notes.id, id)).get();
    if (!existing) throw new NotFoundError('笔记不存在');

    const updateData: Record<string, any> = { updatedAt: new Date() };
    if (data.title !== undefined) updateData.title = data.title;
    if (data.content !== undefined) updateData.content = data.content;

    return db
      .update(notes)
      .set(updateData)
      .where(eq(notes.id, id))
      .returning()
      .get();
  },

  remove(id: number): void {
    const existing = db.select().from(notes).where(eq(notes.id, id)).get();
    if (!existing) throw new NotFoundError('笔记不存在');
    db.delete(notes).where(eq(notes.id, id)).run();
  },
};
