import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
 * "waking up" state instead of an error. Collapsed by default so it doesn't
 * push the greeting wall below the fold — tapping the heading expands it.
 */
export default function GuestWall({ refreshKey }) {
  const [state, setState] = useState({ status: 'loading', guests: [], totalGuests: 0 });
  const [expandedMessages, setExpandedMessages] = useState(new Set());
  const [isOpen, setIsOpen] = useState(false);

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
    <div className="rounded-3xl bg-cream px-6 py-5 shadow-xl ring-1 ring-rose/10 sm:px-10">
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-expanded={isOpen}
        className="flex w-full flex-col items-center text-center"
      >
        <h3 className="font-script text-4xl text-rose sm:text-5xl">
          {EVENT.guestWall.heading}
        </h3>
        <Flourish className="mx-auto mt-2 w-40" />
        <span className="mt-3 inline-flex items-center gap-1.5 font-body text-xs font-semibold uppercase tracking-[0.2em] text-mauve">
          {isOpen ? 'Tap to hide' : "Tap to see who's celebrating with us"}
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            className={`h-3.5 w-3.5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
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
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
