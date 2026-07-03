// ─────────────────────────────────────────────────────────────────────────────
// ✏️  EDIT ME — every piece of invitation copy lives in this one file.
// Pre-filled from the physical invitation card; tweak freely.
// ─────────────────────────────────────────────────────────────────────────────

export const EVENT = {
  celebrant: {
    name: 'Alina',
    age: 80,
    tagline: 'years loved',
    introLine: 'Please join us celebrating',
  },

  date: {
    display: 'August 15, 2026',
    time: '11:00 AM – 3:00 PM',
  },

  venue: {
    name: 'PBB Farmhouse, Door 7, Dizon Compound',
    address: 'Matina Aplaya Road, Davao City',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Matina+Aplaya+Road%2C+Davao+City',
  },

  rsvp: {
    deadlineDisplay: 'July 15, 2026',
    seatsNote: 'We have reserved two (2) seats for you and your guest.',
    confirmNote: 'Please confirm your attendance on or before',
    maxPartySize: 6, // largest party size selectable in the RSVP form
  },

  attire: {
    guest: 'Semi-formal',
    celebrantLabel: 'Celebrant motif',
    // Mauve + gold — the celebrant's colors from the card
    celebrantColors: ['#8E5265', '#C9A24B'],
    // Dusty pinks — the guest motif swatches from the card
    motifColors: ['#B4718A', '#C98BA3', '#E0AEC1'],
    note: 'Please refrain from wearing champagne brown and gold, as these are reserved for the celebrant.',
  },

  surprise: {
    enabled: true,
    heading: "Shh… it's a surprise!",
    note: 'We encourage all guests to be discreet and help us keep this birthday celebration a secret until the big surprise.',
  },

  guestWall: {
    heading: "Who's celebrating with us",
    showMessages: true, // set false to hide guests' messages from the wall
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Intro sequence — the animated build-up shown before the card is revealed.
// Total runtime ≈ sum of durationsMs (~30s), matched to Render's free-tier
// wake-up time. While the final scene plays, the reveal button appears as
// soon as the backend is awake; if it's still cold, the scene loops
// gracefully (never an error) for up to maxExtraWaitMs before revealing
// anyway.
// ─────────────────────────────────────────────────────────────────────────────

export const INTRO = {
  durationsMs: {
    hush: 5000,
    bloom: 7000,
    flutter: 7000,
    glow: 8000,
    seal: 3000, // minimum dwell on the final scene before the button may show
  },
  maxExtraWaitMs: 30000,
  copy: {
    hush: ['Shh…', 'Something lovely is unfolding.'],
    bloom: ['Eighty years of grace…', 'Every flower here bloomed because of her.'],
    flutter: ['…eighty years of love…', 'Carried gently, like wings.'],
    glow: ['…and a lifetime of beautiful memories.', 'Today, we celebrate them all.'],
    seal: ['Your invitation is ready.', 'With love, from the family.'],
    waiting: [
      'Lighting the candles…',
      'Arranging the flowers…',
      'Setting the table…',
      'Almost there…',
    ],
    openButton: 'Open the invitation',
    skip: 'Skip intro',
  },
};
