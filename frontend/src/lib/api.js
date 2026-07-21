const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(
  /\/+$/,
  ''
);

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { timeoutMs = 8000, ...init } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}${path}`, {
      ...init,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const pingHealth = () => request('/health', { timeoutMs: 5000 });

export const getGuests = () => request('/guests');

export const submitRsvp = (payload) =>
  request('/rsvp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    timeoutMs: 15000,
  });

// Large video greetings can take several minutes on a slow mobile upload,
// so this gets a much longer timeout than other requests.
export const submitGreeting = (formData) =>
  request('/greetings', {
    method: 'POST',
    body: formData,
    timeoutMs: 10 * 60 * 1000,
  });

export const getGreetings = () => request('/greetings', { timeoutMs: 15000 });

export const getPhotos = () => request('/photos', { timeoutMs: 15000 });

// formData: { photo: File, name: string, caption?: string }
// (No Content-Type header — the browser sets the multipart boundary.)
export const submitPhoto = (formData) =>
  request('/photos', { method: 'POST', body: formData, timeoutMs: 90000 });
