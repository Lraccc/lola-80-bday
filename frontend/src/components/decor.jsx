import { useId, useMemo } from 'react';
import { motion } from 'framer-motion';

/* Shared decorative pieces — ethereal watercolor-style SVG peonies, magnolias,
   eucalyptus, buds, and soft butterflies, matching the printed card. Painted
   edges come from a turbulence + displacement filter so shapes read as
   hand-watercolored rather than vector-flat. */

const cleanId = (raw) => raw.replace(/[^a-zA-Z0-9]/g, '');

/* ── tiny color helpers (lighten toward white / deepen toward raspberry) ── */
const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const mix = (a, b, t) => {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `#${ca
    .map((v, i) =>
      Math.round(v + (cb[i] - v) * t)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
};
const tint = (hex, t) => mix(hex, '#FFFFFF', t);
const shade = (hex, t) => mix(hex, '#7A2F52', t);

/* Rough, softly-bleeding watercolor edge. */
function PaintFilter({ id, scale = 7, freq = 0.04, blur = 0.4 }) {
  return (
    <filter id={id} x="-25%" y="-25%" width="150%" height="150%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency={freq}
        numOctaves="3"
        seed="7"
        result="noise"
      />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale} />
      <feGaussianBlur stdDeviation={blur} />
    </filter>
  );
}

/* ── flower building blocks (render inside a parent <svg>) ─────────────── */

/** Layered peony/rose bloom. `r` ≈ radius in user units. */
function BloomG({ x = 0, y = 0, r = 50, rot = 0, light, mid, deep, heart = '#C9A24B' }) {
  const id = cleanId(useId());
  // Broad, overlapping petals so the bloom reads as a lush rose, not a star.
  const petal = 'M0 0 C -19 -8, -25 -32, 0 -46 C 25 -32, 19 -8, 0 0 Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 50})`}>
      <defs>
        <linearGradient id={`bo${id}`} x1="0" y1="-44" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={deep} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={light} />
        </linearGradient>
        <linearGradient id={`bi${id}`} x1="0" y1="-44" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={shade(deep, 0.3)} />
          <stop offset="100%" stopColor={mid} />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <g key={`o${i}`} transform={`rotate(${i * 40 + 8}) scale(1.12)`}>
          <path
            d={petal}
            fill={`url(#bo${id})`}
            stroke={deep}
            strokeWidth="0.8"
            strokeOpacity="0.25"
            opacity={0.9 + (i % 2) * 0.08}
          />
        </g>
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={`m${i}`} transform={`rotate(${i * 51.4 + 26}) scale(0.74)`}>
          <path
            d={petal}
            fill={`url(#bo${id})`}
            stroke={deep}
            strokeWidth="1"
            strokeOpacity="0.28"
            opacity="0.96"
          />
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={`n${i}`} transform={`rotate(${i * 72 + 12}) scale(0.44)`}>
          <path d={petal} fill={`url(#bi${id})`} opacity="0.95" />
        </g>
      ))}
      <circle r="7.5" fill={shade(deep, 0.35)} opacity="0.9" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle
          key={`s${i}`}
          cx={Math.cos((i / 6) * Math.PI * 2) * 5}
          cy={Math.sin((i / 6) * Math.PI * 2) * 5}
          r="1.5"
          fill={heart}
          opacity="0.9"
        />
      ))}
    </g>
  );
}

/** Open cream/white magnolia-like flower with a gold heart. */
function MagnoliaG({ x = 0, y = 0, r = 42, rot = 0 }) {
  const id = cleanId(useId());
  const petal = 'M0 0 C -20 -9, -25 -32, 0 -47 C 25 -32, 20 -9, 0 0 Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 46})`}>
      <defs>
        <linearGradient id={`mg${id}`} x1="0" y1="-47" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2C6AC" />
          <stop offset="40%" stopColor="#F7EBD6" />
          <stop offset="100%" stopColor="#FFFEF8" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={`p${i}`} transform={`rotate(${i * (360 / 7)})`}>
          <path
            d={petal}
            fill={`url(#mg${id})`}
            stroke="#D3B896"
            strokeWidth="0.9"
            strokeOpacity="0.4"
            opacity={0.92 + (i % 2) * 0.08}
          />
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={`q${i}`} transform={`rotate(${i * 72 + 26}) scale(0.6)`}>
          <path
            d={petal}
            fill={`url(#mg${id})`}
            stroke="#D3B896"
            strokeWidth="1.1"
            strokeOpacity="0.45"
            opacity="0.96"
          />
        </g>
      ))}
      <circle r="6.5" fill="#DCC386" opacity="0.95" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <circle
          key={`s${i}`}
          cx={Math.cos((i / 8) * Math.PI * 2) * 4.4}
          cy={Math.sin((i / 8) * Math.PI * 2) * 4.4}
          r="1.3"
          fill="#B98F3E"
        />
      ))}
    </g>
  );
}

