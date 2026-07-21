import { useEffect, useState } from 'react';
import { getGreetings } from '../lib/api';
import { colorOf, initialsOf } from '../lib/avatar';

const MAX_MESSAGE_LENGTH = 150;

function truncateMessage(message) {
  if (message.length <= MAX_MESSAGE_LENGTH) return { text: message, isTruncated: false };
  return { text: message.slice(0, MAX_MESSAGE_LENGTH) + '…', isTruncated: true };
}

/**
 * Messages sent in by those who can't attend. Unlike CelebrationSection,
 * this is always visible — fetched as soon as the page loads — so a visitor
 * sees the messages without having to tap anything open.
 */
export default function MessagesFromAfar() {
  const [greetings, setGreetings] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer;

    const load = async (attempt = 0) => {
      try {
        const data = await getGreetings();
        if (!cancelled) setGreetings(data.greetings);
      } catch {
        if (cancelled) return;
        if (attempt < 30) {
          timer = setTimeout(() => load(attempt + 1), 5000);
        } else {
          setFailed(true);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="mt-6 rounded-3xl bg-white/70 p-6 shadow-xl ring-1 ring-rose/10">
      <p className="font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
        Messages from afar
      </p>

      {greetings === null && !failed && (
        <p className="py-6 text-center font-body text-xs italic text-cocoa-light">
          Gathering messages…
        </p>
      )}

      {failed && (
        <p className="py-6 text-center font-body text-xs italic text-cocoa-light">
          This is taking a little nap — please try again in a bit.
        </p>
      )}

      {greetings && greetings.length === 0 && (
        <p className="py-6 text-center font-body text-xs italic text-cocoa-light">
          No messages yet — be the first to send one from afar! 💌
        </p>
      )}

      {greetings && greetings.length > 0 && (
        <ul className="mt-3 grid gap-3">
          {greetings.map((g) => (
            <MessageCard key={g.id} name={g.name} message={g.message} />
          ))}
        </ul>
      )}
    </div>
  );
}

function MessageCard({ name, message }) {
  const { text, isTruncated } = truncateMessage(message);
  return (
    <li className="flex items-start gap-3 rounded-xl bg-blush-light/40 p-3 ring-1 ring-rose/10">
      <Avatar name={name} />
      <div className="min-w-0">
        <p className="truncate font-body text-sm font-semibold text-cocoa">{name}</p>
        {message && (
          <p className="mt-0.5 break-words font-display text-sm italic leading-snug text-cocoa-light">
            "{text}"{isTruncated && '…'}
          </p>
        )}
      </div>
    </li>
  );
}

function Avatar({ name }) {
  return (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-body text-xs font-bold text-white shadow-sm"
      style={{ backgroundColor: colorOf(name) }}
    >
      {initialsOf(name)}
    </span>
  );
}
