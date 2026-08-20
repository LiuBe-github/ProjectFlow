import { z } from 'zod';

// 归一化标签名：去除首尾空白、压缩连续空白，防止出现近似重复标签
export function normalizeTagName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export const ProjectStatus = z.enum([
  'research',
  'developing',
  'testing',
  'completed',
  'maintaining',
  'archived',
]);

export const ProjectInputSchema = z.object({
  name: z.string().min(1).max(50),
  localPath: z.string().min(1),
  status: ProjectStatus.optional(),
  tagNames: z.array(z.string().max(20)).max(6).optional(),
  startDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().nullable().optional(),
  techStack: z.array(z.string().min(1).max(30)).max(8).optional(),
  gitRepoUrl: z
    .string()
    .regex(/^https?:\/\//, 'Git 仓库地址必须以 http:// 或 https:// 开头')
    .nullable()
    .optional(),
  description: z.string().max(500).nullable().optional(),
});

export const TaskInputSchema = z.object({
  title: z.string().min(1).max(100),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  description: z.string().nullable().optional(),
  order: z.number().int().optional(),
});

export const NoteInputSchema = z.object({
  title: z.string().min(1).max(100),
  content: z.string().optional(),
});

export const LinkInputSchema = z.object({
  title: z.string().min(1).max(50),
  url: z.string().min(1).regex(/^https?:\/\//, 'URL must start with http:// or https://'),
});

export const TaskReorderSchema = z.object({
  items: z.array(
    z.object({
      id: z.number().int(),
      order: z.number().int(),
    }),
  ),
});
