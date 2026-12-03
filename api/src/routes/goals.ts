import { Hono } from 'hono';
import { and, desc, eq } from 'drizzle-orm';
import { HTTPException } from 'hono/http-exception';
import { db, schema, sql } from '../db/client.js';
import type { AuthVars } from '../lib/auth.js';
import { checkinDays, selectPosts, streakFrom, todayKey } from '../lib/queries.js';
import { notifyFollowers } from '../lib/notify.js';

async function goalView(g: typeof schema.goals.$inferSelect) {
  const days = await checkinDays({ goalId: g.id });
  const [last] = await sql<{ photoUrl: string | null }[]>`
    select photo_url as "photoUrl" from posts where goal_id = ${g.id} and photo_url is not null order by created_at desc limit 1`;
  return {
    id: g.id,
    userId: g.userId,
    title: g.title,
    description: g.description,
    emoji: g.emoji,
    gradient: g.gradient,
    imageUrl: g.imageUrl ?? last?.photoUrl ?? null,
    proofType: g.proofType,
    streak: streakFrom(days),
    totalDays: days.length,
    doneToday: days[0] === todayKey(0),
    createdAtMs: g.createdAt.getTime(),
  };
}

export const goalRoutes = new Hono<AuthVars>()
  /** Home tab: goals, overall streak, last-7-days activity. */
  .get('/home', async (c) => {
    const uid = c.get('userId');
    const rows = await db.query.goals.findMany({ where: and(eq(schema.goals.userId, uid), eq(schema.goals.archived, false)), orderBy: desc(schema.goals.createdAt) });
    const goals = await Promise.all(rows.map(goalView));
    const days = await checkinDays({ userId: uid });
    return c.json({ goals, streak: streakFrom(days), activeDays: days.slice(0, 14) });
  })
  .post('/goals', async (c) => {
    const b = await c.req.json<{ title?: string; description?: string; emoji?: string; gradient?: string; imageUrl?: string; proofType?: string }>();
    const title = b.title?.trim();
    if (!title) throw new HTTPException(400, { message: 'Judul goal wajib diisi' });
    const [g] = await db
      .insert(schema.goals)
      .values({
        userId: c.get('userId'),
        title: title.slice(0, 80),
        description: b.description?.slice(0, 280),
        emoji: b.emoji?.slice(0, 8),
        gradient: b.gradient,
        imageUrl: b.imageUrl,
        proofType: b.proofType === 'text' ? 'text' : 'photo',
      })
      .returning();
    return c.json(await goalView(g), 201);
  })
  .get('/goals/:id', async (c) => {
    const g = await db.query.goals.findFirst({ where: eq(schema.goals.id, c.req.param('id')) });
    if (!g) throw new HTTPException(404, { message: 'Goal tidak ditemukan' });
    const owner = await db.query.users.findFirst({ where: eq(schema.users.id, g.userId), columns: { id: true, name: true, handle: true, avatarUrl: true } });
    const posts = await selectPosts(c.get('userId'), sql`p.goal_id = ${g.id}`, { limit: 30 });
    return c.json({ goal: await goalView(g), owner, posts, isOwner: g.userId === c.get('userId') });
  })
  .delete('/goals/:id', async (c) => {
    await db.update(schema.goals).set({ archived: true }).where(and(eq(schema.goals.id, c.req.param('id')), eq(schema.goals.userId, c.get('userId'))));
    return c.json({ ok: true });
  })
  /** Daily check-in ("claim") — creates a feed post on the goal. */
  .post('/goals/:id/checkins', async (c) => {
    const uid = c.get('userId');
    const g = await db.query.goals.findFirst({ where: and(eq(schema.goals.id, c.req.param('id')), eq(schema.goals.userId, uid)) });
    if (!g) throw new HTTPException(404, { message: 'Goal tidak ditemukan' });
    const b = await c.req.json<{ content?: string; photoUrl?: string }>();
    if (g.proofType === 'photo' && !b.photoUrl) throw new HTTPException(400, { message: 'Goal ini butuh foto sebagai bukti' });
    const [post] = await db
      .insert(schema.posts)
      .values({ authorId: uid, goalId: g.id, headline: g.title, content: b.content?.slice(0, 2000), photoUrl: b.photoUrl })
      .returning();
    await notifyFollowers(uid, 'checkin', `checked in: ${g.title}`, `/post/${post.id}`);
    const [view] = await selectPosts(uid, sql`p.id = ${post.id}`);
    return c.json({ post: view, goal: await goalView(g) }, 201);
  });
