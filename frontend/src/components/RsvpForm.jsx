import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { ApiError, submitRsvp } from '../lib/api';
import { FallingPetals, Flourish } from './decor';

const WAKE_MESSAGE =
  'The guest book is still waking up — please give it a few seconds and try again.';

// A message for the celebrant should be a genuine note — not a single character
// and not a bare "Happy birthday". We reject anything shorter than this, or
// anything that has no words of its own once the usual greeting words,
// Filipino particles and the celebrant's name are stripped away.
const MIN_MESSAGE_LENGTH = 10;

const GENERIC_WORDS = new Set([
  // birthday greetings
  'happy', 'birthday', 'birthdays', 'bday', 'bdy', 'hbd', 'happybirthday',
  'happybday', 'belated', 'advance', 'advanced', 'greetings', 'greeting',
  // the milestone
  '50', '50th', 'fifty', 'fiftieth',
  // generic openers / honorifics
  'hi', 'hello', 'hey', 'dear', 'to', 'for',
  'lola', 'lolo', 'grandma', 'grandmother', 'nanay', 'mommy', 'mama', 'mom',
  'tita', 'tito', 'ate', 'kuya', 'maam', 'mam', 'sir', 'po', 'opo',
  // Filipino / Bisaya particles & fillers
  'la', 'lang', 'lng', 'na', 'ang', 'si', 'sa', 'ka', 'ko', 'mo', 'ni', 'kay',
  'ba', 'ug', 'og', 'ra', 'gyud', 'jud', 'kaayo',
  // the celebrant
  ...EVENT.celebrant.name.toLowerCase().split(/\s+/),
]);

// Returns an error string if the message is too short or purely generic,
// otherwise an empty string.
export function validateMessage(message) {
  const trimmed = message.trim();
  if (!trimmed) return `Please write a short message for ${EVENT.celebrant.name}.`;
  if (trimmed.length < MIN_MESSAGE_LENGTH)
    return 'Please write a little more — a heartfelt line or two means the world 💕';

  const words = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const hasOwnWords = words.some((w) => !GENERIC_WORDS.has(w));
  if (!hasOwnWords)
    return `A simple “Happy birthday” isn’t quite enough — please add a personal note for ${EVENT.celebrant.name} 💕`;

  return '';
}

export default function RsvpForm({ onSuccess }) {
  const [form, setForm] = useState({
    name: '',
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
    const messageError = validateMessage(form.message);
    if (messageError) {
      setError(messageError);
      return;
    }

    setStatus('sending');
    try {
      const res = await submitRsvp({
        name: form.name,
        guestCount: 1, // invitee-only — plus-ones go through Grace on Messenger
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
        className="relative overflow-hidden rounded-3xl bg-paper-deep px-6 py-14 text-center shadow-xl ring-1 ring-sun/10"
      >
        <FallingPetals count={10} />
        <p className="relative font-script text-5xl text-sun">Thank you!</p>
        <p className="relative mx-auto mt-4 max-w-sm font-display text-lg italic text-ink-light">
          {updated
            ? 'Your RSVP has been updated. We can’t wait to see you there!'
            : 'Your seat is saved. We can’t wait to celebrate with you!'}
        </p>
        <p className="relative mt-6 font-body text-xs uppercase tracking-[0.25em] text-ink-light">
          🤫 remember — it’s a surprise
        </p>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-paper-deep px-6 py-5 shadow-xl ring-1 ring-sun/10 sm:px-10"
    >
      <h3 className="text-center font-script text-4xl text-sun sm:text-5xl">
        Will you be there?
      </h3>
      <Flourish className="mx-auto mt-2 w-40" />
      <p className="mt-4 text-center font-body text-xs leading-relaxed text-ink-light sm:text-sm">
        Kindly respond on or before{' '}
        <span className="font-semibold text-sun-deep">
          {EVENT.rsvp.deadlineDisplay}
        </span>
        .
      </p>

      <div className="mt-6 space-y-5">
        <label className="block">
          <span className="font-body text-xs font-bold uppercase tracking-[0.15em] text-ink">
            Your name *
          </span>
          <input
            type="text"
            value={form.name}
            onChange={set('name')}
            maxLength={80}
            required
            placeholder="e.g. Maria Santos"
            className="mt-2 w-full rounded-xl border border-sun/20 bg-white/70 px-4 py-3 font-body text-sm text-ink placeholder:text-ink/35 focus:border-sun focus:outline-none focus:ring-2 focus:ring-sun/20"
          />
        </label>

        {EVENT.rsvp.messengerUrl && (
          <div className="rounded-xl bg-paper-deep/60 px-4 py-4 text-center ring-1 ring-sun/10">
            <p className="font-body text-xs leading-relaxed text-ink-light sm:text-sm">
              {EVENT.rsvp.plusOneNote}
            </p>
            <a
              href={EVENT.rsvp.messengerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-sun/40 bg-white/80 px-5 py-2.5 font-body text-xs font-semibold uppercase tracking-[0.12em] text-sun transition-colors hover:bg-sun hover:text-ink"
            >
              💬 {EVENT.rsvp.messengerLabel}
            </a>
          </div>
        )}

        <label className="block">
          <span className="font-body text-xs font-bold uppercase tracking-[0.15em] text-ink">
            A message for the celebrant *
          </span>
          <textarea
            value={form.message}
            onChange={set('message')}
            maxLength={500}
            rows={3}
            required
            placeholder={`Happy ${EVENT.celebrant.age}th, ${EVENT.celebrant.name}! Thank you for always…`}
            className="mt-2 w-full resize-none rounded-xl border border-sun/20 bg-white/70 px-4 py-3 font-body text-sm text-ink placeholder:text-ink/35 focus:border-sun focus:outline-none focus:ring-2 focus:ring-sun/20"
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
              className="rounded-xl bg-paper-deep px-4 py-3 text-center font-body text-xs text-ink-deep sm:text-sm"
              role="alert"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full rounded-full bg-sun px-8 py-3.5 font-body text-sm font-semibold uppercase tracking-[0.2em] text-ink shadow-lg transition-all hover:bg-sun-deep hover:shadow-xl active:scale-[0.99] disabled:cursor-wait disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Send my RSVP 💌'}
        </button>
      </div>
    </form>
  );
}
