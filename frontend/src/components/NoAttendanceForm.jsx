import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { ApiError, submitGreeting } from '../lib/api';
import { compressImage } from '../lib/image';
import { FallingPetals } from './decor';
import { validateMessage } from './RsvpForm';

const WAKE_MESSAGE =
  'The greeting form is still waking up — please give it a few seconds and try again.';

// Kept in sync with MAX_GREETING_VIDEO_BYTES in backend/src/index.js.
const MAX_VIDEO_BYTES = 300 * 1024 * 1024;

export default function NoAttendanceForm({ onSuccess }) {
  const [form, setForm] = useState({
    name: '',
    message: '',
    nickname: '',
  });
  const [photo, setPhoto] = useState(null);
  const [video, setVideo] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const photoRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const pickPhoto = (picked) => {
    if (!picked) return;
    setPhoto(picked);
    setPhotoPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(picked);
    });
  };

  const pickVideo = (picked) => {
    if (!picked) return;
    if (picked.size > MAX_VIDEO_BYTES) {
      setError(
        `That video is too large — please keep it under ${MAX_VIDEO_BYTES / 1024 / 1024}MB (about 5 minutes).`
      );
      if (videoRef.current) videoRef.current.value = '';
      return;
    }
    setError('');
    setVideo(picked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    setError('');

    if (!form.name.trim()) {
      setError('Please tell us your name.');
      return;
    }
    const messageError = validateMessage(form.message);
    if (messageError) {
      setError(messageError);
      return;
    }
    if (!photo && !video) {
      setError('Please attach a picture or a video greeting.');
      return;
    }

    setStatus('sending');
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('message', form.message);
      if (photo) formData.append('photo', await compressImage(photo));
      if (video) formData.append('video', video);
      formData.append('nickname', form.nickname);
      const res = await submitGreeting(formData);

      localStorage.setItem('lola80.guestName', form.name.trim());
      setStatus('done');
      onSuccess?.(res);
    } catch (err) {
      setStatus('idle');
      if (err instanceof ApiError && err.status !== 503) {
        setError(err.message);
      } else {
        setError(WAKE_MESSAGE);
      }
    }
  };

  if (status === 'done') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7 }}
        className="relative overflow-hidden rounded-3xl bg-cream px-6 py-14 text-center shadow-xl ring-1 ring-rose/10"
      >
        <FallingPetals count={10} />
        <p className="relative font-script text-5xl text-rose">Thank you!</p>
        <p className="relative mx-auto mt-4 max-w-sm font-display text-lg italic text-cocoa-light">
          Your greeting has been sent — it will mean the world to {EVENT.celebrant.name}.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.35 }}
      className="relative w-full max-w-2xl rounded-[2rem] bg-cream px-5 py-6 shadow-2xl ring-1 ring-rose/10 sm:px-8 sm:py-8"
    >
      <p className="whitespace-pre-line font-script text-4xl text-rose-deep sm:text-5xl">
        {EVENT.greetings.heading}
      </p>
      <p className="mt-4 max-w-xl font-body text-sm leading-relaxed text-cocoa-light sm:text-base">
        {EVENT.greetings.intro}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <label className="block">
          <span className="font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
            Your name *
          </span>
          <input
            type="text"
            value={form.name}
            onChange={set('name')}
            maxLength={80}
            required
            placeholder="e.g. Maria Santos"
            className="mt-2 w-full rounded-xl border border-rose/20 bg-white/70 px-4 py-3 font-body text-sm text-cocoa placeholder:text-cocoa/35 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20"
          />
        </label>

        <label className="block">
          <span className="font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
            Message for Lola Alina *
          </span>
          <textarea
            value={form.message}
            onChange={set('message')}
            maxLength={500}
            rows={4}
            required
            placeholder="Send your heartfelt note, blessings, and surprise wishes…"
            className="mt-2 w-full resize-none rounded-xl border border-rose/20 bg-white/70 px-4 py-3 font-body text-sm text-cocoa placeholder:text-cocoa/35 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20"
          />
        </label>

        <p className="font-body text-xs italic text-cocoa-light">
          Attach a picture, a video, or both — whatever you'd like to share.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-blush-light/50 p-4 ring-1 ring-rose/10">
            <p className="font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
              Picture greeting
            </p>
            <button
              type="button"
              onClick={() => photoRef.current?.click()}
              className="mt-3 flex h-40 w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-rose/25 bg-white/75 transition-colors hover:border-rose/50"
            >
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Picture preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="px-3 text-center font-body text-xs text-cocoa-light">
                  Tap to choose
                  <br />a picture
                </span>
              )}
            </button>
            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => pickPhoto(e.target.files?.[0])}
            />
          </div>

          <div className="rounded-2xl bg-blush-light/50 p-4 ring-1 ring-rose/10">
            <p className="font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
              Video greeting
            </p>
            <button
              type="button"
              onClick={() => videoRef.current?.click()}
              className="mt-3 flex h-40 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-rose/25 bg-white/75 px-4 text-center transition-colors hover:border-rose/50"
            >
              {video ? (
                <>
                  <span className="text-3xl" aria-hidden="true">
                    🎥
                  </span>
                  <span className="mt-2 break-all font-body text-xs text-cocoa-light">
                    {video.name}
                  </span>
                </>
              ) : (
                <span className="px-3 font-body text-xs text-cocoa-light">
                  Tap to choose<br />a video
                </span>
              )}
            </button>
            <p className="mt-2 text-center font-body text-[0.65rem] text-cocoa-light">
              Up to ~5 minutes ({MAX_VIDEO_BYTES / 1024 / 1024}MB max)
            </p>
            <input
              ref={videoRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => pickVideo(e.target.files?.[0])}
            />
          </div>
        </div>

        <input
          type="text"
          value={form.nickname}
          onChange={set('nickname')}
          name="nickname"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-xl bg-blush-light px-4 py-3 text-center font-body text-xs text-mauve-deep sm:text-sm"
              role="alert"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full rounded-full bg-rose px-8 py-3.5 font-body text-sm font-semibold uppercase tracking-[0.2em] text-white shadow-lg transition-all hover:bg-rose-deep hover:shadow-xl active:scale-[0.99] disabled:cursor-wait disabled:opacity-60"
        >
          {status === 'sending' ? 'Uploading… this can take a few minutes for longer videos' : EVENT.greetings.buttonLabel}
        </button>
      </form>
    </motion.div>
  );
}