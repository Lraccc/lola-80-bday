import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { INTRO } from '../config/event';
import { Butterfly, FallingPetals, Flower, Sparkles } from './decor';
import ConfirmModal from './ConfirmModal';

const SCENES = ['hush', 'bloom', 'flutter', 'glow', 'seal'];
const SEEN_KEY = 'lola80.seenIntro';

/**
 * The animated build-up before the invitation is revealed (~2 minutes).
 * Doubles as the grace period for Render's free-tier backend to wake up:
 * the final scene keeps looping gently until the backend answers (or we've
 * waited long enough), so a cold start never looks like a broken page.
 */
export default function IntroSequence({ backendStatus, onFinish, startAtSeal = false }) {
  // Returning from "Back" skips straight to the choice screen instead of
  // replaying the ~2 minute build-up the guest already watched.
  const [sceneIndex, setSceneIndex] = useState(() =>
    startAtSeal ? SCENES.length - 1 : 0
  );
  const [sealDwelled, setSealDwelled] = useState(() => startAtSeal);
  const [waitedOut, setWaitedOut] = useState(() => startAtSeal);
  const [waitingIndex, setWaitingIndex] = useState(0);
  const [showSkip, setShowSkip] = useState(false);

  const scene = SCENES[sceneIndex];
  const isSeal = scene === 'seal';

  const seenBefore = useMemo(() => {
    try {
      return localStorage.getItem(SEEN_KEY) === '1';
    } catch {
      return false;
    }
  }, []);

  // Advance through the story scenes on their configured timers.
  useEffect(() => {
    if (isSeal) return;
    const t = setTimeout(
      () => setSceneIndex((i) => i + 1),
      INTRO.durationsMs[scene]
    );
    return () => clearTimeout(t);
  }, [scene, isSeal]);

  // Final scene: minimum dwell, then a capped extra wait for the backend.
  useEffect(() => {
    if (!isSeal) return;
    const dwell = setTimeout(() => setSealDwelled(true), INTRO.durationsMs.seal);
    const cap = setTimeout(
      () => setWaitedOut(true),
      INTRO.durationsMs.seal + INTRO.maxExtraWaitMs
    );
    return () => {
      clearTimeout(dwell);
      clearTimeout(cap);
    };
  }, [isSeal]);

  const canOpen =
    isSeal && sealDwelled && (backendStatus !== 'waking' || waitedOut);

  // Cycle the gentle "still preparing" captions while we wait.
  useEffect(() => {
    if (!isSeal || canOpen) return;
    const t = setInterval(
      () => setWaitingIndex((i) => (i + 1) % INTRO.copy.waiting.length),
      4000
    );
    return () => clearInterval(t);
  }, [isSeal, canOpen]);

  // Offer the skip link before the seal scene, then hide it once the
  // viewer reaches the choice screen.
  useEffect(() => {
    setShowSkip(!isSeal);
  }, [isSeal, seenBefore]);

  const finish = (mode = 'attending') => {
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* private browsing — no matter */
    }
    onFinish(mode);
  };

  const skipToSeal = () => setSceneIndex(SCENES.length - 1);

  return (
    <div className="relative h-dvh overflow-hidden bg-cream">
      <AnimatePresence>
        {scene === 'hush' && <HushScene key="hush" />}
        {scene === 'bloom' && <BloomScene key="bloom" />}
        {scene === 'flutter' && <FlutterScene key="flutter" />}
        {scene === 'glow' && <GlowScene key="glow" />}
        {scene === 'seal' && (
          <SealScene
            key="seal"
            canOpen={canOpen}
            waitingCaption={INTRO.copy.waiting[waitingIndex]}
            onOpen={() => finish('attending')}
            onOpenGreeting={() => finish('declined')}
          />
        )}
      </AnimatePresence>

      {/* progress petals */}
      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {SCENES.map((s, i) => (
          <span
            key={s}
            className={`h-2 rounded-full transition-all duration-700 ${
              i === sceneIndex ? 'w-6 bg-rose' : 'w-2 bg-rose/30'
            }`}
          />
        ))}
      </div>

      {showSkip && !isSeal && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={skipToSeal}
          className="absolute bottom-5 right-5 z-10 rounded-full px-4 py-2 font-body text-xs tracking-wide text-cocoa/60 transition-colors hover:bg-cocoa/5 hover:text-cocoa"
        >
          {INTRO.copy.skip} →
        </motion.button>
      )}
    </div>
  );
}

