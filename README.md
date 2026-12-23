# Snobbin

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Drizzle

Create migration

```bash
npx drizzle-kit generate
```

Run migration

```bash
npx drizzle-kit migrate
```

## Tasks

- Add tests
- Add logging library
- Setup Github pipeline
- Implement data loading pattern for pagination query
- Add websocket events for real-time updates
- Review types to see if we can consolidate Zod, Drizzle and other types
- Add Auth0 production keys
- Add Google Analytics

## Public Groups

Group admins can turn on a public link with the Share button on the group page.
Anyone with the link (`/p/<token>`) can view and search the group without
logging in. They see items and overall ratings only, never individual ratings,
notes or members. Admins can also list a group on the Activity page, where
everyone signed in can find it. Resetting or turning off the link takes effect
immediately.

- Pages that require a login live in `src/app/(app)/`; anything outside that
  folder is public.
- Everything sent to visitors is listed field by field in
  `src/server/utils/share/to-public-group.ts`.
- The app has no rate limiting of its own. Limit requests to `/p/` at the
  reverse proxy or host.

## Schema

![DB Schema](/docs/QuickDBD-export.png)

## Database Keepalive

To prevent Supabase from pausing the project due to inactivity, an API route is available at `/api/keepalive`.

### Setting up Vercel Cron

1.  **Configure `vercel.json`**: I have already created a `vercel.json` file in the root directory that schedules this job to run daily at midnight.
2.  **Add `CRON_SECRET` Environment Variable**:
    - Go to your project settings in the Vercel Dashboard.
    - Add a new Environment Variable named `CRON_SECRET`.
    - You can generate a random string for this value.
    - Vercel will automatically include this secret in the `Authorization` header when it triggers the cron job.
3.  **Deploy**: Once you push these changes to Vercel, the cron job will be active.

The route performs a simple `SELECT 1` query to keep the database active and requires the `Authorization` header to match `Bearer ${process.env.CRON_SECRET}` for security.

## Health Check

An unauthenticated health check endpoint is available at `/api/health` for uptime monitors and automated health probes.

It verifies:

- Next.js server runtime status and uptime
- PostgreSQL database connectivity via `SELECT 1`
- Database query response time in milliseconds

Returns HTTP `200` with JSON status `"ok"` when healthy, or HTTP `503` with status `"error"` if the database is unreachable.
