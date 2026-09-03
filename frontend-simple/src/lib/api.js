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

// Large video greetings can take several minutes on a slow mobile upload,
// so this gets a much longer timeout than a typical request.
export const submitGreeting = (formData) =>
  request('/greetings', {
    method: 'POST',
    body: formData,
    timeoutMs: 10 * 60 * 1000,
  });

export const getGuests = () => request('/guests', { timeoutMs: 15000 });

export const getGreetings = () => request('/greetings', { timeoutMs: 15000 });
