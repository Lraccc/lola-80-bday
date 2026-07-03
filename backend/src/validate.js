export const MAX_NAME = 80;
export const MAX_MESSAGE = 500;
export const MAX_GUESTS = 10;

/**
 * Validate and normalize an RSVP submission.
 * Returns { ok: true, value } or { ok: false, errors }.
 */
export function validateRsvp(body) {
  const b = body && typeof body === 'object' ? body : {};
  const errors = [];

  // Honeypot: the form renders this field invisibly and humans never fill it.
  if (typeof b.nickname === 'string' && b.nickname.trim() !== '') {
    return { ok: false, errors: ['Invalid submission.'] };
  }

  const name =
    typeof b.name === 'string' ? b.name.trim().replace(/\s+/g, ' ') : '';
  if (!name) {
    errors.push('Please tell us your name.');
  } else if (name.length > MAX_NAME) {
    errors.push(`Name must be ${MAX_NAME} characters or fewer.`);
  }

  const guestCount = Number(b.guestCount);
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > MAX_GUESTS) {
    errors.push(`Guest count must be a whole number between 1 and ${MAX_GUESTS}.`);
  }

  const message = typeof b.message === 'string' ? b.message.trim() : '';
  if (message.length > MAX_MESSAGE) {
    errors.push(`Message must be ${MAX_MESSAGE} characters or fewer.`);
  }

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: { name, guest_count: guestCount, message: message || null },
  };
}
