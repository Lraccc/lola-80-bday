import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EVENT } from './config/event';
import { useBackendWarmup } from './hooks/useBackendWarmup';
import IntroSequence from './components/IntroSequence';
import Invitation from './components/Invitation';
import RsvpForm from './components/RsvpForm';
import GuestWall from './components/GuestWall';
import MemoryWall from './components/MemoryWall';
import Slideshow from './components/Slideshow';

// Event-day projector mode: open the site with ?slideshow in the URL.
const IS_SLIDESHOW = new URLSearchParams(window.location.search).has('slideshow');

export default function App() {
  if (IS_SLIDESHOW) return <Slideshow />;
  return <InvitationApp />;
}

function InvitationApp() {
  // Starts pinging /health immediately so the free-tier backend wakes up
  // while the intro plays.
  const backendStatus = useBackendWarmup();
  const [revealed, setRevealed] = useState(false);
  const [guestRefresh, setGuestRefresh] = useState(0);

  return (
    <div className="min-h-dvh bg-cream font-body text-cocoa">
      <AnimatePresence mode="wait">
        {!revealed ? (
          <IntroSequence
            key="intro"
            backendStatus={backendStatus}
            onFinish={() => setRevealed(true)}
          />
        ) : (
          <motion.main
            key="invitation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
            className="watercolor-wash"
          >
            <Invitation />

            <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-8 pt-4 lg:grid-cols-2">
              <RsvpForm onSuccess={() => setGuestRefresh((n) => n + 1)} />
              <GuestWall refreshKey={guestRefresh} />
            </section>

            {EVENT.memoryWall.enabled && (
              <section className="mx-auto max-w-6xl px-4 pb-16">
                <MemoryWall />
              </section>
            )}

            <footer className="pb-10 text-center">
              <p className="font-script text-3xl text-rose">
                With love, for {EVENT.celebrant.name}
              </p>
              <p className="mt-2 font-body text-[0.65rem] uppercase tracking-[0.3em] text-cocoa-light">
                🤫 please keep it a secret
              </p>
            </footer>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