/** Closed rosebud on a short stem, pointing up before rotation. */
function BudG({ x = 0, y = 0, rot = 0, scale = 1, color = '#DD87AC' }) {
  const id = cleanId(useId());
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <defs>
        <linearGradient id={`bu${id}`} x1="0" y1="-30" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={shade(color, 0.2)} />
          <stop offset="100%" stopColor={tint(color, 0.55)} />
        </linearGradient>
      </defs>
      <path d="M0 2 C 1 10, 0 18, -1 26" stroke="#9DB4A0" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M0 0 C -9 -4, -12 -18, 0 -30 C 12 -18, 9 -4, 0 0 Z" fill={`url(#bu${id})`} />
      <path d="M0 -26 C -3 -18, -3 -8, 0 -1" stroke={shade(color, 0.3)} strokeWidth="1" fill="none" opacity="0.5" />
      <path d="M-2 0 C -8 -4, -9 -10, -7 -14 C -3 -10, -2 -5, -2 0 Z" fill="#A9BFA0" opacity="0.9" />
      <path d="M2 0 C 8 -4, 9 -10, 7 -14 C 3 -10, 2 -5, 2 0 Z" fill="#94AD8C" opacity="0.9" />
    </g>
  );
}

/** Eucalyptus branch — stem grows toward -Y before rotation. */
function BranchG({ x = 0, y = 0, rot = 0, len = 130, color = '#A9BFA0', scale = 1 }) {
  const steps = Math.max(5, Math.round(len / 15));
  const leaves = Array.from({ length: steps }, (_, i) => ({
    t: (i + 1) / (steps + 0.5),
    side: i % 2 === 0 ? -1 : 1,
  }));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path
        d={`M0 0 C 3 ${-len * 0.35}, -3 ${-len * 0.65}, 0 ${-len}`}
        stroke={color}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        opacity="0.85"
      />
      {leaves.map(({ t, side }, i) => {
        const ly = -len * t;
        const lx = side * 10;
        const grow = 0.65 + 0.35 * (1 - t); // leaves shrink toward the tip
        return (
          <ellipse
            key={i}
            cx={lx}
            cy={ly}
            rx={10.5 * grow}
            ry={7.6 * grow}
            fill={i % 3 === 0 ? tint(color, 0.25) : color}
            opacity={0.6 + (i % 3) * 0.14}
            transform={`rotate(${side * 32} ${lx} ${ly})`}
          />
        );
      })}
      <circle cx="0" cy={-len} r="4" fill={tint(color, 0.3)} opacity="0.8" />
    </g>
  );
}

/** Tiny white baby's-breath dots. */
function DotsG({ x = 0, y = 0, spread = 16 }) {
  const pts = [
    [0, 0],
    [spread * 0.7, -spread * 0.4],
    [-spread * 0.5, -spread * 0.7],
    [spread * 0.3, spread * 0.6],
    [-spread * 0.8, spread * 0.3],
    [spread * 1.05, spread * 0.15],
  ];
  return (
    <g transform={`translate(${x} ${y})`}>
      {pts.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r={2.4 - (i % 3) * 0.5} fill="#FFFFFF" opacity="0.85" />
      ))}
    </g>
  );
}

/* ── standalone pieces ──────────────────────────────────────────────────── */

/** Single watercolor peony (kept API-compatible with the old flat flower). */
export function Flower({ className = '', petals = '#EC9CBE', center = '#C9A24B' }) {
  const id = cleanId(useId());
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <PaintFilter id={`fl${id}`} scale={5} freq={0.06} />
      <g filter={`url(#fl${id})`}>
        <BloomG
          x={50}
          y={50}
          r={42}
          light={tint(petals, 0.75)}
          mid={petals}
          deep={shade(petals, 0.22)}
          heart={center}
        />
      </g>
    </svg>
  );
}

/** Eucalyptus sprig (round silvery leaves, painted edges). */
export function Sprig({ className = '', color = '#AEC6A1' }) {
  const id = cleanId(useId());
  return (
    <svg viewBox="0 0 60 120" className={className} aria-hidden="true">
      <PaintFilter id={`sp${id}`} scale={4} freq={0.06} />
      <g filter={`url(#sp${id})`}>
        <BranchG x={30} y={116} len={106} color={color} />
      </g>
    </svg>
  );
}

/** Lush watercolor corner bouquet, designed for the top-left corner.
    Mirror with Tailwind (-scale-x-100 / -scale-y-100) for other corners. */
