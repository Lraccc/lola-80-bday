import { useId, useMemo } from 'react';
import { motion } from 'framer-motion';

/* Shared decorative pieces — soft watercolor-style SVG flowers, eucalyptus
   sprigs, butterflies, and ambient particles, matching the printed card. */

export function Flower({ className = '', petals = '#EC9CBE', center = '#C9A24B' }) {
  const raw = useId();
  const id = raw.replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`petal-${id}`} cx="50%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="55%" stopColor={petals} stopOpacity="0.8" />
          <stop offset="100%" stopColor={petals} />
        </radialGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse
          key={`o${i}`}
          cx="50"
          cy="27"
          rx="16"
          ry="24"
          fill={`url(#petal-${id})`}
          opacity="0.9"
          transform={`rotate(${i * 72} 50 50)`}
        />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse
          key={`i${i}`}
          cx="50"
          cy="36"
          rx="10"
          ry="15"
          fill={`url(#petal-${id})`}
          opacity="0.95"
          transform={`rotate(${i * 72 + 36} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="8.5" fill={center} opacity="0.95" />
      <circle cx="47" cy="47" r="3.5" fill="#ffffff" opacity="0.5" />
    </svg>
  );
}

export function Sprig({ className = '', color = '#AEC6A1' }) {
  const leaves = [16, 32, 48, 64, 80, 94];
  return (
    <svg viewBox="0 0 60 120" className={className} aria-hidden="true">
      <path
        d="M30 116 C 29 80, 31 44, 30 6"
        stroke={color}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      {leaves.map((y, i) => (
        <g key={y} opacity={0.55 + (i % 3) * 0.15}>
          <ellipse cx="19" cy={y} rx="9" ry="5" fill={color} transform={`rotate(-32 19 ${y})`} />
          <ellipse cx="41" cy={y + 7} rx="9" ry="5" fill={color} transform={`rotate(32 41 ${y + 7})`} />
        </g>
      ))}
    </svg>
  );
}

export function Butterfly({ className = '', primary = '#EC9CBE', secondary = '#F6D7E0', flap = true }) {
  const wingTransition = flap
    ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
    : {};
  return (
    <svg viewBox="0 0 100 80" className={className} aria-hidden="true">
      {/* left wings — flap by squashing toward the body */}
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: '100% 50%' }}
        animate={flap ? { scaleX: [1, 0.4, 1] } : undefined}
        transition={wingTransition}
      >
        <path d="M48 40 C 30 6, 4 6, 9 30 C 12 43, 31 46, 48 40 Z" fill={primary} opacity="0.9" />
        <path d="M48 43 C 32 48, 14 54, 20 68 C 25 77, 42 62, 48 45 Z" fill={secondary} opacity="0.9" />
      </motion.g>
      {/* right wings */}
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: '0% 50%' }}
        animate={flap ? { scaleX: [1, 0.4, 1] } : undefined}
        transition={wingTransition}
      >
        <path d="M52 40 C 70 6, 96 6, 91 30 C 88 43, 69 46, 52 40 Z" fill={primary} opacity="0.9" />
        <path d="M52 43 C 68 48, 86 54, 80 68 C 75 77, 58 62, 52 45 Z" fill={secondary} opacity="0.9" />
      </motion.g>
      <ellipse cx="50" cy="43" rx="2.6" ry="13" fill="#8E5265" />
      <path
        d="M48 31 C 44 24, 40 21, 36 19 M52 31 C 56 24, 60 21, 64 19"
        stroke="#8E5265"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

const rand = (min, max) => min + Math.random() * (max - min);

/** Twinkling dots — gold by default, for the hush/glow scenes. */
export function Sparkles({ count = 26, colors = ['#C9A24B', '#F6D7E0', '#ffffff'] }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: rand(2, 98),
        top: rand(2, 96),
        size: rand(3, 7),
        delay: rand(0, 4),
        duration: rand(2.4, 5),
        color: colors[i % colors.length],
      })),
    [count] // eslint-disable-line react-hooks/exhaustive-deps
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((s) => (
        <motion.span
          key={s.id}
          className="absolute rounded-full"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            backgroundColor: s.color,
            boxShadow: `0 0 ${s.size * 2}px ${s.color}`,
          }}
          animate={{ opacity: [0, 1, 0], scale: [0.3, 1, 0.3] }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

/** Petals drifting down the screen — used in the bloom scene and thank-you. */
export function FallingPetals({ count = 14, colors = ['#EC9CBE', '#F6D7E0', '#EFC2D1', '#D5E2CC'] }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: rand(0, 100),
        size: rand(10, 20),
        delay: rand(0, 8),
        duration: rand(8, 15),
        sway: rand(-60, 60),
        color: colors[i % colors.length],
      })),
    [count] // eslint-disable-line react-hooks/exhaustive-deps
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((p) => (
        <motion.span
          key={p.id}
          className="absolute"
          style={{
            left: `${p.left}%`,
            top: '-5%',
            width: p.size,
            height: p.size * 0.8,
            backgroundColor: p.color,
            borderRadius: '65% 35% 60% 40% / 55% 60% 40% 45%',
            opacity: 0.8,
          }}
          animate={{
            y: ['0vh', '110vh'],
            x: [0, p.sway, 0, -p.sway * 0.6, 0],
            rotate: [0, 140, 320, 480],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

/** Small flourish divider (like the one under "RSVP" on the card). */
export function Flourish({ className = '', color = '#C9A24B' }) {
  return (
    <svg viewBox="0 0 200 24" className={className} aria-hidden="true">
      <path
        d="M10 12 C 40 2, 70 22, 100 12 C 130 2, 160 22, 190 12"
        stroke={color}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="100" cy="12" r="3" fill={color} />
      <circle cx="10" cy="12" r="2" fill={color} />
      <circle cx="190" cy="12" r="2" fill={color} />
    </svg>
  );
}
