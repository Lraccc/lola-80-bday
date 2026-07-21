import 'dotenv/config';
import os from 'node:os';
import { readFile, unlink } from 'node:fs/promises';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { supabase } from './supabase.js';
import {
  buildConsentUrl,
  deleteFromOneDrive,
  exchangeCode,
  getDownloadUrl,
  initOneDrive,
  msAppConfigured,
  onedriveConfigured,
  setRefreshToken,
  uploadLargeFileToOneDrive,
  uploadToOneDrive,
} from './onedrive.js';
import { validatePhotoMeta, validateRsvp } from './validate.js';
import { validateGreeting } from './validate.js';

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

const MAX_GREETING_PHOTO_BYTES = 15 * 1024 * 1024;
// ~300MB comfortably covers a 5-minute phone video (1080p H.264 is typically
// 8–10 Mbps, i.e. ~300–375MB for 5 min) without inviting multi-GB uploads.
// Safe to set above Microsoft Graph's 250MB simple-upload ceiling because
// videos go through the resumable/chunked upload session instead (see
// uploadLargeFileToOneDrive), which supports files far larger than this.
const MAX_GREETING_VIDEO_BYTES = 300 * 1024 * 1024;
const GREETING_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

const greetingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many greeting submissions from this device — please wait a while and try again.',
  },
});

const uploadGreeting = multer({
  // Disk-backed (not memoryStorage): a video greeting can be hundreds of MB,
  // and buffering that whole thing in RAM risks exhausting this free-tier
  // service's memory. The video is streamed from its temp file straight to
  // Microsoft Graph's resumable upload session instead (see
  // uploadLargeFileToOneDrive); temp files are unlinked once the request
  // finishes either way.
  storage: multer.diskStorage({
    destination: os.tmpdir(),
    filename: (_req, file, cb) =>
      cb(null, `${Date.now()}-${crypto.randomUUID()}-${file.fieldname}`),
  }),
  // Multer applies one fileSize ceiling across every field, so this is set to
  // the larger (video) limit; the smaller photo limit is enforced below once
  // we know which file is which.
  limits: { fileSize: MAX_GREETING_VIDEO_BYTES, files: 2, fields: 5 },
  fileFilter: (_req, file, cb) => {
    if (GREETING_TYPES[file.mimetype]) return cb(null, true);
    cb(new Error('Please upload one picture and one video greeting.'));
  },
}).fields([
  { name: 'photo', maxCount: 1 },
  { name: 'video', maxCount: 1 },
]);

app.post('/greetings', greetingLimiter, (req, res) => {
  if (!requireDb(res)) return;

  uploadGreeting(req, res, async (uploadError) => {
    const photo = req.files?.photo?.[0];
    const video = req.files?.video?.[0];

    try {
      if (uploadError) {
        const friendly =
          uploadError instanceof multer.MulterError &&
          uploadError.code === 'LIMIT_FILE_SIZE'
            ? `That file is too large — the video greeting must be under ${MAX_GREETING_VIDEO_BYTES / 1024 / 1024}MB.`
            : uploadError.message;
        return res.status(400).json({ error: friendly });
      }

      if (!photo && !video) {
        return res
          .status(400)
          .json({ error: 'Please attach a picture or a video greeting.' });
      }
      if (photo && photo.size > MAX_GREETING_PHOTO_BYTES) {
        return res.status(400).json({
          error: `Your picture greeting must be under ${MAX_GREETING_PHOTO_BYTES / 1024 / 1024}MB.`,
        });
      }
      if (video && video.size > MAX_GREETING_VIDEO_BYTES) {
        return res.status(400).json({
          error: `Your video greeting must be under ${MAX_GREETING_VIDEO_BYTES / 1024 / 1024}MB (about 5 minutes).`,
        });
      }

      const result = validateGreeting(req.body);
      if (!result.ok) {
        return res
          .status(400)
          .json({ error: result.errors.join(' '), errors: result.errors });
      }

      let photoItemId;
      let videoItemId;
      try {
        if (photo) {
          const photoExt = GREETING_TYPES[photo.mimetype];
          const photoFilename = `${Date.now()}-${crypto.randomUUID()}-photo.${photoExt}`;
          const photoBuffer = await readFile(photo.path);
          photoItemId = await uploadToOneDrive(photoBuffer, photoFilename, photo.mimetype);
        }
        if (video) {
          const videoExt = GREETING_TYPES[video.mimetype];
          const videoFilename = `${Date.now()}-${crypto.randomUUID()}-video.${videoExt}`;
          // Streamed from disk via a resumable upload session — see
          // uploadLargeFileToOneDrive for why (Graph's simple PUT tops out
          // at 250MB and is unreliable for big one-shot transfers).
          videoItemId = await uploadLargeFileToOneDrive(video.path, video.size, videoFilename);
        }
      } catch (err) {
        console.error('[greetings:upload]', err.message);
        if (photoItemId) await deleteFromOneDrive(photoItemId);
        if (videoItemId) await deleteFromOneDrive(videoItemId);
        return res.status(502).json({
          error: 'Something went wrong uploading your greeting. Please try again.',
        });
      }

      const { data, error } = await supabase
        .from('greetings')
        .insert({
          guest_name: result.value.name,
          message: result.value.message,
          photo_item_id: photoItemId || null,
          video_item_id: videoItemId || null,
        })
        .select('id, guest_name, message, created_at')
        .single();

      if (error) {
        console.error('[greetings:save]', error.message);
        if (photoItemId) await deleteFromOneDrive(photoItemId);
        if (videoItemId) await deleteFromOneDrive(videoItemId);
        return res.status(500).json({
          error: 'Something went wrong saving your greeting. Please try again.',
        });
      }

      res.status(201).json({ greeting: data });
    } finally {
      // Disk-backed multer storage means these are real temp files on the
      // service's ephemeral filesystem — always clean them up, win or lose.
      if (photo) await unlink(photo.path).catch(() => {});
      if (video) await unlink(video.path).catch(() => {});
    }
  });
});

