import { useState, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EVENT } from './config/event';
import { useBackendWarmup } from './hooks/useBackendWarmup';
import ChoiceScreen from './components/ChoiceScreen';
import Invitation from './components/Invitation';
import { Sparkles } from './components/decor';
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
  // Starts pinging /health immediately so the free-tier backend is warm by
  // the time a guest submits the RSVP or greeting form.
  useBackendWarmup();
  const [revealed, setRevealed] = useState(false);
  const [attendanceMode, setAttendanceMode] = useState('attending');
  const [guestRefresh, setGuestRefresh] = useState(0);
  const audioRef = useRef(null);

  const handleChoice = (mode) => {
    // Play music on the guest's first interaction (autoplay policy).
    if (audioRef.current) {
      audioRef.current.play().catch(() => {
        // Silently catch autoplay policy errors
      });
    }
    setAttendanceMode(mode);
    setRevealed(true);
  };

  // Lets a guest who misclicked "Open the invitation" / "Can't attend"
  // return to that choice screen.
  const handleBack = () => setRevealed(false);

  return (
    <div className="min-h-dvh bg-paper font-body text-ink">
      <audio
        ref={audioRef}
        src="/alex-morgan-documentary-nature-528316.mp3"
        loop
        volume={0.4}
        preload="auto"
      />
      <BgMusicProvider audioRef={audioRef}>
      <AnimatePresence mode="wait">
        {!revealed ? (
          <ChoiceScreen key="choice" onChoose={handleChoice} />
        ) : attendanceMode === 'declined' ? (
          <CantAttendScreen key="declined" onBack={handleBack} />
        ) : (
          <motion.main
            key="invitation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
            className="watercolor-wash bg-ink-deep"
          >
            <SiteNav onBack={handleBack} />

            <div className="relative overflow-hidden">
              <Sparkles count={50} />
              <Invitation />
            </div>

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
              <p className="font-script text-3xl text-sun">
                With love, for {EVENT.celebrant.name}
              </p>
              <p className="mt-2 font-body text-[0.65rem] uppercase tracking-[0.3em] text-paper/60">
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
