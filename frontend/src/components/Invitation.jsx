import { motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { Butterfly, Flourish, Flower, Sprig } from './decor';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.9, ease: 'easeOut' },
};

/** The digital version of the printed card: cream details panel + blush RSVP panel. */
export default function Invitation() {
  return (
    <section className="relative mx-auto max-w-6xl px-4 pb-8 pt-10 sm:pt-16">
      <motion.div
        {...fadeUp}
        className="relative grid overflow-hidden rounded-3xl shadow-2xl ring-1 ring-rose/10 md:grid-cols-2"
      >
        {/* ── Left: event details ─────────────────────────────────────────── */}
        <div className="watercolor-wash relative bg-cream px-6 py-14 text-center sm:px-12">
          <Flower className="absolute -left-8 -top-8 w-28 opacity-60" petals="#EC9CBE" />
          <Flower className="absolute -bottom-10 -left-6 w-24 opacity-50" petals="#EFC2D1" />
          <Sprig className="absolute -right-4 top-6 w-14 opacity-40" />
          <Butterfly className="absolute right-4 top-4 w-14 opacity-70" flap={false} />

          <p className="font-script text-2xl text-cocoa sm:text-3xl">
            {EVENT.celebrant.introLine}
          </p>
          <h1 className="mt-1 font-script text-6xl text-rose sm:text-8xl">
            {EVENT.celebrant.name}&rsquo;s
          </h1>

          <div className="relative mx-auto mt-4 inline-block select-none font-display leading-none">
            <span className="text-[6.5rem] text-petal-deep drop-shadow-sm sm:text-[9rem]">
              {String(EVENT.celebrant.age)[0]}
            </span>
            <span className="-ml-2 text-[6.5rem] text-sage sm:text-[9rem]">
              {String(EVENT.celebrant.age)[1]}
            </span>
            <Flower className="absolute -left-7 -top-3 w-12 sm:w-16" petals="#EC9CBE" />
            <Flower className="absolute -bottom-2 -right-7 w-10 sm:w-14" petals="#EFC2D1" />
          </div>
          <p className="font-script text-3xl text-cocoa sm:text-4xl">
            {EVENT.celebrant.tagline}
          </p>

          <p className="mt-8 font-body text-sm font-bold uppercase tracking-[0.25em] text-rose-deep sm:text-base">
            {EVENT.date.display}
          </p>
          <p className="mt-4 font-body text-xs font-bold uppercase leading-relaxed tracking-wider text-forest sm:text-sm">
            @{EVENT.venue.name}
            <br />
            {EVENT.venue.address}
          </p>
          <p className="mt-4 font-body text-xs font-bold uppercase tracking-[0.3em] text-rose sm:text-sm">
            {EVENT.date.time}
          </p>

          <a
            href={EVENT.venue.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-block rounded-full border border-forest/30 px-5 py-2 font-body text-xs font-semibold tracking-wide text-forest transition-colors hover:bg-forest hover:text-cream"
          >
            📍 Open in Maps
          </a>
        </div>

        {/* ── Right: RSVP details ─────────────────────────────────────────── */}
        <div className="relative bg-blush px-6 py-14 text-center sm:px-12">
          <Flower className="absolute -right-8 -top-8 w-28 opacity-50" petals="#E27FA9" />
          <Sprig className="absolute -left-3 bottom-8 w-14 opacity-40" color="#87A878" />

          <h2 className="font-script text-5xl text-forest sm:text-6xl">RSVP</h2>
          <Flourish className="mx-auto mt-2 w-44" />

          <p className="mt-6 font-body text-xs font-semibold uppercase leading-relaxed tracking-wider text-cocoa sm:text-sm">
            {EVENT.rsvp.seatsNote}
          </p>
          <p className="mt-3 font-body text-xs font-semibold uppercase leading-relaxed tracking-wider text-cocoa sm:text-sm">
            {EVENT.rsvp.confirmNote}{' '}
            <span className="text-rose-deep">{EVENT.rsvp.deadlineDisplay}</span>
          </p>

          <h3 className="mt-10 font-script text-4xl text-sage-deep sm:text-5xl">
            Attire
          </h3>
          <div className="mx-auto mt-4 grid max-w-sm grid-cols-2 gap-6">
            <div>
              <p className="font-body text-[0.65rem] font-bold uppercase tracking-[0.2em] text-cocoa">
                Guest
              </p>
              <p className="mt-1 font-display text-lg italic text-cocoa-light">
                {EVENT.attire.guest}
              </p>
              <div className="mt-3 flex justify-center gap-2">
                {EVENT.attire.motifColors.map((c) => (
                  <span
                    key={c}
                    className="h-5 w-5 rounded-full ring-1 ring-black/10"
                    style={{ backgroundColor: c }}
                    title={c}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="font-body text-[0.65rem] font-bold uppercase tracking-[0.2em] text-cocoa">
                {EVENT.attire.celebrantLabel}
              </p>
              <div className="mt-3 flex justify-center gap-2">
                {EVENT.attire.celebrantColors.map((c) => (
                  <span
                    key={c}
                    className="h-5 w-5 rounded-full ring-1 ring-black/10"
                    style={{ backgroundColor: c }}
                    title={c}
                  />
                ))}
              </div>
              <p className="mt-3 font-body text-[0.65rem] leading-relaxed text-cocoa-light">
                {EVENT.attire.note}
              </p>
            </div>
          </div>

          {EVENT.surprise.enabled && (
            <>
              <h3 className="mt-10 font-script text-3xl text-mauve sm:text-4xl">
                {EVENT.surprise.heading}
              </h3>
              <p className="mx-auto mt-3 max-w-md font-body text-xs leading-relaxed text-cocoa-light sm:text-sm">
                {EVENT.surprise.note}
              </p>
            </>
          )}

          {EVENT.gifts.enabled && EVENT.gifts.note && (
            <>
              <h3 className="mt-10 font-script text-3xl text-gold-deep sm:text-4xl">
                {EVENT.gifts.heading}
              </h3>
              <p className="mx-auto mt-3 max-w-md font-body text-xs leading-relaxed text-cocoa-light sm:text-sm">
                {EVENT.gifts.note}
              </p>
            </>
          )}

          <p className="mt-10 font-script text-5xl text-sage-deep sm:text-6xl">
            See you!
          </p>
        </div>
      </motion.div>
    </section>
  );
}
