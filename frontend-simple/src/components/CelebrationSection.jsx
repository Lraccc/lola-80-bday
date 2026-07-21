import { useEffect, useState } from 'react';
import { getGuests } from '../lib/api';
import { colorOf, initialsOf } from '../lib/avatar';

const MAX_MESSAGE_LENGTH = 150;

function truncateMessage(message) {
  if (message.length <= MAX_MESSAGE_LENGTH) return { text: message, isTruncated: false };
  return { text: message.slice(0, MAX_MESSAGE_LENGTH) + '…', isTruncated: true };
}

/**
 * A collapsed-by-default wall of attending guests — nothing is fetched
 * until it's opened, so the page stays light for anyone just here to send
 * a greeting. Pictures, videos, and messages from those who can't attend
 * live in the separate, always-visible MessagesFromAfar component instead.
 */
export default function CelebrationSection() {
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const [guests, setGuests] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!everOpened) return;
    let cancelled = false;
    let timer;

    const load = async (attempt = 0) => {
      try {
        const data = await getGuests();
        if (!cancelled) setGuests(data.guests);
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
  }, [everOpened]);

  const toggle = () => {
    setOpen((o) => !o);
    setEverOpened(true);
  };

  return (
    <div className="mt-6 overflow-hidden rounded-3xl bg-white/70 shadow-xl ring-1 ring-rose/10">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left"
      >
        <span className="font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
          🎉 See who's celebrating
        </span>
        <span className="shrink-0 rounded-full border border-rose/40 bg-rose/5 px-4 py-2 font-body text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-rose">
          {open ? 'Tap to close' : 'Tap to open'}
        </span>
      </button>

      {open && (
        <div className="px-6 pb-6">
          {guests === null && !failed && (
            <p className="py-6 text-center font-body text-xs italic text-cocoa-light">
              Gathering everyone…
            </p>
          )}

          {failed && (
            <p className="py-6 text-center font-body text-xs italic text-cocoa-light">
              This is taking a little nap — please try again in a bit.
            </p>
          )}

          {guests && (
            <SectionBlock title="Who's celebrating with us">
              {guests.length === 0 ? (
                <EmptyNote>No one yet — be the first!</EmptyNote>
              ) : (
                <ul className="grid gap-3">
                  {guests.map((g) => (
                    <MessageCard key={g.id} name={g.name} message={g.message} />
                  ))}
                </ul>
              )}
            </SectionBlock>
          )}
        </div>
      )}
    </div>
  );
}

function SectionBlock({ title, children }) {
  return (
    <div className="mt-6 first:mt-4">
      <p className="mb-3 font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
        {title}
      </p>
      {children}
    </div>
  );
}

function EmptyNote({ children }) {
  return <p className="font-body text-xs italic text-cocoa-light">{children}</p>;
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
