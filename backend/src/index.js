import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { supabase } from './supabase.js';
import { validateRsvp } from './validate.js';

const app = express();
const port = process.env.PORT || 3001;

// Render sits behind a reverse proxy; this makes req.ip the real client IP
// so the rate limiter buckets per visitor instead of per proxy.
app.set('trust proxy', 1);

const allowedOrigins = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : true }));
app.use(express.json({ limit: '10kb' }));

// ── GET /health ──────────────────────────────────────────────────────────────
// Deliberately does NOT touch the database: this is the wake-up ping the
// frontend fires on page load to pull the service out of hibernation.
app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

function requireDb(res) {
  if (!supabase) {
    res.status(503).json({
      error: 'The guest book is not set up yet. Please try again later.',
    });
    return false;
  }
  return true;
}

// ── GET /guests ──────────────────────────────────────────────────────────────
app.get('/guests', async (_req, res) => {
  if (!requireDb(res)) return;

  const { data, error } = await supabase
    .from('rsvps')
    .select('id, name, guest_count, message, created_at')
    .eq('accepted', true)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[guests]', error.message);
    return res
      .status(500)
      .json({ error: 'Could not load the guest list. Please try again.' });
  }

  const totalGuests = data.reduce((sum, g) => sum + (g.guest_count || 0), 0);
  res.json({ guests: data, totalGuests });
});

// ── POST /rsvp ───────────────────────────────────────────────────────────────
const rsvpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many RSVPs from this device — please wait a while and try again.',
  },
});

app.post('/rsvp', rsvpLimiter, async (req, res) => {
  if (!requireDb(res)) return;

  const result = validateRsvp(req.body);
  if (!result.ok) {
    return res
      .status(400)
      .json({ error: result.errors.join(' '), errors: result.errors });
  }

  const { name, guest_count, message } = result.value;

  // If this name already RSVP'd, update that entry instead of duplicating it
  // on the guest wall. (% and _ are LIKE wildcards — escape them.)
  const likePattern = name.replace(/[%_]/g, '\\$&');
  const { data: existing, error: findError } = await supabase
    .from('rsvps')
    .select('id')
    .ilike('name', likePattern)
    .limit(1)
    .maybeSingle();

  if (findError) {
    console.error('[rsvp:find]', findError.message);
    return res
      .status(500)
      .json({ error: 'Something went wrong saving your RSVP. Please try again.' });
  }

  const query = existing
    ? supabase
        .from('rsvps')
        .update({ guest_count, message, accepted: true })
        .eq('id', existing.id)
        .select('id, name, guest_count')
        .single()
    : supabase
        .from('rsvps')
        .insert({ name, guest_count, message })
        .select('id, name, guest_count')
        .single();

  const { data, error } = await query;
  if (error) {
    console.error('[rsvp:save]', error.message);
    return res
      .status(500)
      .json({ error: 'Something went wrong saving your RSVP. Please try again.' });
  }

  res.status(existing ? 200 : 201).json({ rsvp: data, updated: Boolean(existing) });
});

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
