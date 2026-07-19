import { motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { Butterfly, Flourish } from './decor';
import MemoryWall from './MemoryWall';
import GuestWall from './GuestWall';

/* Shown instead of the full invitation when a guest sends a greeting via
   the "can't attend" form — no RSVP section, just the memories and who's
   celebrating, since there's nothing left for them to confirm. */
export default function ThankYouScreen() {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
      className="watercolor-wash min-h-dvh"
    >
      <section className="mx-auto max-w-2xl px-4 pb-8 pt-16 text-center sm:pt-24">
        <Butterfly className="mx-auto w-16 opacity-90 sm:w-20" primary="#E27FA9" secondary="#F6D7E0" />
        <h1 className="mt-5 font-script text-5xl text-rose-deep sm:text-6xl">
          Thank you for your greeting!
        </h1>
        <Flourish className="mx-auto mt-3 w-40" />
        <p className="mx-auto mt-5 max-w-xl font-body text-sm leading-relaxed text-cocoa-light sm:text-base">
          We're so sorry you can't join us, but your message will mean the world to{' '}
          {EVENT.celebrant.name}. While you're here, take a look at the memories shared
          so far and everyone who's celebrating with us.
        </p>
      </section>

      <section className="mx-auto grid max-w-5xl gap-8 px-4 pb-16 pt-4">
        {EVENT.memoryWall.enabled && (
          <div id="memories" className="scroll-mt-24">
            <MemoryWall />
          </div>
        )}
        <div id="guests" className="scroll-mt-24">
          <GuestWall refreshKey={0} />
        </div>
      </section>

      <footer className="pb-10 text-center">
        <p className="font-script text-3xl text-rose">
          With love, for {EVENT.celebrant.name}
        </p>
        <p className="mt-2 font-body text-[0.65rem] uppercase tracking-[0.3em] text-cocoa-light">
          🤫 please keep it a secret
        </p>
      </footer>
    </motion.main>
  );
}
