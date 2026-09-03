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
├── frontend-simple/   Large-print, single-page "can't attend" greeting form —
│   └── src/           no intro animation or navigation. For guests who may
│       ├── config.js  ✏️ its copy      not find the main site easy to use;
│       └── App.jsx                     shares the same backend.
├── backend/           Express API (health, guests, rsvp, greetings, photos)
├── supabase/schema.sql
└── render.yaml        Render Blueprint for all three services
```

---

## 1. Local setup

Prereqs: Node 18.17+ and a free [Supabase](https://supabase.com) account.

```bash
# from the repo root
npm install            # root helper (concurrently)
npm run install:all    # installs backend + frontend deps

# environment files
cp backend/.env.example backend/.env               # then fill in Supabase keys (step 2)
cp frontend/.env.example frontend/.env              # defaults work for local dev
cp frontend-simple/.env.example frontend-simple/.env # defaults work for local dev

# run the main site + API (API on :3001, site on :5173)
npm run dev

# or run the greeting form + API instead (site on :5174)
npm run dev:greeting
```

You can also run each side separately: `npm run dev` inside `backend/`,
`frontend/`, or `frontend-simple/`.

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
- **Greeting frontend's copy** (heading, intro text, default message, family
  contact): [`frontend-simple/src/config.js`](frontend-simple/src/config.js)

## 4. Deploying to Render

### Option A — Blueprint (one shot)

Push this repo to GitHub, then in Render: **New → Blueprint** → select the
repo. [`render.yaml`](render.yaml) defines all three services; you'll be
prompted for the environment variables below.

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
| `FRONTEND_ORIGIN` | comma-separated static site URLs, e.g. `https://lola-80-bday.onrender.com,https://lola-80-bday-greeting.onrender.com` |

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

**Greeting frontend — New → Static Site** (same steps, different root)

| Setting | Value |
|---|---|
| Root Directory | `frontend-simple` |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |
| `VITE_API_URL` | same backend URL as above |

For both static sites, add a rewrite rule (Static Site →
Redirects/Rewrites): `/*` → `/index.html` (type: Rewrite).

> Deploy the backend first, copy its URL into each frontend's `VITE_API_URL`,
> then deploy the frontends — and set both of their final URLs (comma-
> separated) back into the backend's `FRONTEND_ORIGIN`. (`VITE_*` vars are
> baked in at build time, so changing one requires a redeploy of that static
> site.)

## 5. API reference

| Endpoint | Purpose |
|---|---|
| `GET /health` | Wake-up ping; no DB touch, returns `{ ok: true }` |
| `GET /guests` | Accepted guests + total headcount for the guest wall |
| `POST /rsvp` | `{ name, guestCount, message? }` — validated, rate-limited (10/15min/IP), honeypot-protected; re-submitting the same name updates the existing RSVP instead of duplicating it |
| `GET /photos` | Approved photo-wall entries (name, caption, image URL) |
| `GET /photos/:id/image` | 302-redirects to a short-lived OneDrive download URL |
| `POST /photos` | Multipart upload (`photo` + `name` + optional `caption`), ≤8MB, images only, rate-limited (20/15min/IP); file is stored in the host's OneDrive |

## 6. Photo wall & OneDrive

Guests can upload a photo of themselves with Lola ("Memories with Lola"
section). Files are stored in a folder in the host's **OneDrive** (default:
`Lola 80th Photos`, override with `ONEDRIVE_FOLDER`); Supabase only keeps the
metadata (`photos` table — flip `approved` to `false` to hide an entry).

One-time setup:

1. [portal.azure.com](https://portal.azure.com) → **Microsoft Entra ID → App
   registrations → New registration**. Supported account types: include
   **Personal Microsoft accounts**; Redirect URI (type **Web**):
   `http://localhost:5555/callback`.
2. Copy the **Application (client) ID** → `MS_CLIENT_ID`. Then **Certificates
   & secrets → New client secret** — copy the secret **Value** →
   `MS_CLIENT_SECRET` (both in `backend/.env`).
3. From `backend/`, run `node scripts/get-onedrive-token.js`, open the printed
   URL, sign in with the OneDrive account that should receive the photos, and
   approve. The script writes `MS_REFRESH_TOKEN` into `backend/.env`.
4. Set the same four `MS_*` vars (plus `ONEDRIVE_FOLDER` if customized) in the
   Render backend's environment.

**Event day:** open `https://<your-frontend>/?slideshow` for a fullscreen,
auto-advancing slideshow of every uploaded photo (refreshes itself every few
minutes) — or just open the OneDrive folder and use its built-in slideshow.
