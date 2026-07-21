import { useEffect, useRef, useState } from 'react';
import { CONFIG } from './config';
import { ApiError, submitGreeting } from './lib/api';
import { compressImage } from './lib/image';
import CelebrationSection from './components/CelebrationSection';
import MessagesFromAfar from './components/MessagesFromAfar';

const WAKE_MESSAGE =
  "This page is just waking up — please wait a few seconds, then press Send again.";

// Kept in sync with MAX_GREETING_VIDEO_BYTES in backend/src/index.js.
const MAX_VIDEO_BYTES = 300 * 1024 * 1024;

const emptyForm = () => ({
  name: '',
  message: CONFIG.defaultMessage,
  nickname: '', // honeypot — humans never see or fill this
});

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [photo, setPhoto] = useState(null);
  const [video, setVideo] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');
  const photoRef = useRef(null);
  const videoRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  useEffect(() => {
    // Browsers block audio autoplay until the visitor interacts with the
    // page, so start the music on the first tap/click/keypress anywhere.
    const unlock = () => {
      audioRef.current?.play().catch(() => {});
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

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
        `That video is too big. Please choose one under ${MAX_VIDEO_BYTES / 1024 / 1024}MB (about 5 minutes).`
      );
      if (videoRef.current) videoRef.current.value = '';
      return;
    }
    setError('');
    setVideo(picked);
  };

  const resetForm = () => {
    setForm(emptyForm());
    setPhoto(null);
    setVideo(null);
    setPhotoPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    if (photoRef.current) photoRef.current.value = '';
    if (videoRef.current) videoRef.current.value = '';
    setStatus('idle');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    setError('');

    if (!form.name.trim()) {
      setError('Please write your name.');
      return;
    }
    if (!form.message.trim()) {
      setError(`Please write a short message for ${CONFIG.celebrantName}.`);
      return;
    }
    if (!photo && !video) {
      setError('Please add a picture or a video.');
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
      await submitGreeting(formData);
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      if (err instanceof ApiError && err.status !== 503) {
        setError(err.message);
      } else {
        setError(WAKE_MESSAGE);
      }
    }
  };

  return (
    <div className="watercolor-wash min-h-dvh px-4 py-8 sm:py-14">
      <audio ref={audioRef} src="/jahmusic-bellbirds-168140.mp3" loop preload="auto" />
      <div className="mx-auto max-w-xl">
        {status === 'done' ? (
          <DoneCard onReset={resetForm} />
        ) : (
          <>
            <header className="text-center">
              <span className="text-4xl" aria-hidden="true">
                🌸
              </span>
              <video
                className="relative z-10 mx-auto mt-4 max-h-[45vh] w-64 max-w-full rounded-2xl shadow-2xl sm:w-80"
                src="/lola.mp4"
                autoPlay
                loop
                muted
                playsInline
              />
              <h1 className="mt-3 whitespace-pre-line font-script text-4xl leading-tight text-rose-deep sm:text-5xl">
                {CONFIG.heading}
              </h1>
              <p className="mx-auto mt-4 max-w-md font-body text-sm leading-relaxed text-cocoa-light sm:text-base">
                {CONFIG.intro}
              </p>
            </header>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-5 rounded-3xl bg-white/70 p-6 shadow-xl ring-1 ring-rose/10 sm:p-8"
            >
              <label className="block">
                <span className="block font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
                  1. Your name
                </span>
                <input
                  type="text"
                  value={form.name}
                  onChange={set('name')}
                  maxLength={80}
                  disabled={status === 'sending'}
                  placeholder="e.g. Maria Santos"
                  className="mt-2 w-full rounded-xl border border-rose/20 bg-white px-4 py-3 font-body text-sm text-cocoa placeholder:text-cocoa/35 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20"
                />
              </label>

              <label className="block">
                <span className="block font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
                  2. Your message for {CONFIG.celebrantName}
                </span>
                <textarea
                  value={form.message}
                  onChange={set('message')}
                  maxLength={500}
                  rows={4}
                  disabled={status === 'sending'}
                  className="mt-2 w-full resize-none rounded-xl border border-rose/20 bg-white px-4 py-3 font-body text-sm text-cocoa focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20"
                />
                <span className="mt-1.5 block font-body text-xs text-cocoa-light">
                  We've started it for you — feel free to change it.
                </span>
              </label>

              <div>
                <p className="font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
                  3. Add a picture or a video
                </p>
                <p className="mt-1 font-body text-xs text-cocoa-light">
                  Please add at least one of these.
                </p>

                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-blush-light/50 p-4 ring-1 ring-rose/10">
                    <p className="text-center font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
                      📷 Picture
                    </p>
                    <button
                      type="button"
                      onClick={() => photoRef.current?.click()}
                      disabled={status === 'sending'}
                      className="mt-3 flex h-40 w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-rose/25 bg-white transition-colors hover:border-rose/50"
                    >
                      {photoPreview ? (
                        <img
                          src={photoPreview}
                          alt="Your chosen picture"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="px-3 text-center font-body text-xs text-cocoa-light">
                          Tap here to
                          <br />choose a picture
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
                    <p className="text-center font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
                      🎥 Video
                    </p>
                    <button
                      type="button"
                      onClick={() => videoRef.current?.click()}
                      disabled={status === 'sending'}
                      className="mt-3 flex h-40 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-rose/25 bg-white px-4 text-center transition-colors hover:border-rose/50"
                    >
                      {video ? (
                        <>
                          <span className="text-3xl" aria-hidden="true">
                            🎬
                          </span>
                          <span className="mt-2 break-all font-body text-xs text-cocoa-light">
                            {video.name}
                          </span>
                        </>
                      ) : (
                        <span className="px-3 font-body text-xs text-cocoa-light">
                          Tap here to
                          <br />choose a video
                        </span>
                      )}
                    </button>
                    <input
                      ref={videoRef}
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => pickVideo(e.target.files?.[0])}
                    />
                  </div>
                </div>
              </div>

              {/* honeypot — hidden from humans, tempting for bots */}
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

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-blush-light px-4 py-3 text-center font-body text-xs text-mauve-deep sm:text-sm"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full rounded-full bg-rose px-8 py-3.5 font-body text-sm font-semibold uppercase tracking-[0.2em] text-white shadow-lg transition-all hover:bg-rose-deep hover:shadow-xl active:scale-[0.99] disabled:cursor-wait disabled:opacity-60"
              >
                {status === 'sending' ? 'Sending…' : '💌 Send My Greeting'}
              </button>
            </form>

            <CelebrationSection />

            <MessagesFromAfar />

            <p className="mt-6 text-center font-body text-xs text-cocoa-light sm:text-sm">
              Having trouble?{' '}
              <a
                href={CONFIG.familyContact.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-rose underline underline-offset-2"
              >
                {CONFIG.familyContact.label}
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function DoneCard({ onReset }) {
  return (
    <div className="rounded-3xl bg-white/70 px-6 py-14 text-center shadow-xl ring-1 ring-rose/10">
      <span className="text-5xl" aria-hidden="true">
        🎉
      </span>
      <p className="mt-4 font-script text-5xl text-rose">Thank you!</p>
      <p className="mx-auto mt-4 max-w-sm font-display text-lg italic text-cocoa-light">
        Your greeting has been sent. It will mean the world to {CONFIG.celebrantName}. 💕
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-8 rounded-full border border-rose/40 bg-white px-6 py-2.5 font-body text-xs font-semibold uppercase tracking-[0.16em] text-rose-deep transition-colors hover:bg-rose hover:text-white"
      >
        Send Another Greeting
      </button>
    </div>
  );
}
