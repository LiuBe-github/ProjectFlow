import { db } from '../db';
import { links } from '../db/schema';
import { eq } from 'drizzle-orm';
import { NotFoundError } from '../lib/errors';

export const linkService = {
  findByProject(projectId: number) {
    return db.select().from(links).where(eq(links.projectId, projectId)).all();
  },

  findById(id: number) {
    const link = db.select().from(links).where(eq(links.id, id)).get();
    if (!link) throw new NotFoundError('链接不存在');
    return link;
  },

  create(projectId: number, data: { title: string; url: string }) {
    const now = new Date();
    return db
      .insert(links)
      .values({
        projectId,
        title: data.title,
        url: data.url,
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();
  },

  update(id: number, data: Partial<{ title: string; url: string }>) {
    const existing = db.select().from(links).where(eq(links.id, id)).get();
    if (!existing) throw new NotFoundError('链接不存在');

    const updateData: Record<string, any> = { updatedAt: new Date() };
    if (data.title !== undefined) updateData.title = data.title;
    if (data.url !== undefined) updateData.url = data.url;

    return db
      .update(links)
      .set(updateData)
      .where(eq(links.id, id))
      .returning()
      .get();
  },

  remove(id: number): void {
    const existing = db.select().from(links).where(eq(links.id, id)).get();
    if (!existing) throw new NotFoundError('链接不存在');
    db.delete(links).where(eq(links.id, id)).run();
  },
};
