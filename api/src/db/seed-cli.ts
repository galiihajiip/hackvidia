import { seedDemo } from './seed.js';
import { sql } from './client.js';

await seedDemo({ force: process.argv.includes('--force') });
await sql.end();
