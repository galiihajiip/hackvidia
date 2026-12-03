import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db } from './client.js';
import { env } from '../lib/env.js';

/** Applies every pending SQL migration in ./drizzle (tracked in drizzle.__drizzle_migrations). */
export async function runMigrations() {
  await migrate(db, { migrationsFolder: env.MIGRATIONS_DIR });
}
