import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EVENT } from './config/event';
import { useBackendWarmup } from './hooks/useBackendWarmup';
import IntroSequence from './components/IntroSequence';
import Invitation from './components/Invitation';
import RsvpForm from './components/RsvpForm';
import GuestWall from './components/GuestWall';
import GreetingWall from './components/GreetingWall';
import MemoryWall from './components/MemoryWall';
import SiteNav from './components/SiteNav';
import Slideshow from './components/Slideshow';
import CantAttendScreen from './components/CantAttendScreen';
import { BgMusicProvider } from './contexts/BgMusicContext';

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
  const [hasStarted, setHasStarted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [attendanceMode, setAttendanceMode] = useState('attending');
  const [guestRefresh, setGuestRefresh] = useState(0);
  // Once true, returning to the intro (via the back button) jumps straight
  // to the choice screen instead of replaying the whole build-up.
  const [returningToChoice, setReturningToChoice] = useState(false);
  const audioRef = useRef(null);

  const handleStart = () => {
    // Play music when user clicks start button
    if (audioRef.current) {
      audioRef.current.play().catch(() => {
        // Silently catch autoplay policy errors
      });
    }
    setHasStarted(true);
  };

  // Lets a guest who misclicked "Open the invitation" / "Can't attend"
  // return to that choice screen.
  const handleBack = () => {
    setReturningToChoice(true);
    setRevealed(false);
  };

  return (
    <div className="min-h-dvh bg-cream font-body text-cocoa">
      <audio
        ref={audioRef}
        src="/jahmusic-bellbirds-168140.mp3"
        loop
        volume={0.4}
        preload="auto"
      />
      <BgMusicProvider audioRef={audioRef}>
      <AnimatePresence mode="wait">
        {!hasStarted ? (
          <motion.div
            key="start"
            className="flex h-dvh items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <button
              onClick={handleStart}
              className="group relative inline-flex items-center justify-center gap-3 rounded-full bg-rose px-8 py-4 font-script text-2xl text-cream shadow-lg transition-all hover:scale-105 hover:shadow-xl active:scale-95"
            >
              <span>Begin</span>
              <span className="inline-block transition-transform group-hover:translate-x-1">
                →
              </span>
            </button>
          </motion.div>
        ) : !revealed ? (
          <IntroSequence
            key="intro"
            backendStatus={backendStatus}
            startAtSeal={returningToChoice}
            onFinish={(mode) => {
              setAttendanceMode(mode);
              setRevealed(true);
            }}
          />
        ) : attendanceMode === 'declined' ? (
          <CantAttendScreen key="declined" onBack={handleBack} />
        ) : (
          <motion.main
            key="invitation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
            className="watercolor-wash"
          >
            <SiteNav onBack={handleBack} />

            <Invitation />

            <section className="mx-auto grid max-w-6xl items-start gap-8 px-4 pb-16 pt-4 lg:grid-cols-2">
              <div className="grid gap-8">
                <div id="rsvp" className="scroll-mt-24">
                  <RsvpForm onSuccess={() => setGuestRefresh((n) => n + 1)} />
                </div>
                {EVENT.memoryWall.enabled && (
                  <div id="memories" className="scroll-mt-24">
                    <MemoryWall />
                  </div>
                )}
              </div>
              <div id="guests" className="scroll-mt-24">
                <GuestWall refreshKey={guestRefresh} />
                <div className="mt-8">
                  <GreetingWall refreshKey={0} />
                </div>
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
        )}
      </AnimatePresence>
      </BgMusicProvider>
    </div>
  );
}
