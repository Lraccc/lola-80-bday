import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { getGuests } from '../lib/api';
import { Butterfly, Flourish } from './decor';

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

const MAX_MESSAGE_LENGTH = 150;

function truncateMessage(message, maxLength = MAX_MESSAGE_LENGTH) {
  if (message.length <= maxLength) return { full: message, truncated: message, isTruncated: false };
  return {
    full: message,
    truncated: message.substring(0, maxLength) + '…',
    isTruncated: true,
  };
}

/**
 * The wall of guests who have RSVP'd. Retries quietly every few seconds
 * while the backend is still waking up, so a cold start shows a friendly
 * "waking up" state instead of an error.
 */
export default function GuestWall({ refreshKey }) {
  const [state, setState] = useState({ status: 'loading', guests: [], totalGuests: 0 });
  const [expandedMessages, setExpandedMessages] = useState(new Set());

  useEffect(() => {
    let cancelled = false;
    let timer;

    const load = async (attempt = 0) => {
      try {
        const data = await getGuests();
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
    <div className="rounded-3xl bg-cream px-6 py-10 shadow-xl ring-1 ring-rose/10 sm:px-10">
      <h3 className="text-center font-script text-4xl text-rose sm:text-5xl">
        {EVENT.guestWall.heading}
      </h3>
      <Flourish className="mx-auto mt-2 w-40" />

      {state.status === 'loading' && (
        <div className="mt-10 flex flex-col items-center text-center">
          <Butterfly className="w-16 animate-float" />
          <p className="mt-4 animate-shimmer font-display text-lg italic text-cocoa-light">
            Waking up the guest book…
          </p>
        </div>
      )}

      {state.status === 'error' && (
        <p className="mt-10 text-center font-display text-lg italic text-cocoa-light">
          The guest book is taking a little nap. Check back soon!
        </p>
      )}

      {state.status === 'ready' && state.guests.length === 0 && (
        <p className="mt-10 text-center font-display text-lg italic text-cocoa-light">
          Be the first to RSVP — your name will bloom here. 🌸
        </p>
      )}

      {state.status === 'ready' && state.guests.length > 0 && (
        <>
          <p className="mt-4 text-center font-body text-xs uppercase tracking-[0.25em] text-cocoa-light">
            {state.totalGuests} {state.totalGuests === 1 ? 'guest' : 'guests'} celebrating
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {state.guests.map((g, i) => (
              <motion.li
                key={g.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: Math.min(i * 0.06, 0.6) }}
                className="flex items-start gap-4 rounded-2xl bg-white/60 p-4 ring-1 ring-rose/10"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-body text-sm font-bold text-white shadow-sm"
                  style={{ backgroundColor: colorOf(g.name) }}
                >
                  {initialsOf(g.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-body text-sm font-semibold text-cocoa">
                    {g.name}
                    {g.guest_count > 1 && (
                      <span className="ml-2 rounded-full bg-blush px-2 py-0.5 text-[0.65rem] font-bold text-mauve">
                        +{g.guest_count - 1}
                      </span>
                    )}
                  </p>
                  {EVENT.guestWall.showMessages && g.message && (
                    <div className="mt-1">
                      {(() => {
                        const isExpanded = expandedMessages.has(g.id);
                        const { truncated, full, isTruncated } = truncateMessage(g.message);
                        return (
                          <>
                            <p className="break-words font-display text-sm italic leading-snug text-cocoa-light">
                              "{isExpanded ? full : truncated}"
                            </p>
                            {isTruncated && (
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = new Set(expandedMessages);
                                  if (isExpanded) {
                                    updated.delete(g.id);
                                  } else {
                                    updated.add(g.id);
                                  }
                                  setExpandedMessages(updated);
                                }}
                                className="mt-1 font-body text-xs font-semibold text-rose hover:underline"
                              >
                                {isExpanded ? 'See less' : 'See more'}
                              </button>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </motion.li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
