import fs from 'fs';
import path from 'path';
import { simpleGit } from 'simple-git';
import { GitCache } from '../lib/git-cache';
import { db } from '../db';
import { projects } from '../db/schema';
import { eq } from 'drizzle-orm';
import { NotFoundError } from '../lib/errors';
import type { GitStatus, GitLogResult } from '@shared/types';

const statusCache = new GitCache<GitStatus>(60);
const logCache = new GitCache<GitLogResult>(60);

function checkPathExists(localPath: string): boolean {
  return fs.existsSync(localPath);
}

function checkIsGitRepo(localPath: string): boolean {
  return fs.existsSync(path.join(localPath, '.git'));
}

function notGitResult(projectId: number, pathExists: boolean): GitStatus {
  return {
    projectId,
    pathExists,
    isGit: false,
    branch: null,
    isClean: true,
    modifiedCount: 0,
    stagedCount: 0,
    untrackedCount: 0,
    fetchedAt: new Date().toISOString(),
  };
}

export const gitService = {
  async getStatus(projectId: number): Promise<GitStatus> {
    const project = db.select().from(projects).where(eq(projects.id, projectId)).get();
    if (!project) throw new NotFoundError('项目不存在');

    const localPath = project.localPath;
    const pathExists = checkPathExists(localPath);
    if (!pathExists) return notGitResult(projectId, false);

    const isGit = checkIsGitRepo(localPath);
    if (!isGit) return notGitResult(projectId, true);

    const cached = statusCache.get(String(projectId));
    if (cached) return cached;

    const git = simpleGit(localPath);
    const status = await git.status();
    const result: GitStatus = {
      projectId,
      pathExists: true,
      isGit: true,
      branch: status.current,
      isClean: status.isClean(),
      modifiedCount: status.modified.length,
      stagedCount: status.staged.length,
      untrackedCount: status.not_added.length,
      fetchedAt: new Date().toISOString(),
    };
    statusCache.set(String(projectId), result);
    return result;
  },

  async getLog(projectId: number, maxCount = 10): Promise<GitLogResult> {
    const project = db.select().from(projects).where(eq(projects.id, projectId)).get();
    if (!project) throw new NotFoundError('项目不存在');

    const localPath = project.localPath;
    const pathExists = checkPathExists(localPath);
    const isGit = pathExists && checkIsGitRepo(localPath);

    const emptyResult: GitLogResult = {
      projectId,
      pathExists,
      isGit,
      commits: [],
      total: 0,
      fetchedAt: new Date().toISOString(),
    };

    if (!pathExists || !isGit) return emptyResult;

    const cacheKey = `${projectId}:log:${maxCount}`;
    const cached = logCache.get(cacheKey);
    if (cached) return cached;

    const git = simpleGit(localPath);
    const log = await git.log({ maxCount });
    const result: GitLogResult = {
      projectId,
      pathExists: true,
      isGit: true,
      commits: log.all.map((c) => ({
        hash: c.hash,
        message: c.message,
        author: c.author_name,
        date: c.date,
      })),
      total: log.total,
      fetchedAt: new Date().toISOString(),
    };
    logCache.set(cacheKey, result);
    return result;
  },

  refresh(projectId: number) {
    statusCache.invalidate(String(projectId));
    // Invalidate all log cache keys for this project
    logCache.clear();
  },
};
