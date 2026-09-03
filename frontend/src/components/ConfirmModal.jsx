import { AnimatePresence, motion } from 'framer-motion';

/* Small reusable "are you sure?" dialog used before committing to an
   irreversible-feeling choice (opening the invitation vs. declining it). */
export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Go back',
  onConfirm,
  onCancel,
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/40 px-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onCancel}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="w-full max-w-sm rounded-3xl bg-cream px-6 py-8 text-center shadow-2xl ring-1 ring-rose/15"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-script text-3xl text-rose-deep">{title}</p>
            {message && (
              <p className="mt-3 font-body text-sm leading-relaxed text-cocoa-light">
                {message}
              </p>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                onClick={onConfirm}
                className="rounded-full bg-rose px-6 py-3 font-body text-sm font-semibold uppercase tracking-[0.18em] text-white shadow-lg transition-all hover:bg-rose-deep active:scale-95"
              >
                {confirmLabel}
              </button>
              <button
                onClick={onCancel}
                className="rounded-full border border-rose/30 bg-white/70 px-6 py-3 font-body text-sm font-semibold uppercase tracking-[0.18em] text-rose-deep transition-colors hover:border-rose/50 hover:bg-white"
              >
                {cancelLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
