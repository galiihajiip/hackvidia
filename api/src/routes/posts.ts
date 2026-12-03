import { Hono } from 'hono';
import { and, eq } from 'drizzle-orm';
import { HTTPException } from 'hono/http-exception';
import { db, schema, sql } from '../db/client.js';
import type { AuthVars } from '../lib/auth.js';
import { selectPosts } from '../lib/queries.js';
import { notify } from '../lib/notify.js';

export const postRoutes = new Hono<AuthVars>()
  /** ?tab=for_you|following&before=<ms>&limit=<n> */
  .get('/feed', async (c) => {
    const uid = c.get('userId');
    const tab = c.req.query('tab') === 'following' ? 'following' : 'for_you';
    const before = Number(c.req.query('before')) || undefined;
    const limit = Number(c.req.query('limit')) || 20;
    const where =
      tab === 'following'
        ? sql`p.author_id in (select following_id from follows where follower_id = ${uid})`
        : sql`true`;
    return c.json(await selectPosts(uid, where, { before, limit }));
  })
  .get('/posts/:id', async (c) => {
    const [post] = await selectPosts(c.get('userId'), sql`p.id = ${c.req.param('id')}`);
    if (!post) throw new HTTPException(404, { message: 'Post tidak ditemukan' });
    const comments = await sql`
      select c.id, c.content, (extract(epoch from c.created_at) * 1000)::float8 as "createdAtMs",
             u.id as "authorId", u.name as "authorName", u.avatar_url as "authorAvatar"
      from comments c join users u on u.id = c.author_id
      where c.post_id = ${post.id} order by c.created_at asc limit 200`;
    return c.json({ post, comments });
  })
  .delete('/posts/:id', async (c) => {
    await db.delete(schema.posts).where(and(eq(schema.posts.id, c.req.param('id')), eq(schema.posts.authorId, c.get('userId'))));
    return c.json({ ok: true });
  })
  .post('/posts/:id/like', async (c) => {
    const uid = c.get('userId');
    const postId = c.req.param('id');
    const post = await db.query.posts.findFirst({ where: eq(schema.posts.id, postId) });
    if (!post) throw new HTTPException(404, { message: 'Post tidak ditemukan' });
    const removed = await db.delete(schema.postLikes).where(and(eq(schema.postLikes.postId, postId), eq(schema.postLikes.userId, uid))).returning();
    if (!removed.length) {
      await db.insert(schema.postLikes).values({ postId, userId: uid });
      await notify(post.authorId, uid, 'like', 'liked your check-in', `/post/${postId}`);
    }
    const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from post_likes where post_id = ${postId}`;
    return c.json({ liked: !removed.length, likeCount: n });
  })
  .post('/posts/:id/comments', async (c) => {
    const uid = c.get('userId');
    const postId = c.req.param('id');
    const { content } = await c.req.json<{ content?: string }>();
    if (!content?.trim()) throw new HTTPException(400, { message: 'Komentar kosong' });
    const post = await db.query.posts.findFirst({ where: eq(schema.posts.id, postId) });
    if (!post) throw new HTTPException(404, { message: 'Post tidak ditemukan' });
    const [row] = await db.insert(schema.comments).values({ postId, authorId: uid, content: content.trim().slice(0, 1000) }).returning();
    await notify(post.authorId, uid, 'comment', `commented: ${row.content.slice(0, 80)}`, `/post/${postId}`);
    return c.json(row, 201);
  });
