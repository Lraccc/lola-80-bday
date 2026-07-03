import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { ApiError, getPhotos, submitPhoto } from '../lib/api';
import { compressImage } from '../lib/image';
import { Butterfly, Flourish } from './decor';

const WAKE_MESSAGE =
  'The photo wall is still waking up — please give it a few seconds and try again.';

export default function MemoryWall() {
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const [photos, setPhotos] = useState(null); // null = loading, [] = empty
  const [loadFailed, setLoadFailed] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  // Photos are only fetched once the card is first expanded.
  useEffect(() => {
    if (!everOpened) return;
    let cancelled = false;
    let timer;

    const load = async (attempt = 0) => {
      try {
        const data = await getPhotos();
        if (!cancelled) setPhotos(data.photos);
      } catch {
        if (cancelled) return;
        if (attempt < 30) timer = setTimeout(() => load(attempt + 1), 5000);
        else setLoadFailed(true);
      }
    };

    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [everOpened]);

  const toggle = () => {
    setOpen((o) => !o);
    setEverOpened(true);
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-cream shadow-xl ring-1 ring-rose/10">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="group flex w-full items-center justify-between gap-4 px-6 py-6 text-left sm:px-10"
      >
        <span className="flex items-center gap-3">
          <span className="text-2xl leading-none sm:text-3xl" aria-hidden="true">
            📸
          </span>
          <h3 className="font-script text-3xl text-rose sm:text-4xl">
            {EVENT.memoryWall.heading}
          </h3>
        </span>
        <span className="flex shrink-0 items-center gap-2 font-body text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-rose/70">
          <span className="hidden sm:inline">{open ? 'Hide' : 'Open'}</span>
          <motion.svg
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.4 }}
            viewBox="0 0 12 8"
            className="h-2.5 w-4 fill-rose"
          >
            <path d="M1.4 0 6 4.6 10.6 0 12 1.4l-6 6-6-6z" />
          </motion.svg>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-10 sm:px-10">
              <Flourish className="mx-auto w-40" />
              <p className="mx-auto mb-6 mt-4 max-w-lg text-center font-body text-xs leading-relaxed text-cocoa-light sm:text-sm">
                {EVENT.memoryWall.subheading}
              </p>
              <UploadCard
                onUploaded={(photo) => setPhotos((p) => [photo, ...(p || [])])}
              />

      {photos === null && !loadFailed && (
        <div className="mt-10 flex flex-col items-center text-center">
          <Butterfly className="w-16 animate-float" />
          <p className="mt-4 animate-shimmer font-display text-lg italic text-cocoa-light">
            Gathering the memories…
          </p>
        </div>
      )}

      {loadFailed && (
        <p className="mt-10 text-center font-display text-lg italic text-cocoa-light">
          The photo wall is taking a little nap. Check back soon!
        </p>
      )}

      {photos && photos.length === 0 && (
        <p className="mt-10 text-center font-display text-lg italic text-cocoa-light">
          No photos yet — share the first memory! 📸
        </p>
      )}

      {photos && photos.length > 0 && (
        <div className="mt-8 columns-2 gap-3 sm:columns-3 [&>*]:mb-3">
          {photos.map((p) => (
            <motion.button
              key={p.id}
              type="button"
              onClick={() => setLightbox(p)}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="group relative block w-full overflow-hidden rounded-2xl ring-1 ring-rose/10 focus:outline-none focus:ring-2 focus:ring-rose"
            >
              <img
                src={p.url}
                alt={`${p.name} with Lola`}
                loading="lazy"
                className="w-full transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-8 text-left font-body text-xs font-semibold text-white">
                {p.name}
              </span>
            </motion.button>
          ))}
        </div>
      )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4"
          >
            <motion.img
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              src={lightbox.url}
              alt={`${lightbox.name} with Lola`}
              className="max-h-[78vh] max-w-full rounded-xl shadow-2xl"
            />
            <p className="mt-4 font-script text-3xl text-blush">{lightbox.name}</p>
            {lightbox.caption && (
              <p className="mt-1 max-w-md text-center font-display text-base italic text-cream/80">
                “{lightbox.caption}”
              </p>
            )}
            <p className="mt-3 font-body text-[0.65rem] uppercase tracking-[0.25em] text-cream/50">
              tap anywhere to close
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function UploadCard({ onUploaded }) {
  const [name, setName] = useState(
    () => localStorage.getItem('lola80.guestName') || ''
  );
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const pickFile = (picked) => {
    if (!picked) return;
    setFile(picked);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(picked);
    });
  };

  const reset = () => {
    setFile(null);
    setCaption('');
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    setError('');

    if (!name.trim()) return setError('Please tell us your name.');
    if (!file) return setError('Please choose a photo first.');

    setStatus('sending');
    try {
      const compressed = await compressImage(file);
      const form = new FormData();
      form.append('photo', compressed);
      form.append('name', name);
      form.append('caption', caption);
      const res = await submitPhoto(form);

      localStorage.setItem('lola80.guestName', name.trim());
      onUploaded(res.photo);
      reset();
      setStatus('done');
      setTimeout(() => setStatus('idle'), 4000);
    } catch (err) {
      setStatus('idle');
      if (err instanceof ApiError && err.status !== 503) setError(err.message);
      else setError(WAKE_MESSAGE);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-xl rounded-2xl bg-white/60 p-5 ring-1 ring-rose/10"
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        {/* photo picker / preview */}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-36 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-rose/30 bg-blush-light/50 transition-colors hover:border-rose/60 sm:w-36"
        >
          {preview ? (
            <img src={preview} alt="preview" className="h-full w-full object-cover" />
          ) : (
            <span className="px-3 text-center font-body text-xs text-cocoa-light">
              📸 Tap to choose
              <br />a photo
            </span>
          )}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => pickFile(e.target.files?.[0])}
        />

        <div className="flex-1 space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            placeholder="Your name"
            className="w-full rounded-xl border border-rose/20 bg-white/70 px-4 py-2.5 font-body text-sm text-cocoa placeholder:text-cocoa/35 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20"
          />
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={140}
            placeholder="A short caption (optional)"
            className="w-full rounded-xl border border-rose/20 bg-white/70 px-4 py-2.5 font-body text-sm text-cocoa placeholder:text-cocoa/35 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20"
          />
          <button
            type="submit"
            disabled={status === 'sending'}
            className="w-full rounded-full bg-rose px-6 py-2.5 font-body text-xs font-semibold uppercase tracking-[0.2em] text-white shadow transition-all hover:bg-rose-deep active:scale-[0.99] disabled:cursor-wait disabled:opacity-60"
          >
            {status === 'sending' ? 'Uploading…' : 'Add our photo 📸'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 rounded-xl bg-blush-light px-4 py-2.5 text-center font-body text-xs text-mauve-deep"
            role="alert"
          >
            {error}
          </motion.p>
        )}
        {status === 'done' && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 rounded-xl bg-sage-light px-4 py-2.5 text-center font-body text-xs text-forest"
          >
            Thank you! Your memory is on the wall. 💐
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}
