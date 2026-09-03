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
      'https://maps.app.goo.gl/u6MrrPMcfbnEc5Mw7',
  },

  rsvp: {
    deadlineDisplay: 'July 30, 2026',
    seatsNote:
      'We have saved a seat just for you — kindly confirm your attendance in the RSVP below.',
    confirmNote: 'Please confirm your attendance on or before',
    // Invitee-only policy: anyone who wants to bring someone must ask Grace
    // first via Messenger.
    plusOneNote:
      'This invitation admits one seat, reserved just for you. Would you like to bring someone along? Please reach out first:',
    messengerUrl: 'https://m.me/grace.enero.supmat',
    messengerLabel: 'Message Grace Tampus on Messenger',
  },

  greetings: {
    heading: "Can't attend?\nSend a greeting",
    buttonLabel: 'Send a video greeting',
    intro:
      'Even if you are unable to attend the celebration, you can still help us greet and surprise our dearest Lola Alina on her 80th birthday with your heartfelt messages and well wishes.',
  },

  attire: {
    guest: 'Semi Formal',
    celebrantLabel: 'Celebrant motif',
    // Gold — the celebrant's color from the revised card
    celebrantColors: ['#CAA300'],
    // Guest motif swatches sampled from the revised card
    motifColors: ['#4E2930', '#7D4C52', '#838075', '#CDB2B7'],
    note: 'Please refrain from wearing gold, as it is reserved for the celebrant.',
  },

  gifts: {
    enabled: false, // hidden — gifts are not required
    heading: 'A note on gifts',
    note: 'Your presence is the greatest gift as we celebrate Alina\'s 80th Birthday. If you wish to give a gift, thoughtful presents or a monetary gift would be sincerely appreciated. Thank you for celebrating this special milestone with us.',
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

  greetingWall: {
    heading: 'Sending their love from afar',
    subheading:
      "They couldn't make it in person, but their hearts — and greetings — are with us.",
  },

  memoryWall: {
    enabled: true,
    heading: 'Memories with Alyn',
    subheading:
      'Share a photo of you together with Alina — we’ll shine them on the big screen during the celebration.',
    maxUploadMB: 8,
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
    hush: 4000,
    bloom: 5000,
    flutter: 5000,
    glow: 5000,
    seal: 3000, // minimum dwell on the final scene before the button may show
  },
  maxExtraWaitMs: 30000,
  copy: {
    hush: ['Shh…', 'Something lovely is unfolding.'],
    bloom: ['Eighty years of grace…', 'Every flower here bloomed because of her.'],
    flutter: ['…eighty years of love…', 'Carried gently, like wings.'],
    glow: ['…and a lifetime of beautiful memories.', 'Today, we celebrate them all.'],
    seal: ['Your invitation is ready.', 'With love, from the family.'],
    cantAttendButton: "Can't attend? Send a greeting",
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
