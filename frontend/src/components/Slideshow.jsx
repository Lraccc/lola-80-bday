import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { getPhotos } from '../lib/api';
import { useBackendWarmup } from '../hooks/useBackendWarmup';
import { Sparkles } from './decor';

const SLIDE_MS = 7000;

/**
 * Fullscreen auto-advancing slideshow of the photo wall, for projecting
 * during the party: open the site with `?slideshow` in the URL.
 * Refreshes the photo list every few minutes so late uploads join in.
 */
export default function Slideshow() {
  useBackendWarmup(); // keep the backend awake for image redirects
  const [photos, setPhotos] = useState([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer;

    const load = async () => {
      try {
        const data = await getPhotos();
        if (!cancelled && data.photos.length) setPhotos(data.photos);
      } catch {
        /* backend waking up — just try again */
      }
      timer = setTimeout(load, 180000);
    };

    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const order = useMemo(
    () => [...photos].sort(() => Math.random() - 0.5),
    [photos]
  );

  useEffect(() => {
    if (order.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % order.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [order.length]);

  const current = order.length ? order[index % order.length] : null;

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-black">
      <Sparkles count={18} colors={['#FFEB66', '#FFB700']} />

      {!current && (
        <div className="relative z-10 px-8 text-center">
          <p className="font-script text-5xl text-paper sm:text-7xl">
            {EVENT.memoryWall.heading}
          </p>
          <p className="mt-4 animate-shimmer font-display text-xl italic text-paper/70">
            Waiting for the first photos…
          </p>
        </div>
      )}

      <AnimatePresence mode="sync">
        {current && (
          <motion.figure
            key={current.id + index}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-12"
          >
            <img
              src={current.url}
              alt={`${current.name} with ${EVENT.celebrant.name}`}
              className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            <figcaption className="mt-6 text-center">
              <p className="font-script text-4xl text-paper sm:text-5xl">
                {current.name}
              </p>
              {current.caption && (
                <p className="mt-1 font-display text-lg italic text-paper/75 sm:text-xl">
                  “{current.caption}”
                </p>
              )}
            </figcaption>
          </motion.figure>
        )}
      </AnimatePresence>
    </div>
  );
}
