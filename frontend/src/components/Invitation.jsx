import { motion } from 'framer-motion';
import { EVENT } from '../config/event';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.9, ease: 'easeOut' },
};

/* The designed invitation card (frontend/public/MamaInvitationCard.png) —
   shown as-is, with just a maps link underneath. */
export default function Invitation() {
  return (
    <section className="relative mx-auto max-w-2xl px-4 pb-8 pt-10 sm:pt-16">
      <motion.div
        {...fadeUp}
        className="relative flex flex-col items-center overflow-hidden rounded-3xl border border-ink/10 bg-paper shadow-2xl ring-1 ring-sun/10"
      >
        <img
          src="/MamaInvitationCard.png"
          alt={`${EVENT.celebrant.introLine} ${EVENT.celebrant.name}'s ${EVENT.celebrant.age}th ${EVENT.celebrant.tagline} — ${EVENT.date.display}, ${EVENT.date.time}, at ${EVENT.venue.name}, ${EVENT.venue.address}`}
          className="w-full select-none"
        />
        {EVENT.venue.mapsUrl && (
          <a
            href={EVENT.venue.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="relative z-30 mb-8 mt-4 inline-block rounded-full border border-ink/30 px-5 py-2 font-body text-xs font-semibold tracking-wide text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            📍 Open in Maps
          </a>
        )}
      </motion.div>
    </section>
  );
}
