import { useEffect, useState } from 'react';
import { getGreetings, getGuests } from '../lib/api';
import { colorOf, initialsOf } from '../lib/avatar';

const MAX_MESSAGE_LENGTH = 150;

function truncateMessage(message) {
  if (message.length <= MAX_MESSAGE_LENGTH) return { text: message, isTruncated: false };
  return { text: message.slice(0, MAX_MESSAGE_LENGTH) + '…', isTruncated: true };
}

/**
 * A collapsed-by-default section — nothing is fetched until it's opened, so
 * the page stays light for anyone just here to send a greeting. Mirrors the
 * "who's celebrating" walls from the main site: attending guests, plus the
 * pictures/videos sent in by everyone who can't make it. Text messages from
 * afar live in the separate, always-visible MessagesFromAfar component.
 */
export default function CelebrationSection() {
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const [guests, setGuests] = useState(null); // null = loading
  const [greetings, setGreetings] = useState(null);
  const [failed, setFailed] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [brokenPhotoIds, setBrokenPhotoIds] = useState(() => new Set());

  const markPhotoBroken = (id) =>
    setBrokenPhotoIds((prev) => new Set(prev).add(id));

  useEffect(() => {
    if (!everOpened) return;
    let cancelled = false;
    let timer;

    const load = async (attempt = 0) => {
      try {
        const [guestData, greetingData] = await Promise.all([getGuests(), getGreetings()]);
        if (!cancelled) {
          setGuests(guestData.guests);
          setGreetings(greetingData.greetings);
        }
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

  const photos = (greetings?.filter((g) => g.photoUrl) ?? []).filter(
    (g) => !brokenPhotoIds.has(g.id)
  );
  const videos = greetings?.filter((g) => g.videoUrl) ?? [];

  return (
    <>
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

          {photos.length > 0 && (
            <SectionBlock title="Pictures">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setLightboxPhoto(g)}
                    className="overflow-hidden rounded-xl ring-1 ring-rose/10"
                  >
                    <img
                      src={g.photoUrl}
                      alt={`${g.name}'s picture`}
                      loading="lazy"
                      onError={() => markPhotoBroken(g.id)}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </SectionBlock>
          )}

          {videos.length > 0 && (
            <SectionBlock title="Videos from those who can't attend">
              <ul className="grid gap-4">
                {videos.map((g) => (
                  <li key={g.id}>
                    <p className="mb-1.5 font-body text-sm font-semibold text-cocoa">
                      {g.name}
                    </p>
                    <video
                      src={g.videoUrl}
                      controls
                      preload="metadata"
                      className="w-full rounded-lg ring-1 ring-rose/10"
                    />
                  </li>
                ))}
              </ul>
            </SectionBlock>
          )}
        </div>
      )}
    </div>

    {lightboxPhoto && (
      <div
        onClick={() => setLightboxPhoto(null)}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4"
      >
        <img
          src={lightboxPhoto.photoUrl}
          alt={`${lightboxPhoto.name}'s picture`}
          className="max-h-[78vh] max-w-full rounded-xl shadow-2xl"
        />
        <p className="mt-4 font-script text-3xl text-blush">{lightboxPhoto.name}</p>
        <p className="mt-3 font-body text-[0.65rem] uppercase tracking-[0.25em] text-cream/50">
          tap anywhere to close
        </p>
      </div>
    )}
    </>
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
