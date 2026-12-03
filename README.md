# Aksa

Social action platform: pick a daily action, prove it with a photo, keep the streak with friends.
Responsive web app (phone, tablet, desktop) with a public landing page, rebuilt from the Aksa iOS app.

```
aksa/
├── web/                 React + Vite + Tailwind SPA (served by nginx in Docker)
│   ├── src/screens/     Landing, Login, Home, Feed, Discover, Inbox, Profile, Goal, …
│   ├── src/lib/         api client, auth (session cookie), data hook, theme
│   ├── public/assets/   every image, icon, font and sound from the original app
│   └── nginx.conf       SPA fallback + proxy /api and /uploads → api
├── api/                 Node + Hono + Drizzle ORM + PostgreSQL
│   ├── src/db/schema.ts database schema (edit here, then generate a migration)
│   ├── drizzle/         SQL migrations, applied automatically on start
│   ├── src/db/seed.ts   hard-coded demo accounts + sample content
│   └── src/routes/      REST endpoints under /api
├── docs/recovery/      how this was rebuilt from the iOS app + scripts to read the original code
├── docker-compose.yml   db + api + web
└── .env.example
```

## Quick start (Docker, everything)

```sh
cp .env.example .env
# edit .env: set POSTGRES_PASSWORD and JWT_SECRET (openssl rand -hex 32)
docker compose up -d --build
```

Open http://localhost:8080 (or the `WEB_PORT` you set).
On first start the API applies migrations and seeds demo data. On the login page, click
**Masuk dengan akun demo**, or sign in as `demo@aksa.app` / `aksa-demo` (password = `DEMO_PASSWORD`).

| Demo account | Password |
| --- | --- |
| demo@aksa.app (main) | `DEMO_PASSWORD` (default `aksa-demo`) |
| tari, salsa, rani, nadya, intan, fajar, dinda, bima `@aksa.app` | same |

## Local development (team)

Run only the database in Docker, and the API and web with hot reload:

```sh
cp .env.example .env              # once
docker compose up -d db           # Postgres on 127.0.0.1:${DB_PORT:-5432}

cd api && npm install
DATABASE_URL=postgres://aksa:<POSTGRES_PASSWORD>@localhost:5432/aksa PORT=8787 npm run dev

cd web && npm install
npm run dev                       # http://localhost:5173, proxies /api → localhost:8787
```

If port 5432 is taken on your machine, set `DB_PORT=5433` in `.env` and use it in `DATABASE_URL`.

### Database changes (migrations)

1. Edit `api/src/db/schema.ts`.
2. `cd api && npm run db:generate -- --name short_description` → creates `api/drizzle/NNNN_short_description.sql`.
3. Review and commit the SQL. Every environment applies it automatically on the next API start
   (or run `npm run db:migrate`).

Never edit a migration that has already been merged. Add a new one instead.

Reset local data: `docker compose down -v && docker compose up -d --build`
Re-seed demo data on an existing DB: `cd api && npm run db:seed -- --force` (deletes all users).

## Deploy to a VPS

Requirements: Docker + Docker Compose plugin.

```sh
git clone <repo> aksa && cd aksa
cp .env.example .env
# set strong POSTGRES_PASSWORD and JWT_SECRET
# WEB_PORT=8080, and put a TLS reverse proxy in front (Caddy / nginx / Traefik)
# COOKIE_SECURE=true once the site is served over HTTPS
docker compose up -d --build
```

Example Caddy site (automatic HTTPS):

```
aksa.example.com {
  reverse_proxy 127.0.0.1:8080
}
```

Update: `git pull && docker compose up -d --build` (migrations run on API start).

Backups (Postgres + uploaded photos):

```sh
docker compose exec -T db pg_dump -U aksa aksa | gzip > backup-$(date +%F).sql.gz
docker run --rm -v aksa_uploads:/data -v "$PWD":/out alpine tar czf /out/uploads-$(date +%F).tgz -C /data .
```

### Going live with real users

- Set `DEMO_LOGIN=false` to hide one-click demo login and disable `/api/auth/demo`.
- Set `SEED_DEMO=false` so an empty database is not filled with demo content.
- There is no sign-up flow yet. Accounts are created by the seed. Adding registration is the next step.

## Environment variables

| Name | Default | Purpose |
| --- | --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | aksa / aksa / aksa | database |
| `JWT_SECRET` | required | signs the session cookie |
| `DEMO_PASSWORD` | `aksa-demo` | password of all demo accounts |
| `SEED_DEMO` | `true` | seed demo data when the DB is empty |
| `DEMO_LOGIN` | `true` | one-click demo login on the login page |
| `WEB_PORT` | `8080` | host port of the web container |
| `COOKIE_SECURE` | `false` | `true` behind HTTPS |
| `APP_TIMEZONE` | `Asia/Jakarta` | calendar day used for streaks |
| `DB_PORT` | `5432` | host port for local DB access (bound to 127.0.0.1) |

## API overview

All under `/api`, JSON, session cookie `aksa_session` (httpOnly, 30 days).

| Method | Path | |
| --- | --- | --- |
| POST | `/auth/login`, `/auth/demo`, `/auth/logout` | sign in / out |
| GET/PATCH | `/auth/me` | current user, edit name/bio/avatar |
| GET | `/home` | goals with streaks, last check-in days |
| POST | `/goals`, `/goals/:id/checkins` | create goal, daily check-in (creates a post) |
| GET/DELETE | `/goals/:id` | goal room / archive |
| GET | `/feed?tab=for_you\|following&before=` | feed, cursor by timestamp |
| GET | `/posts/:id` | post + comments |
| POST | `/posts/:id/like`, `/posts/:id/comments` | toggle like, comment |
| GET | `/people?q=`, `/users/:id`, `/users/:id/posts` | people, profile |
| POST | `/users/:id/follow` | toggle follow |
| GET/POST | `/dms`, `/dms/:id/messages` | conversations, messages (`?after=` for polling) |
| GET/POST | `/notifications`, `/notifications/read-all` | notifications |
| POST | `/uploads` | image upload (multipart `file`, ≤ 8 MB) → `/uploads/<file>` |

## Status

Done: landing page, demo login, home with streaks, create goal, goal room with photo check-in,
feed (for you / following), likes, comments, discover (94 goal ideas, people, follow), profile,
DMs (polling every 3 s), notifications, settings (profile, theme, language),
Terms & Privacy at `/legal?doc=terms|privacy` (adapted from aksaspace.com, text in `web/src/data/legal.ts`).

Not ported yet (show "Segera hadir"): premium, invites, saved posts, blocked people, groups,
archived rooms, friend verification. Native-only features (Screen Time, widgets, HealthKit,
pose-detection reps) have no web equivalent.
