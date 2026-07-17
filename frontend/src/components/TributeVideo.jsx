import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';

const EDGE = 12; // keep the pill at least this far inside the viewport
const TAP_SLOP_PX = 8; // press→release movement below this counts as a tap

/**
 * "Play me" pill that drifts slowly around the screen. Guests can also grab
 * and drop it anywhere; it resumes drifting from wherever it lands. Tapping
 * it opens the tribute video in a modal — muted, so the background music
 * keeps playing underneath.
 *
 * Taps are detected from raw pointer coordinates rather than framer's tap
 * gesture: the pill is a moving target, and the built-in gesture cancels
 * when the element slides out from under a stationary pointer. Pressing the
 * pill also freezes the drift so it holds still under the finger.
 */
export default function TributeVideo() {
  const [open, setOpen] = useState(false);

  const pillRef = useRef(null);
  const boundsRef = useRef(null);
  const drift = useAnimationControls();
  const driftId = useRef(0);
  const pressAt = useRef(null);

  // A random spot fully inside the viewport (transforms from a top-left base).
  const nextSpot = () => {
    const w = pillRef.current?.offsetWidth ?? 140;
    const h = pillRef.current?.offsetHeight ?? 48;
    return {
      x: EDGE + Math.random() * Math.max(0, window.innerWidth - w - EDGE * 2),
      y: EDGE + Math.random() * Math.max(0, window.innerHeight - h - EDGE * 2),
    };
  };

  // Glide from spot to spot until frozen. Each call invalidates any previous
  // loop, so it is always safe to call again.
  const startDrifting = async () => {
    const id = ++driftId.current;
    while (id === driftId.current) {
      await drift.start({
        ...nextSpot(),
        transition: { duration: 9 + Math.random() * 5, ease: 'easeInOut' },
      });
    }
  };

  const stopDrifting = () => {
    driftId.current++;
    drift.stop();
  };

  useEffect(() => {
    startDrifting();
    return stopDrifting;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close on Escape and keep the page from scrolling behind the modal.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      {/* invisible full-screen box the pill drifts and drags within */}
      <div
        ref={boundsRef}
        className="pointer-events-none fixed inset-0"
        aria-hidden="true"
      />

      <motion.div
        ref={pillRef}
        drag
        dragConstraints={boundsRef}
        dragElastic={0.08}
        dragMomentum={false}
        animate={drift}
        initial={{ x: EDGE, y: window.innerHeight - 100 }}
        onPointerDown={(e) => {
          // Freeze so the pill holds still under the finger.
          stopDrifting();
          pressAt.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const p = pressAt.current;
          pressAt.current = null;
          if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) < TAP_SLOP_PX) {
            setOpen(true);
          }
          startDrifting();
        }}
        onPointerCancel={() => {
          pressAt.current = null;
          startDrifting();
        }}
        className="fixed left-0 top-0 z-40 cursor-grab active:cursor-grabbing"
      >
        <motion.button
          onClick={(e) => {
            // Pointer taps are handled above; this covers keyboard activation.
            if (e.detail === 0) setOpen(true);
          }}
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="flex items-center gap-2 rounded-full bg-rose px-5 py-3 font-body text-sm font-semibold tracking-wide text-cream shadow-xl ring-1 ring-white/30 transition-colors hover:bg-rose-deep"
        >
          <span aria-hidden="true">▶</span> Play me
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md"
            >
              <button
                onClick={() => setOpen(false)}
                aria-label="Close video"
                className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-cream/20 text-lg text-cream transition-colors hover:bg-cream/40"
              >
                ✕
              </button>
              <video
                src="/lola.mp4"
                className="max-h-[80vh] w-full rounded-2xl bg-black shadow-2xl"
                controls
                autoPlay
                muted
                playsInline
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
