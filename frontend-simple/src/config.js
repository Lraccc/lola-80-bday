// ─────────────────────────────────────────────────────────────────────────────
// ✏️  EDIT ME — copy for the simplified "can't attend" greeting page.
// Keep celebrantName / familyContact in sync with frontend/src/config/event.js.
// ─────────────────────────────────────────────────────────────────────────────

const celebrantName = 'Alina';

export const CONFIG = {
  celebrantName,
  heading: `Send a Birthday\nGreeting to ${celebrantName}`,
  intro:
    "She'll turn 80, and we're gathering birthday wishes from everyone who can't be there in person. Just fill in the boxes below and press Send — it only takes a minute.",
  // A starting point so the message box is never blank and scary. Guests can
  // use it as-is or change it.
  defaultMessage: `Happy 80th birthday, ${celebrantName}! Sending you all my love. 🎉`,
  familyContact: {
    label: 'Message Grace on Messenger',
    url: 'https://m.me/grace.enero.supmat',
  },
};