export function CornerBouquet({ className = '' }) {
  const id = cleanId(useId());
  return (
    <svg viewBox="0 0 300 300" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`cw${id}`} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#F3CBDC" stopOpacity="0.5" />
          <stop offset="60%" stopColor="#F6DCE7" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#F6DCE7" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* soft watercolor bleed behind the cluster */}
      <ellipse cx="105" cy="105" rx="150" ry="140" fill={`url(#cw${id})`} />
      <PaintFilter id={`cb${id}`} scale={8} freq={0.032} />
      <g filter={`url(#cb${id})`}>
        {/* foliage first, reaching out from the corner */}
        <BranchG x={135} y={80} rot={78} len={150} color="#B7C9AC" />
        <BranchG x={90} y={135} rot={172} len={155} color="#9DB4A0" />
        <BranchG x={150} y={145} rot={116} len={145} color="#C2CFB8" />
        <BranchG x={60} y={62} rot={-32} len={85} color="#AEC6A1" scale={0.9} />
        <BranchG x={180} y={195} rot={140} len={100} color="#B7C9AC" scale={0.8} />

        {/* blooms — dense mass hugging the corner */}
        <MagnoliaG x={168} y={56} r={44} rot={14} />
        <MagnoliaG x={50} y={180} r={48} rot={-22} />
        <BloomG x={92} y={92} r={62} rot={-6} light="#F5CFDF" mid="#E390B4" deep="#C9648F" />
        <BloomG x={162} y={152} r={44} rot={20} light="#FBE4EE" mid="#EFB3CC" deep="#DD8FB2" />
        <BloomG x={36} y={48} r={34} rot={40} light="#EFB9CF" mid="#D97BA4" deep="#B85480" />
        <BloomG x={112} y={192} r={32} rot={-30} light="#F5CFDF" mid="#E390B4" deep="#C9648F" />

        {/* buds + filler */}
        <BudG x={232} y={114} rot={102} />
        <BudG x={126} y={238} rot={186} scale={0.9} color="#E79DBE" />
        <BudG x={220} y={186} rot={135} scale={0.8} />
        <DotsG x={208} y={84} />
        <DotsG x={86} y={226} spread={13} />
      </g>
    </svg>
  );
}

/** Soft watercolor butterfly with veined wings. */
export function Butterfly({ className = '', primary = '#EC9CBE', secondary = '#F6D7E0', flap = true }) {
  const id = cleanId(useId());
  const deep = shade(primary, 0.3);
  const wingTransition = flap
    ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
    : {};
  const forewing = 'M56 50 C 50 24, 30 4, 12 7 C -2 11, 1 33, 13 44 C 26 55, 44 55, 56 50 Z';
  const hindwing = 'M56 54 C 42 55, 25 61, 21 75 C 19 88, 33 92, 43 84 C 51 77, 55 66, 56 54 Z';
  const wings = (
    <>
      <path d={forewing} fill={`url(#bw${id})`} />
      <path d={forewing} fill="none" stroke={deep} strokeWidth="1.6" opacity="0.35" />
      <path d={hindwing} fill={`url(#bw${id})`} opacity="0.92" />
      <path d={hindwing} fill="none" stroke={deep} strokeWidth="1.4" opacity="0.3" />
      {/* veins */}
      <g stroke={deep} strokeWidth="1.3" fill="none" opacity="0.35" strokeLinecap="round">
        <path d="M54 48 C 42 36, 28 20, 15 10" />
        <path d="M54 49 C 40 42, 22 34, 7 25" />
        <path d="M54 50 C 42 48, 28 46, 15 43" />
        <path d="M55 55 C 44 60, 32 68, 25 78" />
        <path d="M55 56 C 48 64, 43 74, 41 84" />
      </g>
    </>
  );
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`bw${id}`} cx="56" cy="50" r="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDF2F7" />
          <stop offset="35%" stopColor={secondary} />
          <stop offset="75%" stopColor={primary} />
          <stop offset="100%" stopColor={deep} />
        </radialGradient>
        {!flap && <PaintFilter id={`bf${id}`} scale={4} freq={0.05} blur={0.3} />}
      </defs>
      {/* left wings — flap by squashing toward the body */}
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: '100% 50%' }}
        animate={flap ? { scaleX: [1, 0.4, 1] } : undefined}
        transition={wingTransition}
        filter={!flap ? `url(#bf${id})` : undefined}
      >
        {wings}
      </motion.g>
      {/* right wings */}
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: '0% 50%' }}
        animate={flap ? { scaleX: [1, 0.4, 1] } : undefined}
        transition={wingTransition}
        filter={!flap ? `url(#bf${id})` : undefined}
      >
        <g transform="translate(120 0) scale(-1 1)">{wings}</g>
      </motion.g>
      {/* body */}
      <ellipse cx="60" cy="49" rx="2.5" ry="13" fill="#8E5265" />
      <circle cx="60" cy="34.5" r="3" fill="#8E5265" />
      <path
        d="M58 32 C 54 26, 50 23, 46 22 M62 32 C 66 26, 70 23, 74 22"
        stroke="#8E5265"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A small flock of watercolor butterflies that gently drift in when their
    section scrolls into view, then float forever. Drop into any `relative`
    container as a pointer-events-none overlay (positions are % of the box). */
