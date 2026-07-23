import { createContext, useCallback, useContext, useRef } from 'react';

const BgMusicContext = createContext(null);

/* Lets any descendant duck the background music while it plays its own
   audio/video (e.g. a guest's greeting clip), and hand it back afterwards.
   Tracks how many clips are currently playing so the music only resumes
   once every one of them has stopped. */
export function BgMusicProvider({ audioRef, children }) {
  const activeCount = useRef(0);
  const wasPlaying = useRef(false);

  const duck = useCallback(() => {
    if (activeCount.current === 0) {
      const audio = audioRef.current;
      wasPlaying.current = !!audio && !audio.paused;
      audio?.pause();
    }
    activeCount.current += 1;
  }, [audioRef]);

  const release = useCallback(() => {
    activeCount.current = Math.max(0, activeCount.current - 1);
    if (activeCount.current === 0 && wasPlaying.current) {
      wasPlaying.current = false;
      audioRef.current?.play().catch(() => {});
    }
  }, [audioRef]);

  return (
    <BgMusicContext.Provider value={{ duck, release }}>
      {children}
    </BgMusicContext.Provider>
  );
}

export function useBgMusic() {
  return useContext(BgMusicContext);
}