// ── GET /greetings ───────────────────────────────────────────────────────────
// The public "can't attend" wall — greetings' text is safe to expose directly,
// but their photo/video live in OneDrive, so those are served as redirects
// (see /greetings/:id/photo and /greetings/:id/video) rather than raw URLs.
const toGreeting = (req, row) => ({
  id: row.id,
  name: row.guest_name,
  message: row.message,
  photoUrl: row.photo_item_id ? `${apiBase(req)}/greetings/${row.id}/photo` : null,
  videoUrl: row.video_item_id ? `${apiBase(req)}/greetings/${row.id}/video` : null,
  created_at: row.created_at,
});

app.get('/greetings', async (req, res) => {
  if (!requireDb(res)) return;

  const { data, error } = await supabase
    .from('greetings')
    .select('id, guest_name, message, photo_item_id, video_item_id, created_at')
    .eq('approved', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[greetings:list]', error.message);
    return res
      .status(500)
      .json({ error: 'Could not load the greetings. Please try again.' });
  }

  res.json({ greetings: data.map((row) => toGreeting(req, row)) });
});

// Redirects to a short-lived OneDrive download URL, same pattern as the photo
// wall's image route.
async function sendGreetingMedia(req, res, column) {
  if (!requireDb(res)) return;

  const { data, error } = await supabase
    .from('greetings')
    .select(column)
    .eq('id', req.params.id)
    .eq('approved', true)
    .maybeSingle();

  if (error) {
    console.error('[greetings:media]', error.message);
    return res.status(500).json({ error: 'Could not load this greeting.' });
  }
  const itemId = data?.[column];
  if (!itemId) return res.status(404).json({ error: 'Not found.' });

  try {
    const url = await getDownloadUrl(itemId);
    res.set('Cache-Control', 'private, max-age=1800');
    res.redirect(302, url);
  } catch (err) {
    console.error('[greetings:media]', err.message);
    res.status(502).json({ error: 'Could not load this greeting. Please try again.' });
  }
}

app.get('/greetings/:id/photo', (req, res) =>
  sendGreetingMedia(req, res, 'photo_item_id')
);
app.get('/greetings/:id/video', (req, res) =>
  sendGreetingMedia(req, res, 'video_item_id')
);

// ── Photo wall (files live in the host's OneDrive) ──────────────────────────
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const PHOTO_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'image/heif': 'heif',
};

function requirePhotos(res) {
  if (!requireDb(res)) return false;
  if (!onedriveConfigured()) {
    res.status(503).json({
      error: 'The photo wall is not set up yet. Please try again later.',
    });
    return false;
  }
  return true;
}

const isMissingTable = (error) =>
  error.code === 'PGRST205' || /could not find the table/i.test(error.message);

const apiBase = (req) => `${req.protocol}://${req.get('host')}`;

const toPhoto = (req, row) => ({
  id: row.id,
  name: row.guest_name,
  caption: row.caption,
  url: `${apiBase(req)}/photos/${row.id}/image`,
  created_at: row.created_at,
});

app.get('/photos', async (req, res) => {
  if (!requirePhotos(res)) return;

  const { data, error } = await supabase
    .from('photos')
    .select('id, guest_name, caption, created_at')
    .eq('approved', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[photos]', error.message);
    return res.status(isMissingTable(error) ? 503 : 500).json({
      error: 'Could not load the photo wall. Please try again.',
    });
  }

  res.json({ photos: data.map((row) => toPhoto(req, row)) });
});

