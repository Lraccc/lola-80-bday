import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { ApiError, submitRsvp } from '../lib/api';
import { FallingPetals, Flourish } from './decor';

const WAKE_MESSAGE =
  'The guest book is still waking up — please give it a few seconds and try again.';

export default function RsvpForm({ onSuccess }) {
  const [form, setForm] = useState({
    name: '',
    guestCount: 1,
    message: '',
    nickname: '', // honeypot — humans never see or fill this
  });
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [updated, setUpdated] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    setError('');

    if (!form.name.trim()) {
      setError('Please tell us your name.');
      return;
    }

    setStatus('sending');
    try {
      const res = await submitRsvp({
        name: form.name,
        guestCount: Number(form.guestCount),
        message: form.message,
        nickname: form.nickname,
      });
      setUpdated(Boolean(res.updated));
      setStatus('done');
      // Remembered so the photo wall can pre-fill their name.
      localStorage.setItem('lola80.guestName', form.name.trim());
      onSuccess?.();
    } catch (err) {
      setStatus('idle');
      if (err instanceof ApiError && err.status !== 503) {
        setError(err.message);
      } else {
        // 503, network failure, or timeout — most likely a cold backend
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
          {updated
            ? 'Your RSVP has been updated. We can’t wait to see you there!'
            : 'Your seat is saved. We can’t wait to celebrate with you!'}
        </p>
        <p className="relative mt-6 font-body text-xs uppercase tracking-[0.25em] text-cocoa-light">
          🤫 remember — it’s a surprise
        </p>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-cream px-6 py-10 shadow-xl ring-1 ring-rose/10 sm:px-10"
    >
      <h3 className="text-center font-script text-4xl text-rose sm:text-5xl">
        Will you be there?
      </h3>
      <Flourish className="mx-auto mt-2 w-40" />
      <p className="mt-4 text-center font-body text-xs leading-relaxed text-cocoa-light sm:text-sm">
        Kindly respond on or before{' '}
        <span className="font-semibold text-rose-deep">
          {EVENT.rsvp.deadlineDisplay}
        </span>
        .
      </p>

      <div className="mt-8 space-y-5">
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

        <div className="block">
          <span className="font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
            Are you bringing a guest?
          </span>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {[
              { count: 1, label: 'Just me' },
              { count: 2, label: 'Me + 1 guest' },
            ].map(({ count, label }) => {
              const active = Number(form.guestCount) === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, guestCount: count }))}
                  aria-pressed={active}
                  className={`rounded-xl border px-4 py-3 font-body text-sm font-semibold transition-colors ${
                    active
                      ? 'border-rose bg-rose text-white shadow'
                      : 'border-rose/20 bg-white/70 text-cocoa hover:border-rose/50'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="block">
          <span className="font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
            A message for the celebrant (optional)
          </span>
          <textarea
            value={form.message}
            onChange={set('message')}
            maxLength={500}
            rows={3}
            placeholder="Happy 80th! …"
            className="mt-2 w-full resize-none rounded-xl border border-rose/20 bg-white/70 px-4 py-3 font-body text-sm text-cocoa placeholder:text-cocoa/35 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20"
          />
        </label>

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
          {status === 'sending' ? 'Sending…' : 'Send my RSVP 💌'}
        </button>
      </div>
    </form>
  );
}
