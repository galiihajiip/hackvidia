import { runMigrations } from './migrate.js';
import { sql } from './client.js';

await runMigrations();
console.log('[migrate] done');
await sql.end();
