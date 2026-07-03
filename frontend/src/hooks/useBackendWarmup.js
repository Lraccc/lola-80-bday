import { useEffect, useRef, useState } from 'react';
import { pingHealth } from '../lib/api';

/**
 * Pings /health the moment the page loads so Render's free-tier backend
 * starts waking up while the intro animation plays, and keeps retrying
 * quietly until it answers.
 *
 * Status values:
 *  - 'waking' — no successful ping yet
 *  - 'ready'  — backend answered; it's warm
 *  - 'sleepy' — took longer than giveUpAfterMs; stop blocking the UI on it
 *               (retries continue in the background and can still flip to
 *               'ready' later)
 */
export function useBackendWarmup({ intervalMs = 5000, giveUpAfterMs = 240000 } = {}) {
  const [status, setStatus] = useState('waking');
  const startedAt = useRef(Date.now());

  useEffect(() => {
    let cancelled = false;
    let timer;

    const attempt = async () => {
      try {
        await pingHealth();
        if (!cancelled) setStatus('ready');
      } catch {
        if (cancelled) return;
        if (Date.now() - startedAt.current > giveUpAfterMs) {
          setStatus('sleepy');
        }
        timer = setTimeout(attempt, intervalMs);
      }
    };

    attempt();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [intervalMs, giveUpAfterMs]);

  return status;
}
