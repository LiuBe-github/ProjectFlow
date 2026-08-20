import { Hono } from 'hono';
import { and, eq, sql } from 'drizzle-orm';
import { db, sqlite } from '../db';
import { projectTags, tags } from '../db/schema';
import { BadRequestError, ConflictError, NotFoundError } from '../lib/errors';
import { normalizeTagName } from '../lib/validators';

const app = new Hono();

// GET / - 列出所有标签（含使用次数）
app.get('/', (c) => {
  const result = db
    .select({
      id: tags.id,
      name: tags.name,
      usedCount: sql<number>`(SELECT COUNT(*) FROM project_tags pt WHERE pt.tag_id = ${tags.id})`,
    })
    .from(tags)
    .all();
  return c.json(result);
});

// POST / - 新建标签
app.post('/', async (c) => {
  const body = await c.req.json<{ name?: string }>().catch(() => ({}) as { name?: string });
  const name = normalizeTagName(body?.name ?? '');
  if (!name) throw new BadRequestError('标签名不能为空');
  if (name.length > 20) throw new BadRequestError('标签名最多 20 个字符');
  const existing = db.select().from(tags).where(eq(tags.name, name)).get();
  if (existing) throw new ConflictError('已存在同名标签');
  const created = db.insert(tags).values({ name }).returning().get();
  return c.json(created, 201);
});

// POST /merge - 合并标签：把 sourceId 的关联迁移到 targetName（不存在则创建），随后删除 source
app.post('/merge', async (c) => {
  const body = await c.req
    .json<{ sourceId?: number; targetName?: string }>()
    .catch(() => ({}) as { sourceId?: number; targetName?: string });
  const sourceId = Number(body?.sourceId);
  const targetName = normalizeTagName(body?.targetName ?? '');
  if (!Number.isInteger(sourceId) || !targetName) throw new BadRequestError('合并参数无效');

  const source = db.select().from(tags).where(eq(tags.id, sourceId)).get();
  if (!source) throw new NotFoundError('标签不存在');
  if (source.name === targetName) throw new BadRequestError('来源与目标标签相同');

  let target = db.select().from(tags).where(eq(tags.name, targetName)).get();

  sqlite.transaction(() => {
    if (!target) {
      target = db.insert(tags).values({ name: targetName }).returning().get();
    }
    const links = db.select().from(projectTags).where(eq(projectTags.tagId, sourceId)).all();
    for (const link of links) {
      const dup = db
        .select()
        .from(projectTags)
        .where(and(eq(projectTags.projectId, link.projectId), eq(projectTags.tagId, target!.id)))
        .get();
      if (dup) {
        db.delete(projectTags)
          .where(and(eq(projectTags.projectId, link.projectId), eq(projectTags.tagId, sourceId)))
          .run();
      } else {
        db.update(projectTags)
          .set({ tagId: target!.id })
          .where(and(eq(projectTags.projectId, link.projectId), eq(projectTags.tagId, sourceId)))
          .run();
      }
    }
    db.delete(tags).where(eq(tags.id, sourceId)).run();
  })();

  return c.json({ ok: true });
});

// DELETE /:id - 删除标签（项目关联级联删除）
app.delete('/:id', (c) => {
  const id = Number(c.req.param('id'));
  const tag = db.select().from(tags).where(eq(tags.id, id)).get();
  if (!tag) throw new NotFoundError('标签不存在');
  db.delete(tags).where(eq(tags.id, id)).run();
  return c.json({ ok: true });
});

export default app;
