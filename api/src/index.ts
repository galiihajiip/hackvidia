import { mkdir } from 'node:fs/promises';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { HTTPException } from 'hono/http-exception';
import { env } from './lib/env.js';
import { requireAuth, type AuthVars } from './lib/auth.js';
import { sql } from './db/client.js';
import { runMigrations } from './db/migrate.js';
import { seedDemo } from './db/seed.js';
import { authRoutes } from './routes/auth.js';
import { goalRoutes } from './routes/goals.js';
import { postRoutes } from './routes/posts.js';
import { userRoutes } from './routes/users.js';
import { dmRoutes } from './routes/dms.js';
import { miscRoutes } from './routes/misc.js';

const app = new Hono<AuthVars>();
app.use(logger());

app.get('/api/health', async (c) => {
  await sql`select 1`;
  return c.json({ ok: true });
});
app.route('/api/auth', authRoutes);

const api = new Hono<AuthVars>();
api.use(requireAuth);
api.route('/', goalRoutes);
api.route('/', postRoutes);
api.route('/', userRoutes);
api.route('/', dmRoutes);
api.route('/', miscRoutes);
app.route('/api', api);

app.use('/uploads/*', serveStatic({ root: env.UPLOAD_DIR, rewriteRequestPath: (p) => p.replace(/^\/uploads/, '') }));

app.onError((err, c) => {
  if (err instanceof HTTPException) return c.json({ error: err.message }, err.status);
  console.error(err);
  return c.json({ error: 'Internal server error' }, 500);
});

await mkdir(env.UPLOAD_DIR, { recursive: true });
await runMigrations();
console.log('[api] migrations applied');
if (env.SEED_DEMO) await seedDemo();

serve({ fetch: app.fetch, port: env.PORT }, (info) => console.log(`[api] listening on :${info.port}`));

for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, async () => {
    await sql.end({ timeout: 5 });
    process.exit(0);
  });
}
