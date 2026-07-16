import { motion } from 'framer-motion';
import { EVENT } from '../config/event';
import { Flourish } from './decor';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.9, ease: 'easeOut' },
};

export default function TributeVideo() {
  return (
    <motion.div
      {...fadeUp}
      className="rounded-3xl bg-cream px-6 py-5 shadow-xl ring-1 ring-rose/10 sm:px-10"
    >
      <h3 className="flex items-center justify-center gap-3 text-center font-script text-4xl text-rose sm:text-5xl">
        <span className="text-3xl leading-none" aria-hidden="true">
          🎥
        </span>
        {EVENT.tributeVideo.heading}
      </h3>
      <Flourish className="mx-auto mt-2 w-40" />
      <p className="mx-auto mt-4 max-w-lg text-center font-body text-xs leading-relaxed text-cocoa-light sm:text-sm">
        {EVENT.tributeVideo.subheading}
      </p>

      <video
        className="mx-auto mt-6 w-full max-w-sm rounded-2xl bg-black shadow-lg ring-1 ring-rose/10"
        controls
        playsInline
        preload="metadata"
      >
        <source src="/lola.mp4" type="video/mp4" />
        Your browser doesn't support embedded video.
      </video>

      <p className="mt-4 text-center font-body text-[0.7rem] uppercase tracking-[0.2em] text-cocoa-light">
        Video by{' '}
        <span className="font-semibold text-rose-deep">
          {EVENT.tributeVideo.videoCredit}
        </span>
      </p>
    </motion.div>
  );
}
