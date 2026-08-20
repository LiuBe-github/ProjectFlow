// ─── Shared DTO types (front + back) ───

export type ProjectStatus =
  | 'research'
  | 'developing'
  | 'testing'
  | 'completed'
  | 'maintaining'
  | 'archived';

export interface ProjectDTO {
  id: number;
  name: string;
  localPath: string;
  status: ProjectStatus;
  startDate: number;
  dueDate: number | null;
  techStack: string[];
  gitRepoUrl: string | null;
  description: string | null;
  createdAt: number;
  updatedAt: number;
  pathExists: boolean;
  isGitRepo: boolean;
  tags: TagDTO[];
}

export interface TaskDTO {
  id: number;
  projectId: number;
  title: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'high' | 'medium' | 'low';
  description: string | null;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface NoteDTO {
  id: number;
  projectId: number;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export interface LinkDTO {
  id: number;
  projectId: number;
  title: string;
  url: string;
  createdAt: number;
  updatedAt: number;
}

export interface TagDTO {
  id: number;
  name: string;
  usedCount?: number;
}

export interface GitStatus {
  projectId: number;
  pathExists: boolean;
  isGit: boolean;
  branch: string | null;
  isClean: boolean;
  modifiedCount: number;
  stagedCount: number;
  untrackedCount: number;
  fetchedAt: string;
}

export interface GitCommit {
  hash: string;
  message: string;
  author: string;
  date: string;
}

export interface GitLogResult {
  projectId: number;
  pathExists: boolean;
  isGit: boolean;
  commits: GitCommit[];
  total: number;
  fetchedAt: string;
}

export interface ProjectInput {
  name: string;
  localPath: string;
  status?: ProjectStatus;
  tagNames?: string[];
  startDate?: number;
  dueDate?: number | null;
  techStack?: string[];
  gitRepoUrl?: string | null;
  description?: string | null;
}

export interface TaskInput {
  title: string;
  status?: 'todo' | 'in_progress' | 'done';
  priority?: 'high' | 'medium' | 'low';
  description?: string | null;
  order?: number;
}

export interface NoteInput {
  title: string;
  content?: string;
}

export interface LinkInput {
  title: string;
  url: string;
}

export interface TaskReorderItem {
  id: number;
  order: number;
}
