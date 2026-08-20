import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import * as schema from './schema';
import { config } from '../config';
import path from 'path';
import fs from 'fs';

// Ensure data directory exists
fs.mkdirSync(config.dataDir, { recursive: true });

const dbPath = path.join(config.dataDir, config.dbFile);

const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

// Auto-apply pending migrations on startup
migrate(db, { migrationsFolder: path.join(import.meta.dirname, 'migrations') });

export { sqlite };
