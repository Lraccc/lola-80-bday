import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from './decor';
import ConfirmModal from './ConfirmModal';

/**
 * The very first thing a guest sees: just the choice between opening the
 * invitation or sending a greeting instead. Music only starts once one of
 * those is actually confirmed (see the ConfirmModal onConfirm handlers).
 */
export default function ChoiceScreen({ onChoose }) {
  const [pendingChoice, setPendingChoice] = useState(null); // 'open' | 'decline' | null

  return (
    <div className="relative flex h-dvh flex-col items-center justify-center overflow-hidden bg-ink-deep px-6 text-center">
      <Sparkles count={20} />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="relative z-10"
      >
        <p className="font-script text-4xl text-sun-deep sm:text-5xl">
          Your invitation is ready.
        </p>
        <button
          onClick={() => setPendingChoice('open')}
          className="mt-5 rounded-full bg-sun px-8 py-3 font-body text-sm font-semibold uppercase tracking-[0.2em] text-ink shadow-lg transition-all hover:bg-sun-deep hover:shadow-xl active:scale-95"
        >
          Open the invitation
        </button>
        <button
          onClick={() => setPendingChoice('decline')}
          className="mt-3 block w-full rounded-full border border-sun/50 bg-transparent px-6 py-2.5 font-body text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-sun transition-colors hover:border-sun hover:bg-sun hover:text-ink"
        >
          Can&rsquo;t attend? Send a greeting
        </button>
      </motion.div>

      <ConfirmModal
        open={pendingChoice === 'open'}
        title="Open your invitation?"
        message="You're about to step inside and confirm you're joining us."
        confirmLabel="Yes, open it"
        cancelLabel="Not yet"
        onConfirm={() => {
          setPendingChoice(null);
          onChoose('attending');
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
          onChoose('declined');
        }}
        onCancel={() => setPendingChoice(null)}
      />
    </div>
  );
}
