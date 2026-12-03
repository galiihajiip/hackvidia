import { Hono } from 'hono';
import { and, eq } from 'drizzle-orm';
import { HTTPException } from 'hono/http-exception';
import { db, schema, sql } from '../db/client.js';
import type { AuthVars } from '../lib/auth.js';
import { checkinDays, publicUser, selectPosts, streakFrom } from '../lib/queries.js';
import { notify } from '../lib/notify.js';

export const userRoutes = new Hono<AuthVars>()
  /** People to discover: everyone except the viewer, with follow state. */
  .get('/people', async (c) => {
    const uid = c.get('userId');
    const q = c.req.query('q')?.trim();
    const rows = await sql`
      select u.id, u.name, u.handle, u.avatar_url as "avatarUrl", u.bio,
             exists(select 1 from follows f where f.follower_id = ${uid} and f.following_id = u.id) as "isFollowing"
      from users u
      where u.id <> ${uid} ${q ? sql`and (u.name ilike ${'%' + q + '%'} or u.handle ilike ${'%' + q + '%'})` : sql``}
      order by u.created_at asc limit 50`;
    return c.json(rows);
  })
  .get('/users/:id', async (c) => {
    const viewer = c.get('userId');
    const id = c.req.param('id');
    const user = await publicUser(id);
    if (!user) throw new HTTPException(404, { message: 'User tidak ditemukan' });
    const [counts] = await sql<{ followers: number; following: number; posts: number; isFollowing: boolean }[]>`
      select
        (select count(*)::int from follows where following_id = ${id}) as followers,
        (select count(*)::int from follows where follower_id = ${id}) as following,
        (select count(*)::int from posts where author_id = ${id}) as posts,
        exists(select 1 from follows where follower_id = ${viewer} and following_id = ${id}) as "isFollowing"`;
    const streak = streakFrom(await checkinDays({ userId: id }));
    return c.json({ ...user, ...counts, streak });
  })
  .get('/users/:id/posts', async (c) => {
    const before = Number(c.req.query('before')) || undefined;
    return c.json(await selectPosts(c.get('userId'), sql`p.author_id = ${c.req.param('id')}`, { before, limit: 30 }));
  })
  .get('/users/:id/connections', async (c) => {
    const id = c.req.param('id');
    const tab = c.req.query('tab') === 'following' ? 'following' : 'followers';
    const rows =
      tab === 'followers'
        ? await sql`select u.id, u.name, u.handle, u.avatar_url as "avatarUrl" from follows f join users u on u.id = f.follower_id where f.following_id = ${id} order by f.created_at desc`
        : await sql`select u.id, u.name, u.handle, u.avatar_url as "avatarUrl" from follows f join users u on u.id = f.following_id where f.follower_id = ${id} order by f.created_at desc`;
    return c.json(rows);
  })
  .post('/users/:id/follow', async (c) => {
    const uid = c.get('userId');
    const id = c.req.param('id');
    if (id === uid) throw new HTTPException(400, { message: 'Tidak bisa follow diri sendiri' });
    const removed = await db.delete(schema.follows).where(and(eq(schema.follows.followerId, uid), eq(schema.follows.followingId, id))).returning();
    if (!removed.length) {
      await db.insert(schema.follows).values({ followerId: uid, followingId: id });
      await notify(id, uid, 'follow', 'started following you', `/user/${uid}`);
    }
    return c.json({ following: !removed.length });
  });
