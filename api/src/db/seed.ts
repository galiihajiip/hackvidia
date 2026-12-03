import bcrypt from 'bcryptjs';
import { count } from 'drizzle-orm';
import { db, schema } from './client.js';
import { env } from '../lib/env.js';
import { TZ, todayKey } from '../lib/queries.js';

/**
 * Hard-coded demo accounts. Every account uses DEMO_PASSWORD (default "aksa-demo").
 * The first one is the main demo login shown on the login page.
 */
export const DEMO_ACCOUNTS = [
  { email: 'demo@aksa.app', name: 'Demo Aksa', handle: 'demo', avatar: null, bio: 'Akun demo. Coba buat goal dan check-in harian.' },
  { email: 'tari@aksa.app', name: 'Tari', handle: 'tari', avatar: '/assets/welcome/tari.jpg', bio: 'Pelari pagi. 5K setiap hari.' },
  { email: 'salsa@aksa.app', name: 'Salsa', handle: 'salsa', avatar: '/assets/welcome/salsa.jpg', bio: 'Baca 20 halaman sehari 📚' },
  { email: 'rani@aksa.app', name: 'Rani', handle: 'rani', avatar: '/assets/welcome/rani.jpg', bio: 'Masak sendiri, hemat & sehat.' },
  { email: 'nadya@aksa.app', name: 'Nadya', handle: 'nadya', avatar: '/assets/welcome/nadya.jpg', bio: 'Thesis writing grind.' },
  { email: 'intan@aksa.app', name: 'Intan', handle: 'intan', avatar: '/assets/welcome/intan.jpg', bio: 'Yoga & journaling.' },
  { email: 'fajar@aksa.app', name: 'Fajar', handle: 'fajar', avatar: '/assets/welcome/fajar.jpg', bio: 'Coding 2 jam sehari.' },
  { email: 'dinda@aksa.app', name: 'Dinda', handle: 'dinda', avatar: '/assets/welcome/dinda.jpg', bio: 'Belajar bahasa Jepang.' },
  { email: 'bima@aksa.app', name: 'Bima', handle: 'bima', avatar: '/assets/welcome/bima.jpg', bio: 'Gym 4x seminggu.' },
] as const;