export function FloatingButterflies({ className = '' }) {
  const flock = useMemo(
    () => [
      { left: '5%',  top: '15%', w: 'w-10 sm:w-14', primary: '#EC9CBE', secondary: '#F6D7E0', dur: 7.5, delay: 0.1, drift: 20,  rise: -16 },
      { left: '47%', top: '26%', w: 'w-12 sm:w-16', primary: '#E390B4', secondary: '#F3CBDC', dur: 9,   delay: 0.5, drift: -24, rise: -12 },
      { left: '92%', top: '55%', w: 'w-9 sm:w-12',  primary: '#EFB3CC', secondary: '#FBE4EE', dur: 8.2, delay: 1.1, drift: 16,  rise: -20 },
      { left: '11%', top: '68%', w: 'hidden w-8 sm:block sm:w-11', primary: '#DD8FB2', secondary: '#F6D7E0', dur: 8.8, delay: 0.8, drift: -14, rise: -18 },
    ],
    []
  );
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {flock.map((b, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: b.left, top: b.top }}
          initial={{ opacity: 0, scale: 0.5, y: 12 }}
          whileInView={{ opacity: 0.95, scale: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 1.1, delay: b.delay, ease: 'easeOut' }}
        >
          <motion.div
            animate={{
              y: [0, b.rise, b.rise * 0.4, 0],
              x: [0, b.drift, b.drift * 0.3, 0],
              rotate: [0, 5, -4, 0],
            }}
            transition={{ duration: b.dur, delay: b.delay, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Butterfly primary={b.primary} secondary={b.secondary} className={b.w} />
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}

/** Blush watercolor gown — the guest-attire illustration from the card. */
export function Gown({ className = '' }) {
  const id = cleanId(useId());
  return (
    <svg viewBox="0 0 90 130" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`gw${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFC2D1" />
          <stop offset="55%" stopColor="#F2D3DE" />
          <stop offset="100%" stopColor="#F9E8EE" />
        </linearGradient>
        <PaintFilter id={`gf${id}`} scale={3.5} freq={0.06} blur={0.25} />
      </defs>
      <g filter={`url(#gf${id})`}>
        <path d="M33 10 L37 26 M57 10 L53 26" stroke="#D9A4B8" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M31 22 C 38 29, 52 29, 59 22 L 61 52 C 51 58, 39 58, 29 52 Z" fill={`url(#gw${id})`} />
        <path d="M29 52 C 18 82, 12 103, 10 118 C 34 125, 56 125, 80 118 C 78 103, 72 82, 61 52 C 51 58, 39 58, 29 52 Z" fill={`url(#gw${id})`} />
        <path d="M29 52 C 40 57, 50 57, 61 52" stroke="#D9A4B8" strokeWidth="1.6" fill="none" opacity="0.7" />
        <path d="M40 58 C 36 82, 33 100, 31 116 M50 58 C 52 82, 55 100, 57 116" stroke="#E4B7C8" strokeWidth="1.2" fill="none" opacity="0.6" />
      </g>
    </svg>
  );
}

/** Mauve suit — the celebrant-motif illustration from the card. */
export function Suit({ className = '' }) {
  const id = cleanId(useId());
  return (
    <svg viewBox="0 0 90 130" className={className} aria-hidden="true">
      <PaintFilter id={`sf${id}`} scale={3} freq={0.06} blur={0.25} />
      <g filter={`url(#sf${id})`}>
        {/* shirt + tie behind the jacket opening */}
        <path d="M37 22 L45 44 L53 22 Z" fill="#FFF8F2" />
        <path d="M43 24 L47 24 L46.5 44 L43.5 44 Z" fill="#74404F" />
        {/* jacket */}
        <path d="M26 24 C 34 15, 56 15, 64 24 L 68 76 C 56 82, 34 82, 22 76 Z" fill="#8E5265" />
        <path d="M37 21 L45 46 L36 60 L31 30 Z" fill="#7C4457" />
        <path d="M53 21 L45 46 L54 60 L59 30 Z" fill="#7C4457" />
        <circle cx="45" cy="52" r="1.4" fill="#5E3341" />
        <circle cx="45" cy="60" r="1.4" fill="#5E3341" />
        {/* trousers */}
        <path d="M28 80 L43 82 L41 124 L30 124 Z" fill="#74404F" />
        <path d="M62 80 L47 82 L49 124 L60 124 Z" fill="#74404F" />
      </g>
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
