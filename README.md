# 🦋 Lola Alina's 80th — Digital Invitation

A digital invitation website for Lola's surprise 80th birthday, matching the
printed card's watercolor-floral look: an animated ~30-second intro, the
invitation card, an RSVP form, and a live guest wall.

| | |
|---|---|
| **Frontend** | React (Vite) + Tailwind CSS + Framer Motion → Render **Static Site** |
| **Backend** | Node.js + Express → Render **Web Service** (free tier, hibernates) |
| **Database** | Supabase (Postgres) via `@supabase/supabase-js` |

**How the cold start is handled:** Render's free web services hibernate when
idle and take ~30s to wake. The frontend pings `GET /health` the moment the
page loads, then plays a ~30-second animated intro. By the time the intro ends
the backend is usually warm; if not, the final scene loops gracefully
("Lighting the candles…") until the backend answers (capped at +30s), and the
guest wall / RSVP form retry quietly on their own — a cold backend never looks
like an error.

```
├── frontend/          React app (Vite + Tailwind + Framer Motion)
│   └── src/
│       ├── config/event.js      ✏️ ALL invitation copy & intro timing
│       ├── components/          intro scenes, card, RSVP form, guest wall
│       ├── hooks/useBackendWarmup.js
│       └── lib/api.js
├── backend/           Express API (health, guests, rsvp)
├── supabase/schema.sql
└── render.yaml        Render Blueprint for both services
```

---

## 1. Local setup

Prereqs: Node 18.17+ and a free [Supabase](https://supabase.com) account.

```bash
# from the repo root
npm install            # root helper (concurrently)
npm run install:all    # installs backend + frontend deps

# environment files
cp backend/.env.example backend/.env      # then fill in Supabase keys (step 2)
cp frontend/.env.example frontend/.env    # defaults work for local dev

# run both (API on :3001, site on :5173)
npm run dev
```

You can also run each side separately: `npm run dev` inside `backend/` or
`frontend/`.

> Without Supabase keys the API still boots and `/health` works — `/rsvp` and
> `/guests` just return a friendly 503 until keys are configured.

## 2. Supabase setup

1. Create a project at [supabase.com](https://supabase.com) (free tier is fine).
2. Open **SQL Editor → New query**, paste the contents of
   [`supabase/schema.sql`](supabase/schema.sql), and **Run**. This creates the
   `rsvps` table and locks it down with RLS (only the backend's service key
   can touch it).
3. Go to **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL` in `backend/.env`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env`

   ⚠️ The `service_role` key is a **secret** — backend only. Never put it in
   the frontend or commit it.

To hide an entry from the guest wall (spam, cancellations), set its
`accepted` column to `false` in the Supabase **Table Editor**.

## 3. Customizing content

- **All invitation copy** (names, date, venue, attire, RSVP deadline, intro
  captions & timing): [`frontend/src/config/event.js`](frontend/src/config/event.js)
- **Colors** (sampled from the printed card): `theme.extend.colors` in
  [`frontend/tailwind.config.js`](frontend/tailwind.config.js)
- **Fonts**: the Google Fonts `<link>` in
  [`frontend/index.html`](frontend/index.html) + `fontFamily` in the Tailwind config
- **Intro length**: `INTRO.durationsMs` in `event.js` (currently ~30s total,
  matched to Render's wake-up time)

## 4. Deploying to Render

### Option A — Blueprint (one shot)

Push this repo to GitHub, then in Render: **New → Blueprint** → select the
repo. [`render.yaml`](render.yaml) defines both services; you'll be prompted
for the environment variables below.

### Option B — manual

**Backend — New → Web Service**

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Plan | Free |

Environment variables:

| Key | Value |
|---|---|
| `SUPABASE_URL` | your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | your service_role key |
| `FRONTEND_ORIGIN` | your static site URL, e.g. `https://lola-80-bday.onrender.com` |

**Frontend — New → Static Site**

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |

Environment variables:

| Key | Value |
|---|---|
| `VITE_API_URL` | the backend URL, e.g. `https://lola-80-bday-api.onrender.com` |

Add a rewrite rule (Static Site → Redirects/Rewrites): `/*` → `/index.html`
(type: Rewrite).

> Deploy the backend first, copy its URL into the frontend's `VITE_API_URL`,
> then deploy the frontend — and set the frontend's final URL back into the
> backend's `FRONTEND_ORIGIN`. (`VITE_*` vars are baked in at build time, so
> changing one requires a redeploy of the static site.)

## 5. API reference

| Endpoint | Purpose |
|---|---|
| `GET /health` | Wake-up ping; no DB touch, returns `{ ok: true }` |
| `GET /guests` | Accepted guests + total headcount for the guest wall |
| `POST /rsvp` | `{ name, guestCount, message? }` — validated, rate-limited (10/15min/IP), honeypot-protected; re-submitting the same name updates the existing RSVP instead of duplicating it |
