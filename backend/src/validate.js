export const MAX_NAME = 80;
export const MAX_MESSAGE = 500;
export const MAX_GUESTS = 1; // invitee-only — extra seats are requested via Messenger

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
    errors.push('This invitation admits one seat only.');
  }

  const message = typeof b.message === 'string' ? b.message.trim() : '';
  if (!message) {
    errors.push('Please write a short message for the celebrant.');
  } else if (message.length > MAX_MESSAGE) {
    errors.push(`Message must be ${MAX_MESSAGE} characters or fewer.`);
  }

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: { name, guest_count: guestCount, message },
  };
}

/** Validate and normalize a greeting submission. */
export function validateGreeting(body) {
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

  const message = typeof b.message === 'string' ? b.message.trim() : '';
  if (!message) {
    errors.push('Please write a short message for Lola Alina.');
  } else if (message.length > MAX_MESSAGE) {
    errors.push(`Message must be ${MAX_MESSAGE} characters or fewer.`);
  }

  if (errors.length) return { ok: false, errors };
  return { ok: true, value: { name, message } };
}

export const MAX_CAPTION = 140;

/** Validate the metadata accompanying a photo upload. */
export function validatePhotoMeta(body) {
  const b = body && typeof body === 'object' ? body : {};
  const errors = [];

  const name =
    typeof b.name === 'string' ? b.name.trim().replace(/\s+/g, ' ') : '';
  if (!name) {
    errors.push('Please tell us your name.');
  } else if (name.length > MAX_NAME) {
    errors.push(`Name must be ${MAX_NAME} characters or fewer.`);
  }

  const caption = typeof b.caption === 'string' ? b.caption.trim() : '';
  if (caption.length > MAX_CAPTION) {
    errors.push(`Caption must be ${MAX_CAPTION} characters or fewer.`);
  }

  if (errors.length) return { ok: false, errors };
  return { ok: true, value: { guest_name: name, caption: caption || null } };
}
