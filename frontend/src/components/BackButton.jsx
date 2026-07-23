/* Floating "back to the choice screen" pill, used on screens reached after
   the guest picks "Open the invitation" or "Can't attend" — in case they
   misclicked. */
export default function BackButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Back to invitation choice"
      className="fixed left-3 top-3 z-40 flex items-center gap-1.5 rounded-full border border-rose/15 bg-cream/85 px-4 py-2 font-body text-xs font-semibold uppercase tracking-[0.15em] text-forest shadow-lg backdrop-blur-md transition-colors hover:bg-forest hover:text-cream sm:left-4 sm:top-4"
    >
      <span aria-hidden="true">←</span> Back
    </button>
  );
}