/* ── shared bits ───────────────────────────────────────────────────────────── */

function Scene({ children, className = '' }) {
  return (
    <motion.div
      className={`absolute inset-0 flex flex-col items-center justify-center px-6 text-center ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.4, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

function Caption({ lines, dark = false, delay = 0.6 }) {
  const [heading, sub] = lines;
  return (
    <div className="relative z-10 mt-8">
      <motion.h2
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, delay }}
        className={`font-script text-4xl sm:text-6xl ${dark ? 'text-cream' : 'text-rose-deep'}`}
      >
        {heading}
      </motion.h2>
      {sub && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, delay: delay + 1.2 }}
          className={`mt-4 font-display text-lg italic sm:text-xl ${
            dark ? 'text-cream/70' : 'text-cocoa-light'
          }`}
        >
          {sub}
        </motion.p>
      )}
    </div>
  );
}

/* ── scenes ────────────────────────────────────────────────────────────────── */

function HushScene() {
  return (
    <Scene className="bg-gradient-to-b from-[#2E2230] via-[#3A2B36] to-[#22301F]">
      <Sparkles count={30} />
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2, ease: 'easeOut' }}
        className="relative z-10"
      >
        <Butterfly className="mx-auto w-24 opacity-90 sm:w-32" primary="#E27FA9" secondary="#F6D7E0" />
      </motion.div>
      <Caption lines={INTRO.copy.hush} dark />
    </Scene>
  );
}

function BloomScene() {
  const flowers = [
    { className: 'left-[8%] top-[14%] w-20 sm:w-28', petals: '#EC9CBE', delay: 0.3 },
    { className: 'right-[10%] top-[10%] w-16 sm:w-24', petals: '#EFC2D1', delay: 0.9 },
    { className: 'left-[16%] bottom-[16%] w-14 sm:w-24', petals: '#E27FA9', delay: 1.5 },
    { className: 'right-[14%] bottom-[20%] w-20 sm:w-32', petals: '#F6D7E0', delay: 2.1 },
    { className: 'left-1/2 top-[8%] w-12 -translate-x-1/2 sm:w-16', petals: '#B4718A', delay: 2.7 },
  ];
  return (
    <Scene className="watercolor-wash bg-cream">
      <FallingPetals count={12} />
      {flowers.map((f) => (
        <motion.div
          key={f.className}
          className={`absolute ${f.className}`}
          initial={{ scale: 0, rotate: -40, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 45, damping: 12, delay: f.delay }}
        >
          <Flower petals={f.petals} className="w-full animate-float" />
        </motion.div>
      ))}
      <Caption lines={INTRO.copy.bloom} delay={1.2} />
    </Scene>
  );
}

function FlutterScene() {
  const flights = [
    { top: '18%', size: 'w-16 sm:w-24', duration: 8, delay: 0, primary: '#E27FA9' },
    { top: '38%', size: 'w-10 sm:w-16', duration: 10, delay: 1.5, primary: '#EC9CBE' },
    { top: '62%', size: 'w-12 sm:w-20', duration: 9, delay: 3, primary: '#EFC2D1' },
    { top: '78%', size: 'w-8 sm:w-12', duration: 11, delay: 0.8, primary: '#B4718A' },
  ];
  return (
    <Scene className="bg-gradient-to-b from-cream via-blush-light to-blush">
      {flights.map((b) => (
        <motion.div
          key={b.top}
          className={`absolute left-0 ${b.size}`}
          style={{ top: b.top }}
          initial={{ x: '-20vw' }}
          animate={{ x: '115vw', y: [0, -46, 14, -34, 0] }}
          transition={{
            x: { duration: b.duration, delay: b.delay, repeat: Infinity, ease: 'linear' },
            y: { duration: b.duration / 3, delay: b.delay, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          <Butterfly className="w-full" primary={b.primary} />
        </motion.div>
      ))}
      <Caption lines={INTRO.copy.flutter} delay={1} />
    </Scene>
  );
}

function GlowScene() {
  return (
    <Scene className="watercolor-wash bg-cream">
      <Sparkles count={20} colors={['#C9A24B', '#EC9CBE', '#ffffff']} />
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 40, damping: 14, delay: 0.6 }}
        className="relative z-10 select-none font-display leading-none"
      >
        <span className="text-[7.5rem] text-petal-deep drop-shadow-sm sm:text-[11rem]">8</span>
        <span className="-ml-3 text-[7.5rem] text-sage sm:text-[11rem]">0</span>
        <Flower className="absolute -left-8 -top-2 w-14 sm:w-20" petals="#EC9CBE" />
        <Flower className="absolute -bottom-4 -right-8 w-12 sm:w-16" petals="#EFC2D1" />
      </motion.div>
      <Caption lines={INTRO.copy.glow} delay={1.4} />
    </Scene>
  );
}

function SealScene({ canOpen, waitingCaption, onOpen, onOpenGreeting }) {
  // 'open' | 'decline' | null — which confirmation modal is showing, if any.
  const [pendingChoice, setPendingChoice] = useState(null);

  return (
    <Scene className="bg-gradient-to-b from-blush-light via-blush to-blush-deep">
      <FallingPetals count={8} />

      {/* the tribute video — loops silently while the invitation is prepared */}
      <motion.video
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.6, ease: 'easeOut' }}
        className="relative z-10 max-h-[55vh] w-72 max-w-full rounded-2xl shadow-2xl sm:w-96"
        src="/lola.mp4"
        autoPlay
        loop
        muted
        playsInline
      />

      <div className="relative z-10 mt-14 min-h-[7rem]">
        <AnimatePresence mode="wait">
          {canOpen ? (
            <motion.div
              key="open"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <p className="font-script text-3xl text-rose-deep sm:text-4xl">
                {INTRO.copy.seal[0]}
              </p>
              <button
                onClick={() => setPendingChoice('open')}
                className="mt-5 rounded-full bg-rose px-8 py-3 font-body text-sm font-semibold uppercase tracking-[0.2em] text-white shadow-lg transition-all hover:bg-rose-deep hover:shadow-xl active:scale-95"
              >
                {INTRO.copy.openButton}
              </button>
              <button
                onClick={() => setPendingChoice('decline')}
                className="mt-3 rounded-full border border-rose/30 bg-white/65 px-6 py-2.5 font-body text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-rose-deep transition-colors hover:border-rose/50 hover:bg-white"
              >
                {INTRO.copy.cantAttendButton}
              </button>
            </motion.div>
          ) : (
            <motion.p
              key={waitingCaption}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="animate-shimmer font-display text-lg italic text-cocoa-light sm:text-xl"
            >
              {waitingCaption}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <ConfirmModal
        open={pendingChoice === 'open'}
        title="Open your invitation?"
        message="You're about to step inside and confirm you're joining us."
        confirmLabel="Yes, open it"
        cancelLabel="Not yet"
        onConfirm={() => {
          setPendingChoice(null);
          onOpen();
        }}
        onCancel={() => setPendingChoice(null)}
      />
      <ConfirmModal
        open={pendingChoice === 'decline'}
        title="Can't make it in person?"
        message="We'll take you to where you can still send a heartfelt greeting."
        confirmLabel="Yes, I can't attend"
        cancelLabel="Never mind"
        onConfirm={() => {
          setPendingChoice(null);
          onOpenGreeting();
        }}
        onCancel={() => setPendingChoice(null)}
      />
    </Scene>
  );
}
