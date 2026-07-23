import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { getGreetings } from '../lib/api';
import { Butterfly, Flourish } from './decor';
import { useBgMusic } from '../contexts/BgMusicContext';

const AVATAR_COLORS = ['#B4718A', '#87A878', '#C9A24B', '#8E5265', '#E27FA9', '#7A695E'];

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

function colorOf(name) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

/**
 * The wall of guests who can't make it in person but sent a greeting
 * instead — their message plus whatever photo/video they attached. Kept
 * separate from GuestWall (attending) and MemoryWall (general shared
 * photos). Retries quietly while the backend wakes up, same as GuestWall.
 */
export default function GreetingWall({ refreshKey }) {
  const [state, setState] = useState({ status: 'loading', greetings: [] });
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const bgMusic = useBgMusic();

  useEffect(() => {
    let cancelled = false;
    let timer;

    const load = async (attempt = 0) => {
      try {
        const data = await getGreetings();
        if (!cancelled) setState({ status: 'ready', ...data });
      } catch {
        if (cancelled) return;
        if (attempt < 30) {
          timer = setTimeout(() => load(attempt + 1), 5000);
        } else {
          setState((s) => ({ ...s, status: 'error' }));
        }
      }
    };

    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [refreshKey]);

  return (
    <div className="rounded-3xl bg-cream px-6 py-5 shadow-xl ring-1 ring-rose/10 sm:px-10">
      <h3 className="text-center font-script text-4xl text-rose sm:text-5xl">
        {EVENT.greetingWall.heading}
      </h3>
      <Flourish className="mx-auto mt-2 w-40" />
      <p className="mx-auto mt-3 max-w-lg text-center font-body text-xs leading-relaxed text-cocoa-light sm:text-sm">
        {EVENT.greetingWall.subheading}
      </p>

      {state.status === 'loading' && (
        <div className="mt-10 flex flex-col items-center text-center">
          <Butterfly className="w-16 animate-float" />
          <p className="mt-4 animate-shimmer font-display text-lg italic text-cocoa-light">
            Gathering the greetings…
          </p>
        </div>
      )}

      {state.status === 'error' && (
        <p className="mt-10 text-center font-display text-lg italic text-cocoa-light">
          The greetings are taking a little nap. Check back soon!
        </p>
      )}

      {state.status === 'ready' && state.greetings.length === 0 && (
        <p className="mt-10 text-center font-display text-lg italic text-cocoa-light">
          No greetings yet — the first one will bloom here. 🌸
        </p>
      )}

      {state.status === 'ready' && state.greetings.length > 0 && (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2">
          {state.greetings.map((g, i) => (
            <motion.li
              key={g.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: Math.min(i * 0.06, 0.6) }}
              className="rounded-2xl bg-white/60 p-4 ring-1 ring-rose/10"
            >
              <div className="flex items-start gap-4">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-body text-sm font-bold text-white shadow-sm"
                  style={{ backgroundColor: colorOf(g.name) }}
                >
                  {initialsOf(g.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-body text-sm font-semibold text-cocoa">
                    {g.name}
                  </p>
                  <p className="mt-1 break-words font-display text-sm italic leading-snug text-cocoa-light">
                    "{g.message}"
                  </p>
                </div>
              </div>

              {(g.photoUrl || g.videoUrl) && (
                <div className="mt-3 grid gap-3">
                  {g.photoUrl && (
                    <button
                      type="button"
                      onClick={() => setLightboxPhoto(g)}
                      className="block overflow-hidden rounded-xl ring-1 ring-rose/10 focus:outline-none focus:ring-2 focus:ring-rose"
                    >
                      <img
                        src={g.photoUrl}
                        alt={`${g.name}'s greeting`}
                        loading="lazy"
                        className="max-h-72 w-full object-cover"
                      />
                    </button>
                  )}
                  {g.videoUrl && (
                    <video
                      src={g.videoUrl}
                      controls
                      preload="metadata"
                      className="w-full rounded-xl ring-1 ring-rose/10"
                      onPlay={() => bgMusic?.duck()}
                      onPause={() => bgMusic?.release()}
                      onEnded={() => bgMusic?.release()}
                    />
                  )}
                </div>
              )}
            </motion.li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4"
          >
            <motion.img
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              src={lightboxPhoto.photoUrl}
              alt={`${lightboxPhoto.name}'s greeting`}
              className="max-h-[78vh] max-w-full rounded-xl shadow-2xl"
            />
            <p className="mt-4 font-script text-3xl text-blush">{lightboxPhoto.name}</p>
            <p className="mt-3 font-body text-[0.65rem] uppercase tracking-[0.25em] text-cream/50">
              tap anywhere to close
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
