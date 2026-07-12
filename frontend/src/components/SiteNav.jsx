import { useEffect, useState } from 'react';
import { EVENT } from '../config/event';

// Smooth-scroll to a section, honouring its scroll-margin so the sticky
// header never covers the heading.
const scrollTo = (id) => (e) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/**
 * Wayfinding for the interactive sections, which otherwise sit a long scroll
 * below the invitation card. A slim always-visible header covers all three,
 * and a floating CTA nudges guests toward the one action that matters —
 * confirming their attendance — once they've scrolled past the card.
 */
export default function SiteNav() {
  const links = [
    { id: 'rsvp', label: 'Confirm Inv' },
    EVENT.memoryWall.enabled && { id: 'memories', label: 'Memories' },
    { id: 'guests', label: 'Guests' },
  ].filter(Boolean);

  const [showFab, setShowFab] = useState(false);

  // Show the floating "Confirm attendance" button only after the guest has
  // scrolled past the card, and hide it again once the RSVP form is on screen.
  useEffect(() => {
    let scrolledDown = window.scrollY > 400;
    let rsvpVisible = false;
    const sync = () => setShowFab(scrolledDown && !rsvpVisible);

    const onScroll = () => {
      scrolledDown = window.scrollY > 400;
      sync();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const rsvp = document.getElementById('rsvp');
    const observer = rsvp
      ? new IntersectionObserver(
          ([entry]) => {
            rsvpVisible = entry.isIntersecting;
            sync();
          },
          { rootMargin: '-15% 0px -25% 0px' }
        )
      : null;
    observer?.observe(rsvp);

    sync();
    return () => {
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, []);

  return (
    <>
      {/* Slim sticky header — quick jumps to the interactive sections */}
      <header className="sticky top-0 z-40 border-b border-rose/10 bg-cream/85 backdrop-blur-md">
        <nav className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-4 py-2.5 sm:justify-between">
          <span className="hidden font-script text-2xl leading-none text-rose sm:block">
            {EVENT.celebrant.name} at {EVENT.celebrant.age}
          </span>
          <ul className="flex items-center gap-1 sm:gap-2">
            {links.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={scrollTo(l.id)}
                  className="rounded-full px-3 py-1.5 font-body text-[0.7rem] font-semibold uppercase tracking-[0.15em] text-forest transition-colors hover:bg-forest hover:text-cream sm:text-xs"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {/* Floating primary CTA — appears after scrolling, hides on the form */}
      <a
        href="#rsvp"
        onClick={scrollTo('rsvp')}
        aria-hidden={!showFab}
        className={`fixed bottom-5 right-5 z-40 whitespace-nowrap rounded-full bg-rose px-5 py-3 font-body text-sm font-semibold tracking-wide text-cream shadow-xl ring-1 ring-white/30 transition-all duration-300 hover:scale-105 hover:bg-rose-deep active:scale-95 ${
          showFab ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        ✿ Confirm attendance
      </a>
    </>
  );
}
