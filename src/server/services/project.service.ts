import fs from 'fs';
import path from 'path';
import { db } from '../db';
import { projects, projectTags, tags } from '../db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { BadRequestError, NotFoundError, ConflictError } from '../lib/errors';
import { normalizeTagName } from '../lib/validators';
import type { ProjectDTO, TagDTO } from '@shared/types';

function checkPathExists(localPath: string): boolean {
  return fs.existsSync(localPath);
}

function checkIsGitRepo(localPath: string): boolean {
  return fs.existsSync(path.join(localPath, '.git'));
}

function parseTechStack(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((s): s is string => typeof s === 'string' && s.length > 0);
    }
  } catch {
    // fall through to legacy comma-separated parsing
  }
  return raw
    .split(/[,，]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function serializeTechStack(techStack: string[] | undefined): string | null {
  if (!techStack || techStack.length === 0) return null;
  return JSON.stringify(techStack.map((s) => s.trim()).filter(Boolean));
}

function toDTO(row: typeof projects.$inferSelect, tagList: TagDTO[] = []): ProjectDTO {
  return {
    id: row.id,
    name: row.name,
    localPath: row.localPath,
    status: row.status,
    startDate: row.startDate.getTime(),
    dueDate: row.dueDate ? row.dueDate.getTime() : null,
    techStack: parseTechStack(row.techStack),
    gitRepoUrl: row.gitRepoUrl,
    description: row.description,
    createdAt: row.createdAt.getTime(),
    updatedAt: row.updatedAt.getTime(),
    pathExists: checkPathExists(row.localPath),
    isGitRepo: checkIsGitRepo(row.localPath),
    tags: tagList,
  };
}

function syncTags(projectId: number, tagNames: string[]) {
  // Delete existing associations
  db.delete(projectTags).where(eq(projectTags.projectId, projectId)).run();

  // Re-create associations (normalized & deduplicated to avoid near-duplicate tags)
  const linked = new Set<number>();
  for (const raw of tagNames) {
    const tagName = normalizeTagName(raw);
    if (!tagName || tagName.length > 20) continue;
    let tag = db.select().from(tags).where(eq(tags.name, tagName)).get();
    if (!tag) {
      tag = db.insert(tags).values({ name: tagName }).returning().get();
    }
    if (linked.has(tag.id)) continue;
    linked.add(tag.id);
    db.insert(projectTags).values({ projectId, tagId: tag.id }).run();
  }
}

function validateLocalPath(localPath: string, excludeId?: number) {
  if (!fs.existsSync(localPath)) {
    throw new BadRequestError(`路径不存在: ${localPath}`);
  }
  const existing = db.select().from(projects).where(eq(projects.localPath, localPath)).get();
  if (existing && existing.id !== excludeId) {
    throw new ConflictError(`路径已被项目「${existing.name}」绑定`);
  }
}

function validateDateRange(startDate?: Date, dueDate?: Date | null) {
  if (dueDate && startDate && dueDate < startDate) {
    throw new BadRequestError('预期结束时间不能早于开始时间');
  }
}

function getTagsForProjectSync(projectId: number): TagDTO[] {
  return db
    .select({ id: tags.id, name: tags.name })
    .from(projectTags)
    .innerJoin(tags, eq(projectTags.tagId, tags.id))
    .where(eq(projectTags.projectId, projectId))
    .all();
}

export const projectService = {
  findAll(filter?: { status?: string; tag?: string; keyword?: string }): ProjectDTO[] {
    const conditions = [];
    if (filter?.status) {
      conditions.push(eq(projects.status, filter.status as ProjectDTO['status']));
    }
    if (filter?.keyword) {
      conditions.push(
        sql`(${projects.name} LIKE ${'%' + filter.keyword + '%'} OR ${projects.description} LIKE ${'%' + filter.keyword + '%'})`
      );
    }

    let rows;
    if (conditions.length > 0) {
      rows = db.select().from(projects).where(and(...conditions)).all();
    } else {
      rows = db.select().from(projects).all();
    }

    // Filter by tag if specified (requires join)
    if (filter?.tag) {
      const projectIdsWithTag = db
        .select({ projectId: projectTags.projectId })
        .from(projectTags)
        .innerJoin(tags, eq(projectTags.tagId, tags.id))
        .where(eq(tags.name, filter.tag))
        .all()
        .map((r) => r.projectId);

      rows = rows.filter((r) => projectIdsWithTag.includes(r.id));
    }

    return rows.map((r) => toDTO(r, getTagsForProjectSync(r.id)));
  },

  findById(id: number): ProjectDTO {
    const row = db.select().from(projects).where(eq(projects.id, id)).get();
    if (!row) throw new NotFoundError('项目不存在');
    return toDTO(row, getTagsForProjectSync(id));
  },

  create(data: { name: string; localPath: string; status?: string; tagNames?: string[]; startDate?: Date; dueDate?: Date | null; techStack?: string[]; gitRepoUrl?: string | null; description?: string | null }): ProjectDTO {
    validateLocalPath(data.localPath);
    validateDateRange(data.startDate, data.dueDate);

    const now = new Date();
    const result = db
      .insert(projects)
      .values({
        name: data.name,
        localPath: data.localPath,
        status: (data.status as ProjectDTO['status']) ?? 'developing',
        startDate: data.startDate ?? now,
        dueDate: data.dueDate ?? null,
        techStack: serializeTechStack(data.techStack ?? []),
        gitRepoUrl: data.gitRepoUrl?.trim() || null,
        description: data.description ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();

    if (data.tagNames && data.tagNames.length > 0) {
      syncTags(result.id, data.tagNames);
    }

    return toDTO(result, getTagsForProjectSync(result.id));
  },

  update(id: number, data: { name?: string; localPath?: string; status?: string; tagNames?: string[]; startDate?: Date; dueDate?: Date | null; techStack?: string[]; gitRepoUrl?: string | null; description?: string | null }): ProjectDTO {
    const existing = db.select().from(projects).where(eq(projects.id, id)).get();
    if (!existing) throw new NotFoundError('项目不存在');

    if (data.localPath) {
      validateLocalPath(data.localPath, id);
    }
    validateDateRange(data.startDate, data.dueDate);
    // Re-check range against the persisted startDate when only dueDate is updated
    if (data.dueDate && !data.startDate) {
      validateDateRange(existing.startDate, data.dueDate);
    }

    const updateData: Record<string, any> = { updatedAt: new Date() };
    if (data.name !== undefined) updateData.name = data.name;
    if (data.localPath !== undefined) updateData.localPath = data.localPath;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.startDate !== undefined) updateData.startDate = data.startDate;
    if (data.dueDate !== undefined) updateData.dueDate = data.dueDate;
    if (data.techStack !== undefined) updateData.techStack = serializeTechStack(data.techStack);
    if (data.gitRepoUrl !== undefined) updateData.gitRepoUrl = data.gitRepoUrl?.trim() || null;
    if (data.description !== undefined) updateData.description = data.description;

    const result = db
      .update(projects)
      .set(updateData)
      .where(eq(projects.id, id))
      .returning()
      .get();

    if (data.tagNames !== undefined) {
      syncTags(id, data.tagNames);
    }

    return toDTO(result, getTagsForProjectSync(id));
  },

  remove(id: number): void {
    const existing = db.select().from(projects).where(eq(projects.id, id)).get();
    if (!existing) throw new NotFoundError('项目不存在');
    db.delete(projects).where(eq(projects.id, id)).run();
  },
};