const GOALS: Record<string, { title: string; description: string; emoji: string; gradient: string; image?: string; photos: string[]; captions: string[] }[]> = {
  tari: [{ title: 'Running', description: 'Aerobic endurance building, pacing consistency, and daily cardiovascular momentum.', emoji: '🏃‍♀️', gradient: 'linear-gradient(135deg, #10b981, #34d399, #ecfccb)', image: '/assets/welcome/run-1.jpg', photos: ['/assets/welcome/run-1.jpg', '/assets/welcome/run-2.jpg'], captions: ['5K pagi ini, pace makin stabil.', 'Hujan tapi tetap lari 💪', 'Easy run 4K, recovery day.'] }],
  salsa: [{ title: 'Reading Books', description: 'Read 20 pages every day.', emoji: '📚', gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24, #fef3c7)', image: '/assets/welcome/read-1.jpg', photos: ['/assets/welcome/read-1.jpg', '/assets/welcome/read-2.jpg'], captions: ['20 halaman selesai sebelum tidur.', 'Bab baru, makin seru.', 'Baca sambil ngopi ☕'] }],
  rani: [{ title: 'Cooking', description: 'Cook one homemade meal every day.', emoji: '🍳', gradient: 'linear-gradient(135deg, #f43f5e, #fb7185, #ffe4e6)', image: '/assets/welcome/cook-1.jpg', photos: ['/assets/welcome/cook-1.jpg', '/assets/welcome/cook-2.jpg'], captions: ['Tumis sayur buat makan siang.', 'Meal prep untuk 3 hari.', 'Coba resep baru hari ini!'] }],
  nadya: [{ title: 'Thesis Writing', description: 'Literature review synthesis, methodology drafting, and continuous academic output.', emoji: '✍️', gradient: 'linear-gradient(135deg, #8b5cf6, #c084fc, #ede9fe)', photos: [], captions: ['500 kata bab 2.', 'Revisi metodologi selesai.', 'Nyicil daftar pustaka.'] }],
  intan: [{ title: 'Yoga', description: 'Asana flow transitions, joint mobility expansion, and breath regulation.', emoji: '🧘‍♀️', gradient: 'linear-gradient(135deg, #ec4899, #f472b6, #fce7f3)', photos: [], captions: ['20 menit flow pagi.', 'Stretching sebelum tidur.'] }],
  fajar: [{ title: 'Coding Skills', description: 'Two focused hours of coding every day.', emoji: '💻', gradient: 'linear-gradient(135deg, #0ea5e9, #38bdf8, #e0f2fe)', photos: [], captions: ['Belajar TypeScript generics.', 'Deploy side project pertama 🚀', 'Refactor API pakai Hono.'] }],
  dinda: [{ title: 'Foreign Language Learning', description: '15 minutes of Japanese every day.', emoji: '🇯🇵', gradient: 'linear-gradient(135deg, #6366f1, #818cf8, #e0e7ff)', photos: [], captions: ['Hafal 20 kanji baru.', 'Latihan listening N4.'] }],
  bima: [{ title: 'Strength Training', description: 'Progressive overload, compound movements, and musculoskeletal conditioning.', emoji: '🏋️', gradient: 'linear-gradient(135deg, #f97316, #fb923c, #ffedd5)', photos: [], captions: ['Leg day selesai.', 'PR bench press baru!', 'Push day, 5x5.'] }],
  demo: [
    { title: 'Reading Books', description: 'Read 20 pages every day.', emoji: '📚', gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24, #fef3c7)', image: '/assets/welcome/read-2.jpg', photos: ['/assets/welcome/read-2.jpg'], captions: ['Selesai 20 halaman.', 'Bab 3 selesai.'] },
    { title: 'Running', description: 'Morning run, at least 3K.', emoji: '🏃', gradient: 'linear-gradient(135deg, #10b981, #34d399, #ecfccb)', photos: [], captions: ['3K pagi.'] },
  ],
};

const DAY = 86_400_000;

/** `YYYY-MM-DD` + hour:minute as wall-clock time in TZ → the matching UTC Date. */
function zonedTime(dayKey: string, hour: number, minute: number): Date {
  const [y, m, d] = dayKey.split('-').map(Number);
  const guess = Date.UTC(y, m - 1, d, hour, minute);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(new Date(guess))
      .map((p) => [p.type, p.value]),
  );
  const asIfUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return new Date(guess - (asIfUtc - guess));
}

export async function seedDemo({ force = false } = {}) {
  const [{ value: existing }] = await db.select({ value: count() }).from(schema.users);
  if (existing > 0 && !force) {
    console.log('[seed] users exist, skipping demo seed');
    return;
  }
  if (force) {
    await db.delete(schema.notifications);
    await db.delete(schema.dmThreads);
    await db.delete(schema.users);
  }

  const passwordHash = await bcrypt.hash(env.DEMO_PASSWORD, 10);
  const users = await db
    .insert(schema.users)
    .values(DEMO_ACCOUNTS.map((a) => ({ email: a.email, name: a.name, handle: a.handle, avatarUrl: a.avatar, bio: a.bio, passwordHash })))
    .returning();
  const byHandle = Object.fromEntries(users.map((u) => [u.handle, u]));
  const demo = byHandle.demo;

  // Goals + daily check-ins over the past two weeks (with a few gaps).
  const now = Date.now();
  for (const [handle, goals] of Object.entries(GOALS)) {
    const user = byHandle[handle];
    for (const g of goals) {
      const [goal] = await db
        .insert(schema.goals)
        .values({ userId: user.id, title: g.title, description: g.description, emoji: g.emoji, gradient: g.gradient, imageUrl: g.image, createdAt: new Date(now - 20 * DAY) })
        .returning();
      const days = handle === 'demo' ? 3 : 6 + (handle.length % 8);
      for (let d = days; d >= 0; d--) {
        if (handle !== 'demo' && d % 5 === 4) continue; // a missed day here and there
        if (handle === 'demo' && d === 0) continue; // leave today open so the demo can check in
        // Wall-clock time in APP_TIMEZONE so streaks / "done today" line up with the calendar.
        const hour = 6 + ((d * 7 + handle.length) % 14);
        const at = zonedTime(todayKey(d), hour, (d * 13) % 60);
        if (at.getTime() > now) at.setTime(now - (5 + handle.length * 7) * 60_000);
        await db.insert(schema.posts).values({
          authorId: user.id,
          goalId: goal.id,
          headline: g.title,
          content: g.captions[d % g.captions.length],
          photoUrl: g.photos.length ? g.photos[d % g.photos.length] : null,
          createdAt: at,
        });
      }
    }
  }

  // Social graph: demo follows half the community; everyone follows demo back partially.
  const others = users.filter((u) => u.handle !== 'demo');
  await db.insert(schema.follows).values([
    ...others.slice(0, 5).map((u) => ({ followerId: demo.id, followingId: u.id })),
    ...others.slice(2, 7).map((u) => ({ followerId: u.id, followingId: demo.id })),
    { followerId: byHandle.tari.id, followingId: byHandle.salsa.id },
    { followerId: byHandle.salsa.id, followingId: byHandle.rani.id },
  ]);

  // Likes on recent posts.
  const recent = await db.query.posts.findMany({ orderBy: (p, { desc }) => [desc(p.createdAt)], limit: 25 });
  const likes = recent.flatMap((p, i) => others.slice(0, 1 + (i % 5)).filter((u) => u.id !== p.authorId).map((u) => ({ postId: p.id, userId: u.id })));
  if (likes.length) await db.insert(schema.postLikes).values(likes).onConflictDoNothing();
  await db.insert(schema.comments).values(recent.slice(0, 6).map((p, i) => ({ postId: p.id, authorId: others[(i + 3) % others.length].id, content: ['Keren, lanjut terus! 🔥', 'Konsisten banget 👏', 'Semangat!', 'Inspiratif.', 'Mantap!', 'Besok bareng ya'][i] })));

  // DMs with the demo account.
  for (const [peer, lines] of [
    [byHandle.salsa, ['Hai! Mau ikut challenge baca 20 halaman?', 'Boleh banget, mulai besok ya', 'Siap, nanti aku cek feed kamu 📚']],
    [byHandle.tari, ['Lari bareng Minggu pagi?', 'Gas! Jam 6 di GBK?']],
  ] as const) {
    const [thread] = await db.insert(schema.dmThreads).values({ lastMessageAt: new Date(now - 30 * 60_000) }).returning();
    await db.insert(schema.dmParticipants).values([
      { threadId: thread.id, userId: demo.id, lastReadAt: new Date(now - 2 * DAY) },
      { threadId: thread.id, userId: peer.id },
    ]);
    await db.insert(schema.messages).values(
      lines.map((text, i) => ({ threadId: thread.id, senderId: i % 2 === 0 ? peer.id : demo.id, text, createdAt: new Date(now - (lines.length - i) * 15 * 60_000) })),
    );
  }

  await db.insert(schema.notifications).values([
    { userId: demo.id, actorId: byHandle.salsa.id, type: 'follow', body: 'started following you', href: `/user/${byHandle.salsa.id}` },
    { userId: demo.id, actorId: byHandle.tari.id, type: 'like', body: 'liked your check-in', href: '/profile' },
    { userId: demo.id, actorId: byHandle.fajar.id, type: 'nudge', body: 'nudged you: jangan lupa check-in hari ini!', href: '/' },
  ]);

  console.log(`[seed] ${users.length} demo users created (password: DEMO_PASSWORD)`);
}
