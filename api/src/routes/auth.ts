import { Hono } from 'hono';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { HTTPException } from 'hono/http-exception';
import { db, schema } from '../db/client.js';
import { endSession, requireAuth, sessionUserId, startSession, type AuthVars } from '../lib/auth.js';
import { DEMO_ACCOUNTS } from '../db/seed.js';
import { publicUser } from '../lib/queries.js';
import { env } from '../lib/env.js';

export const authRoutes = new Hono<AuthVars>()
  /** Demo accounts shown on the login page (emails only; password is DEMO_PASSWORD). */
  .get('/demo-accounts', (c) =>
    c.json(env.DEMO_LOGIN ? DEMO_ACCOUNTS.map((a) => ({ email: a.email, name: a.name, avatarUrl: a.avatar })) : []),
  )
  /** One-click demo login: only for the hard-coded demo accounts, only when DEMO_LOGIN=true. */
  .post('/demo', async (c) => {
    if (!env.DEMO_LOGIN) throw new HTTPException(404, { message: 'Demo login dimatikan' });
    const { email } = await c.req.json<{ email?: string }>().catch(() => ({}) as { email?: string });
    const account = DEMO_ACCOUNTS.find((a) => a.email === (email ?? DEMO_ACCOUNTS[0].email));
    if (!account) throw new HTTPException(400, { message: 'Bukan akun demo' });
    const user = await db.query.users.findFirst({ where: eq(schema.users.email, account.email) });
    if (!user) throw new HTTPException(503, { message: 'Akun demo belum di-seed (SEED_DEMO=true)' });
    await startSession(c, user.id);
    return c.json(await publicUser(user.id));
  })
  .post('/login', async (c) => {
    const body = await c.req.json<{ email?: string; password?: string }>().catch(() => ({}) as { email?: string; password?: string });
    const email = body.email?.trim().toLowerCase();
    if (!email || !body.password) throw new HTTPException(400, { message: 'Email dan password wajib diisi' });
    const user = await db.query.users.findFirst({ where: eq(schema.users.email, email) });
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
      throw new HTTPException(401, { message: 'Email atau password salah' });
    }
    await startSession(c, user.id);
    return c.json(await publicUser(user.id));
  })
  .post('/logout', (c) => {
    endSession(c);
    return c.json({ ok: true });
  })
  .get('/me', async (c) => {
    const uid = await sessionUserId(c);
    const me = uid ? await publicUser(uid) : null;
    if (!me) return c.json(null, 401);
    return c.json(me);
  })
  .patch('/me', requireAuth, async (c) => {
    const body = await c.req.json<{ name?: string; bio?: string; avatarUrl?: string }>();
    const patch: Partial<typeof schema.users.$inferInsert> = {};
    if (typeof body.name === 'string' && body.name.trim()) patch.name = body.name.trim().slice(0, 60);
    if (typeof body.bio === 'string') patch.bio = body.bio.slice(0, 280);
    if (typeof body.avatarUrl === 'string') patch.avatarUrl = body.avatarUrl;
    if (Object.keys(patch).length) await db.update(schema.users).set(patch).where(eq(schema.users.id, c.get('userId')));
    return c.json(await publicUser(c.get('userId')));
  });
