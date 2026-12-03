import type { PendingQuery, Row } from 'postgres';
import { sql } from '../db/client.js';

/** Calendar days are counted in this zone (streaks, "done today"). */
export const TZ = process.env.APP_TIMEZONE ?? 'Asia/Jakarta';

export type PostView = {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string | null;
  goalId: string | null;
  journeyGoal: string | null;
  journeyGradient: string | null;
  journeyDay: number | null;
  headline: string | null;
  content: string | null;
  photoUrl: string | null;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  createdAtMs: number;
};

/**
 * Posts with author, goal, engagement and "Day N" of the goal journey.
 * `where` is a postgres-js fragment, e.g. sql`p.author_id = ${id}`.
 */
export async function selectPosts(viewerId: string, where: PendingQuery<Row[]>, opts: { limit?: number; before?: number } = {}): Promise<PostView[]> {
  const limit = Math.min(opts.limit ?? 20, 50);
  const before = opts.before ? new Date(opts.before) : new Date(Date.now() + 60_000);
  const rows = await sql<PostView[]>`
    select
      p.id,
      p.author_id as "authorId",
      u.name as "authorName",
      u.handle as "authorHandle",
      u.avatar_url as "authorAvatar",
      p.goal_id as "goalId",
      g.title as "journeyGoal",
      g.gradient as "journeyGradient",
      (select count(distinct (p2.created_at at time zone ${TZ})::date)::int
         from posts p2 where p2.goal_id = p.goal_id and p2.created_at <= p.created_at) as "journeyDay",
      p.headline,
      p.content,
      p.photo_url as "photoUrl",
      (select count(*)::int from post_likes l where l.post_id = p.id) as "likeCount",
      (select count(*)::int from comments c where c.post_id = p.id) as "commentCount",
      exists(select 1 from post_likes l where l.post_id = p.id and l.user_id = ${viewerId}) as "likedByMe",
      (extract(epoch from p.created_at) * 1000)::bigint::float8 as "createdAtMs"
    from posts p
    join users u on u.id = p.author_id
    left join goals g on g.id = p.goal_id
    where ${where} and p.created_at < ${before.toISOString()}::timestamptz
    order by p.created_at desc
    limit ${limit}
  `;
  return rows.map((r) => ({ ...r, journeyDay: r.goalId ? r.journeyDay : null }));
}

/** Distinct local check-in days (YYYY-MM-DD) for a goal or a user, newest first. */
export async function checkinDays(by: { goalId?: string; userId?: string }): Promise<string[]> {
  const rows = by.goalId
    ? await sql<{ d: string }[]>`select distinct to_char(created_at at time zone ${TZ}, 'YYYY-MM-DD') as d from posts where goal_id = ${by.goalId} order by d desc limit 400`
    : await sql<{ d: string }[]>`select distinct to_char(created_at at time zone ${TZ}, 'YYYY-MM-DD') as d from posts where author_id = ${by.userId!} order by d desc limit 400`;
  return rows.map((r) => r.d);
}

export function todayKey(offsetDays = 0) {
  const d = new Date(Date.now() - offsetDays * 86_400_000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** Consecutive days with a check-in, counting from today (or yesterday if today is still open). */
export function streakFrom(days: string[]): number {
  const set = new Set(days);
  let start = set.has(todayKey(0)) ? 0 : 1;
  let n = 0;
  while (set.has(todayKey(start + n))) n++;
  return n;
}

export type PublicUser = { id: string; name: string; handle: string; avatarUrl: string | null; bio: string | null };

export async function publicUser(id: string): Promise<PublicUser | null> {
  const [u] = await sql<PublicUser[]>`select id, name, handle, avatar_url as "avatarUrl", bio from users where id = ${id}`;
  return u ?? null;
}
