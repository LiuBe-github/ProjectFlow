import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';
import * as schema from './db/schema';

export type Project = InferSelectModel<typeof schema.projects>;
export type NewProject = InferInsertModel<typeof schema.projects>;

export type Task = InferSelectModel<typeof schema.tasks>;
export type NewTask = InferInsertModel<typeof schema.tasks>;

export type Note = InferSelectModel<typeof schema.notes>;
export type NewNote = InferInsertModel<typeof schema.notes>;

export type Link = InferSelectModel<typeof schema.links>;
export type NewLink = InferInsertModel<typeof schema.links>;

export type Tag = InferSelectModel<typeof schema.tags>;
export type NewTag = InferInsertModel<typeof schema.tags>;

export type ProjectTag = InferSelectModel<typeof schema.projectTags>;
