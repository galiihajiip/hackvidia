import { db, schema, sql } from '../db/client.js';

export async function notify(userId: string, actorId: string, type: string, body: string, href?: string) {
  if (userId === actorId) return;
  await db.insert(schema.notifications).values({ userId, actorId, type, body, href });
}

export async function notifyFollowers(actorId: string, type: string, body: string, href?: string) {
  const rows = await sql<{ id: string }[]>`select follower_id as id from follows where following_id = ${actorId} limit 500`;
  if (rows.length) await db.insert(schema.notifications).values(rows.map((r) => ({ userId: r.id, actorId, type, body, href })));
}
