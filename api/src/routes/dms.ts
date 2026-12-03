import { Hono } from 'hono';
import { and, eq } from 'drizzle-orm';
import { HTTPException } from 'hono/http-exception';
import { db, schema, sql } from '../db/client.js';
import type { AuthVars } from '../lib/auth.js';

async function assertMember(threadId: string, uid: string) {
  const row = await db.query.dmParticipants.findFirst({ where: and(eq(schema.dmParticipants.threadId, threadId), eq(schema.dmParticipants.userId, uid)) });
  if (!row) throw new HTTPException(404, { message: 'Percakapan tidak ditemukan' });
}

export const dmRoutes = new Hono<AuthVars>()
  .get('/dms', async (c) => {
    const uid = c.get('userId');
    const rows = await sql`
      select t.id,
             (extract(epoch from t.last_message_at) * 1000)::float8 as "lastMessageAt",
             peer.id as "peerId", peer.name as "peerName", peer.avatar_url as "peerAvatar",
             (select m.text from messages m where m.thread_id = t.id order by m.created_at desc limit 1) as "lastMessage",
             (select count(*)::int from messages m where m.thread_id = t.id and m.sender_id <> ${uid} and m.created_at > me.last_read_at) as unread
      from dm_threads t
      join dm_participants me on me.thread_id = t.id and me.user_id = ${uid}
      join dm_participants other on other.thread_id = t.id and other.user_id <> ${uid}
      join users peer on peer.id = other.user_id
      order by t.last_message_at desc limit 100`;
    return c.json(rows);
  })
  /** Open (or reuse) a 1:1 thread with a user. */
  .post('/dms', async (c) => {
    const uid = c.get('userId');
    const { userId } = await c.req.json<{ userId?: string }>();
    if (!userId || userId === uid) throw new HTTPException(400, { message: 'userId tidak valid' });
    const [existing] = await sql<{ id: string }[]>`
      select a.thread_id as id from dm_participants a join dm_participants b on a.thread_id = b.thread_id
      where a.user_id = ${uid} and b.user_id = ${userId} limit 1`;
    if (existing) return c.json({ id: existing.id });
    const [t] = await db.insert(schema.dmThreads).values({}).returning();
    await db.insert(schema.dmParticipants).values([
      { threadId: t.id, userId: uid },
      { threadId: t.id, userId },
    ]);
    return c.json({ id: t.id }, 201);
  })
  /** ?after=<ms> returns only newer messages (used for polling). */
  .get('/dms/:id/messages', async (c) => {
    const uid = c.get('userId');
    const id = c.req.param('id');
    await assertMember(id, uid);
    const after = Number(c.req.query('after')) || 0;
    const rows = await sql`
      select id, sender_id as "senderId", text, (extract(epoch from created_at) * 1000)::float8 as "createdAtMs"
      from (select * from messages where thread_id = ${id} and created_at > ${new Date(after).toISOString()}::timestamptz order by created_at desc limit 200) m
      order by created_at asc`;
    await db.update(schema.dmParticipants).set({ lastReadAt: new Date() }).where(and(eq(schema.dmParticipants.threadId, id), eq(schema.dmParticipants.userId, uid)));
    return c.json(rows);
  })
  .post('/dms/:id/messages', async (c) => {
    const uid = c.get('userId');
    const id = c.req.param('id');
    await assertMember(id, uid);
    const { text } = await c.req.json<{ text?: string }>();
    if (!text?.trim()) throw new HTTPException(400, { message: 'Pesan kosong' });
    const [m] = await db.insert(schema.messages).values({ threadId: id, senderId: uid, text: text.trim().slice(0, 4000) }).returning();
    await db.update(schema.dmThreads).set({ lastMessageAt: m.createdAt }).where(eq(schema.dmThreads.id, id));
    return c.json({ id: m.id, senderId: m.senderId, text: m.text, createdAtMs: m.createdAt.getTime() }, 201);
  });
