import { Hono } from 'hono';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { HTTPException } from 'hono/http-exception';
import { db, schema, sql } from '../db/client.js';
import type { AuthVars } from '../lib/auth.js';
import { env } from '../lib/env.js';

const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/heic': '.heic' };
const MAX_BYTES = 8 * 1024 * 1024;

export const miscRoutes = new Hono<AuthVars>()
  .get('/notifications', async (c) => {
    const rows = await sql`
      select n.id, n.type, n.body, n.href, n.read, (extract(epoch from n.created_at) * 1000)::float8 as "createdAtMs",
             a.id as "actorId", a.name as "actorName", a.avatar_url as "actorAvatar"
      from notifications n left join users a on a.id = n.actor_id
      where n.user_id = ${c.get('userId')} order by n.created_at desc limit 100`;
    return c.json(rows);
  })
  .post('/notifications/read-all', async (c) => {
    await db.update(schema.notifications).set({ read: true }).where(eq(schema.notifications.userId, c.get('userId')));
    return c.json({ ok: true });
  })
  /** multipart/form-data with field "file" → { url } served from /uploads. */
  .post('/uploads', async (c) => {
    const body = await c.req.parseBody();
    const file = body.file;
    if (!(file instanceof File)) throw new HTTPException(400, { message: 'Field "file" wajib diisi' });
    const ext = IMAGE_TYPES[file.type];
    if (!ext) throw new HTTPException(415, { message: 'Hanya gambar (jpg, png, webp, gif, heic)' });
    if (file.size > MAX_BYTES) throw new HTTPException(413, { message: 'Maksimal 8 MB' });
    await mkdir(env.UPLOAD_DIR, { recursive: true });
    const name = `${randomUUID()}${ext}`;
    await writeFile(path.join(env.UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
    return c.json({ url: `/uploads/${name}` }, 201);
  });
