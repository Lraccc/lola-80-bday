import { useEffect, useState } from 'react';
import { getGreetings } from '../lib/api';
import { colorOf, initialsOf } from '../lib/avatar';

const MAX_MESSAGE_LENGTH = 150;

function truncateMessage(message) {
  if (message.length <= MAX_MESSAGE_LENGTH) return { text: message, isTruncated: false };
  return { text: message.slice(0, MAX_MESSAGE_LENGTH) + '…', isTruncated: true };
}

/**
 * Everything sent in by those who can't attend — messages, pictures, and
 * videos. Always visible (fetched on mount), unlike CelebrationSection's
 * "who's celebrating" wall, which is for attending guests and stays
 * collapsed until tapped.
 */
export default function MessagesFromAfar() {
  const [greetings, setGreetings] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [brokenPhotoIds, setBrokenPhotoIds] = useState(() => new Set());

  const markPhotoBroken = (id) =>
    setBrokenPhotoIds((prev) => new Set(prev).add(id));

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

  const photos = (greetings?.filter((g) => g.photoUrl) ?? []).filter(
    (g) => !brokenPhotoIds.has(g.id)
  );
  const videos = greetings?.filter((g) => g.videoUrl) ?? [];

  return (
    <>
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
    <div className="mt-6">
      <p className="mb-3 font-body text-xs font-bold uppercase tracking-[0.15em] text-cocoa">
        {title}
      </p>
      {children}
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