// Redirects to a short-lived OneDrive download URL so image bytes are served
// by Microsoft's CDN instead of streaming through this free-tier service.
app.get('/photos/:id/image', async (req, res) => {
  if (!requirePhotos(res)) return;

  const { data, error } = await supabase
    .from('photos')
    .select('onedrive_item_id')
    .eq('id', req.params.id)
    .eq('approved', true)
    .maybeSingle();

  if (error) {
    console.error('[photos:image]', error.message);
    return res.status(500).json({ error: 'Could not load this photo.' });
  }
  if (!data) return res.status(404).json({ error: 'Photo not found.' });

  try {
    const url = await getDownloadUrl(data.onedrive_item_id);
    res.set('Cache-Control', 'private, max-age=1800');
    res.redirect(302, url);
  } catch (err) {
    console.error('[photos:image]', err.message);
    res.status(502).json({ error: 'Could not load this photo. Please try again.' });
  }
});

const photoLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many uploads from this device — please wait a while and try again.',
  },
});

const uploadPhoto = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PHOTO_BYTES, files: 1, fields: 5 },
  fileFilter: (_req, file, cb) => {
    if (PHOTO_TYPES[file.mimetype]) return cb(null, true);
    cb(new Error('Please upload a photo (JPG, PNG, WebP, GIF, or HEIC).'));
  },
}).single('photo');

app.post('/photos', photoLimiter, (req, res) => {
  if (!requirePhotos(res)) return;

  uploadPhoto(req, res, async (uploadError) => {
    if (uploadError) {
      const friendly =
        uploadError instanceof multer.MulterError &&
        uploadError.code === 'LIMIT_FILE_SIZE'
          ? `That photo is too large — please keep it under ${MAX_PHOTO_BYTES / 1024 / 1024}MB.`
          : uploadError.message;
      return res.status(400).json({ error: friendly });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Please attach a photo.' });
    }

    const meta = validatePhotoMeta(req.body);
    if (!meta.ok) {
      return res
        .status(400)
        .json({ error: meta.errors.join(' '), errors: meta.errors });
    }

    const ext = PHOTO_TYPES[req.file.mimetype];
    const filename = `${Date.now()}-${crypto.randomUUID()}.${ext}`;

    let itemId;
    try {
      itemId = await uploadToOneDrive(req.file.buffer, filename, req.file.mimetype);
    } catch (err) {
      console.error('[photos:upload]', err.message);
      return res
        .status(502)
        .json({ error: 'Something went wrong uploading your photo. Please try again.' });
    }

    const { data, error } = await supabase
      .from('photos')
      .insert({ ...meta.value, onedrive_item_id: itemId })
      .select('id, guest_name, caption, created_at')
      .single();

    if (error) {
      console.error('[photos:save]', error.message);
      // Don't leave an orphaned file in OneDrive if the insert failed.
      await deleteFromOneDrive(itemId);
      return res.status(isMissingTable(error) ? 503 : 500).json({
        error: 'Something went wrong saving your photo. Please try again.',
      });
    }

    res.status(201).json({ photo: toPhoto(req, data) });
  });
});

// ── OneDrive consent flow on the deployed backend (host-only) ───────────────
// Visit /auth/onedrive?key=<ADMIN_KEY> to (re)authorize the OneDrive account
// without any local tooling. Guarded by ADMIN_KEY so guests can't repoint
// photo storage at their own drive.
const ADMIN_KEY = process.env.ADMIN_KEY || '';

app.get('/auth/onedrive', (req, res) => {
  if (!ADMIN_KEY || req.query.key !== ADMIN_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  if (!msAppConfigured()) {
    return res
      .status(503)
      .json({ error: 'MS_CLIENT_ID / MS_CLIENT_SECRET are not set.' });
  }
  res.redirect(
    buildConsentUrl(`${apiBase(req)}/auth/onedrive/callback`, ADMIN_KEY)
  );
});

app.get('/auth/onedrive/callback', async (req, res) => {
  if (!ADMIN_KEY || req.query.state !== ADMIN_KEY) {
    return res.status(403).send('Forbidden');
  }
  if (!req.query.code) {
    return res
      .status(400)
      .send(`Sign-in failed: ${req.query.error_description || 'no code returned'}`);
  }

  try {
    const refreshToken = await exchangeCode(
      req.query.code,
      `${apiBase(req)}/auth/onedrive/callback`
    );
    // Persisted to Supabase, so it survives restarts automatically — no more
    // copying the token into the Render dashboard by hand.
    await setRefreshToken(refreshToken);
    res.type('html').send(`
      <div style="font-family:sans-serif;max-width:40rem;margin:3rem auto;line-height:1.6">
        <h2>✅ OneDrive connected!</h2>
        <p>The photo wall is live and the connection has been saved — it will
        keep working across restarts automatically. You can close this tab.</p>
      </div>
    `);
  } catch (err) {
    console.error('[auth:onedrive]', err.message);
    res.status(500).send(`Token exchange failed: ${err.message}`);
  }
});

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

// Load the persisted OneDrive token (if any) before accepting traffic, then
// start listening regardless — the server must boot even if Supabase is down.
initOneDrive().finally(() => {
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
});
