// ─────────────────────────────────────────────────────────────────────────────
// ✏️  EDIT ME — every piece of invitation copy lives in this one file.
// Pre-filled from the physical invitation card; tweak freely.
// ─────────────────────────────────────────────────────────────────────────────

export const EVENT = {
  celebrant: {
    name: 'Maribel',
    age: 50,
    tagline: 'years loved',
    introLine: 'Please join us celebrating',
  },

  date: {
    display: 'September 4, 2026',
    time: 'Starts at 10:00 AM',
  },

  venue: {
    name: 'Serenis South Subdivision',
    address: 'Sitio Libo, Mohon, Talisay City',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent('Serenis South Subd., Sitio Libo, Mohon, Talisay City'),
  },

  rsvp: {
    // TODO(confirm): was 'July 30, 2026' for the old event — needs a real deadline
    // once the date above is set.
    deadlineDisplay: 'to be confirmed',
    seatsNote:
      'We have saved a seat just for you — kindly confirm your attendance in the RSVP below.',
    confirmNote: 'Please confirm your attendance on or before',
    // Invitee-only policy: anyone who wants to bring someone must ask the
    // organizer first via Messenger.
    plusOneNote:
      'This invitation admits one seat, reserved just for you. Would you like to bring someone along? Please reach out first:',
    // TODO(confirm): was Grace Tampus's Messenger link for the old event — needs
    // Maribel's actual RSVP contact.
    messengerUrl: '',
    messengerLabel: 'Message the organizer on Messenger',
  },

  greetings: {
    heading: "Can't attend?\nSend a greeting",
    buttonLabel: 'Send a video greeting',
    intro:
      'Even if you are unable to attend the celebration, you can still help us greet and surprise our dearest Maribel on her 50th birthday with your heartfelt messages and well wishes.',
  },

  attire: {
    guest: 'Semi Formal',
    celebrantLabel: 'Celebrant motif',
    // Sun — the celebrant's color from the revised card
    celebrantColors: ['#8c7500'],
    // Guest motif swatches sampled from the revised card
    motifColors: ['#4E2930', '#7D4C52', '#838075', '#CDB2B7'],
    note: 'Please refrain from wearing gold, as it is reserved for the celebrant.',
  },

  gifts: {
    enabled: false, // hidden — gifts are not required
    heading: 'A note on gifts',
    note: 'Your presence is the greatest gift as we celebrate Maribel\'s 50th Birthday. If you wish to give a gift, thoughtful presents or a monetary gift would be sincerely appreciated. Thank you for celebrating this special milestone with us.',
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
    enabled: false,
    heading: 'Memories with Maribel',
    subheading:
      'Share a photo of you together with Maribel — we’ll shine them on the big screen during the celebration.',
    maxUploadMB: 8,
  },
};
