import { db } from '../db';
import { tasks } from '../db/schema';
import { eq, and, asc, max } from 'drizzle-orm';
import { NotFoundError } from '../lib/errors';

export const taskService = {
  findByProject(projectId: number) {
    return db
      .select()
      .from(tasks)
      .where(eq(tasks.projectId, projectId))
      .orderBy(asc(tasks.order))
      .all();
  },

  findById(id: number) {
    const task = db.select().from(tasks).where(eq(tasks.id, id)).get();
    if (!task) throw new NotFoundError('任务不存在');
    return task;
  },

  create(projectId: number, data: { title: string; status?: string; priority?: string; description?: string | null; order?: number }) {
    // Auto-calculate order if not provided
    let order = data.order;
    if (order === undefined) {
      const maxOrderResult = db
        .select({ maxOrder: max(tasks.order) })
        .from(tasks)
        .where(
          and(
            eq(tasks.projectId, projectId),
            eq(tasks.status, (data.status as 'todo' | 'in_progress' | 'done') ?? 'todo'),
          ),
        )
        .get();
      order = (maxOrderResult?.maxOrder ?? -1) + 1;
    }

    const now = new Date();
    return db
      .insert(tasks)
      .values({
        projectId,
        title: data.title,
        status: (data.status as 'todo' | 'in_progress' | 'done') ?? 'todo',
        priority: (data.priority as 'high' | 'medium' | 'low') ?? 'medium',
        description: data.description ?? null,
        order,
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();
  },

  update(id: number, data: Partial<{ title: string; status: string; priority: string; description: string | null; order: number }>) {
    const existing = db.select().from(tasks).where(eq(tasks.id, id)).get();
    if (!existing) throw new NotFoundError('任务不存在');

    const updateData: Record<string, any> = { updatedAt: new Date() };
    if (data.title !== undefined) updateData.title = data.title;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.order !== undefined) updateData.order = data.order;

    return db
      .update(tasks)
      .set(updateData)
      .where(eq(tasks.id, id))
      .returning()
      .get();
  },

  remove(id: number): void {
    const existing = db.select().from(tasks).where(eq(tasks.id, id)).get();
    if (!existing) throw new NotFoundError('任务不存在');
    db.delete(tasks).where(eq(tasks.id, id)).run();
  },

  reorder(items: { id: number; order: number }[]) {
    for (const item of items) {
      db.update(tasks)
        .set({ order: item.order, updatedAt: new Date() })
        .where(eq(tasks.id, item.id))
        .run();
    }
  },
};
