import { motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { Flourish, FloatingButterflies } from './decor';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.9, ease: 'easeOut' },
};

/* The digital twin of the printed card. Artwork pieces are cut straight from
   InvCard.jpg (frontend/public/decor/*.webp); the layout mirrors the card's
   geometry — cream sheet rgb(255,252,243), inset blush panel rgb(250,224,227)
   at the same proportions — so each cutout's background and embedded panel
   seams line up with the real panels underneath. */
export default function Invitation() {
  return (
    <section className="relative mx-auto max-w-6xl px-4 pb-8 pt-10 sm:pt-16">
      <motion.div
        {...fadeUp}
        className="relative overflow-hidden rounded-3xl bg-[#FFFCF3] shadow-2xl ring-1 ring-rose/10 md:grid md:grid-cols-[1.207fr_1fr]"
      >
        {/* ── Left: event details ─────────────────────────────────────────── */}
        <div className="relative text-center md:py-16 md:pl-10 md:pr-24">
          {/* mobile: the artwork's whole left page, maps button floating on top */}
          <div className="relative md:hidden">
            <img
              src="/decor/hero-mobile.webp"
              alt={`${EVENT.celebrant.introLine} ${EVENT.celebrant.name}'s ${EVENT.celebrant.age} ${EVENT.celebrant.tagline} — ${EVENT.date.display}, ${EVENT.venue.name}, ${EVENT.venue.address}, ${EVENT.date.time}`}
              className="w-full select-none"
            />
            <a
              href={EVENT.venue.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="absolute bottom-[3%] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-forest/30 bg-[#FFFCF3]/80 px-5 py-2 font-body text-xs font-semibold tracking-wide text-forest backdrop-blur-sm transition-colors hover:bg-forest hover:text-cream"
            >
              📍 Open in Maps
            </a>
          </div>

          {/* desktop: live text over the cream sheet */}
          <div className="hidden md:block">
            <p className="font-script text-2xl text-cocoa sm:text-3xl">
              {EVENT.celebrant.introLine}
            </p>
            <h1 className="mt-1 font-script text-6xl text-rose sm:text-8xl">
              {EVENT.celebrant.name}&rsquo;s
            </h1>

            <img
              src="/decor/eighty.webp"
              alt={String(EVENT.celebrant.age)}
              className="mx-auto mt-2 w-56 select-none sm:w-72 md:w-80"
            />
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
              className="relative z-30 mt-6 inline-block rounded-full border border-forest/30 px-5 py-2 font-body text-xs font-semibold tracking-wide text-forest transition-colors hover:bg-forest hover:text-cream"
            >
              📍 Open in Maps
            </a>
          </div>
        </div>

        {/* ── Right: RSVP details on the inset blush panel ────────────────── */}
        <div className="relative">
          {/* mobile: the artwork's whole right page + gifts note (not on the card) */}
          <div className="md:hidden">
            <img
              src="/decor/rsvp-mobile.webp"
              alt={`RSVP — ${EVENT.rsvp.confirmNote} ${EVENT.rsvp.deadlineDisplay}. Attire: guest ${EVENT.attire.guest}. ${EVENT.attire.note} ${EVENT.surprise.heading} ${EVENT.surprise.note} See you!`}
              className="w-full select-none"
            />
            {EVENT.gifts.enabled && EVENT.gifts.note && (
              <div className="px-8 pb-12 pt-4 text-center">
                <h3 className="font-script text-3xl text-gold-deep">
                  {EVENT.gifts.heading}
                </h3>
                <p className="mx-auto mt-3 max-w-md font-body text-xs leading-relaxed text-cocoa-light">
                  {EVENT.gifts.note}
                </p>
              </div>
            )}
          </div>

          {/* desktop: live text on the blush panel */}
          <div className="hidden bg-[#FAE0E3] px-6 py-12 text-center sm:px-10 md:mb-[17%] md:mr-[16.5%] md:mt-[9.7%] md:block">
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
            <div className="mx-auto mt-5 grid max-w-md grid-cols-3 items-start gap-3 sm:gap-5">
              {/* guest gown */}
              <div className="flex flex-col items-center">
                <img src="/decor/gown.webp" alt="" className="mask-soft w-16 sm:w-20" />
                <p className="mt-2 font-body text-[0.65rem] font-bold uppercase tracking-[0.2em] text-cocoa">
                  Guest
                </p>
                <p className="mt-1 font-display text-base italic text-cocoa-light sm:text-lg">
                  {EVENT.attire.guest}
                </p>
              </div>

              {/* celebrant motif */}
              <div className="flex flex-col items-center pt-2">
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

              {/* motif suit */}
              <div className="flex flex-col items-center">
                <img src="/decor/suit.webp" alt="" className="mask-soft w-16 sm:w-20" />
                <p className="mt-2 font-body text-[0.65rem] font-bold uppercase tracking-[0.2em] text-cocoa">
                  Motif
                </p>
                <div className="mt-2 flex justify-center gap-2">
                  {EVENT.attire.motifColors.map((c) => (
                    <span
                      key={c}
                      className="h-4 w-4 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>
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
        </div>

        {/* ── Artwork framing, cut from the printed card ──────────────────── */}
        <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
          {/* desktop: full borders + butterflies, seams aligned to the panel */}
          <img
            src="/decor/corner-tl.webp"
            alt=""
            className="mask-corner-tl absolute left-0 top-0 hidden w-[16%] md:block"
          />
          <img
            src="/decor/corner-bl.webp"
            alt=""
            className="mask-corner-bl absolute bottom-0 left-0 hidden w-[14.1%] md:block"
          />
          <img
            src="/decor/corner-tr.webp"
            alt=""
            className="mask-corner-tr absolute right-0 top-0 hidden w-[12%] md:block"
          />
          <img
            src="/decor/corner-br.webp"
            alt=""
            className="mask-corner-br absolute bottom-0 right-0 hidden w-[12%] md:block"
          />
          <img
            src="/decor/butterfly-pink.webp"
            alt=""
            className="mask-fade-b absolute left-[33%] top-0 hidden w-[27.4%] md:block"
          />
          <img
            src="/decor/butterfly-pale.webp"
            alt=""
            className="mask-bottom absolute bottom-0 left-[35%] hidden w-[24.8%] md:block"
          />
        </div>

        {/* ── Floating butterflies that drift in when the card appears ─────── */}
        <FloatingButterflies className="z-[25]" />
      </motion.div>
    </section>
  );
}
