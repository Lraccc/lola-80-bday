import { useState } from 'react';
import { motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { Butterfly, Flourish } from './decor';
import NoAttendanceForm from './NoAttendanceForm';
import MemoryWall from './MemoryWall';
import GuestWall from './GuestWall';
import GreetingWall from './GreetingWall';
import BackButton from './BackButton';

/* Shown instead of the full invitation when a guest can't make it in person.
   The greeting form lives on the same page as the memories and who's
   celebrating (both attending and sending love from afar), so filling it out
   feels like joining the wall rather than a detour before reaching it. */
export default function CantAttendScreen({ onBack }) {
  const [greetingRefresh, setGreetingRefresh] = useState(0);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
      className="watercolor-wash min-h-dvh bg-ink-deep"
    >
      {onBack && <BackButton onClick={onBack} />}

      <section className="mx-auto max-w-2xl px-4 pb-8 pt-16 text-center sm:pt-24">
        <Butterfly className="mx-auto w-16 opacity-90 sm:w-20" primary="#E6B800" secondary="#FFFFFF" />
        <h1 className="mt-5 font-script text-5xl text-sun-deep sm:text-6xl">
          We'll miss you there
        </h1>
        <Flourish className="mx-auto mt-3 w-40" />
        <p className="mx-auto mt-5 max-w-xl font-body text-sm leading-relaxed text-paper/70 sm:text-base">
          We're so sorry you can't join us in person, but you can still send{' '}
          {EVENT.celebrant.name} a heartfelt greeting below — and see everyone else who's
          celebrating with us.
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl items-start gap-8 px-4 pb-16 pt-4 lg:grid-cols-2">
        <div className="grid gap-8">
          <div id="greeting-form" className="scroll-mt-24">
            <NoAttendanceForm onSuccess={() => setGreetingRefresh((n) => n + 1)} />
          </div>
          {EVENT.memoryWall.enabled && (
            <div id="memories" className="scroll-mt-24">
              <MemoryWall />
            </div>
          )}
        </div>
        <div id="guests" className="scroll-mt-24">
          <GuestWall refreshKey={0} />
          <div className="mt-8">
            <GreetingWall refreshKey={greetingRefresh} />
          </div>
        </div>
      </section>

      <footer className="pb-10 text-center">
        <p className="font-script text-3xl text-sun">
          With love, for {EVENT.celebrant.name}
        </p>
        <p className="mt-2 font-body text-[0.65rem] uppercase tracking-[0.3em] text-paper/60">
          🤫 please keep it a secret
        </p>
      </footer>
    </motion.main>
  );
}
