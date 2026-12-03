function read(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (v === undefined) throw new Error(`Missing env ${name}`);
  return v;
}

export const env = {
  PORT: Number(read('PORT', '8080')),
  DATABASE_URL: read('DATABASE_URL', 'postgres://aksa:aksa@localhost:5432/aksa'),
  JWT_SECRET: read('JWT_SECRET', 'dev-only-change-me'),
  /** Password shared by every seeded demo account. */
  DEMO_PASSWORD: read('DEMO_PASSWORD', 'aksa-demo'),
  /** Seed demo users + content on startup when the database is empty. */
  SEED_DEMO: read('SEED_DEMO', 'true') === 'true',
  /** One-click login as a seeded demo account (no password). Turn off for a real launch. */
  DEMO_LOGIN: read('DEMO_LOGIN', 'true') === 'true',
  UPLOAD_DIR: read('UPLOAD_DIR', './uploads'),
  /** Set true behind HTTPS so the session cookie is Secure. */
  COOKIE_SECURE: read('COOKIE_SECURE', 'false') === 'true',
  MIGRATIONS_DIR: read('MIGRATIONS_DIR', './drizzle'),
};

if (process.env.NODE_ENV === 'production' && env.JWT_SECRET === 'dev-only-change-me') {
  throw new Error('Set JWT_SECRET in production');
}
