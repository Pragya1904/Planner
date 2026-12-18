import { useEffect, useRef, useState } from 'react';
import { pause, resume, secondsLeft, type Session } from './breathing';

/**
 * Times a breathing session from its start time, so a slow or background tab cannot make it drift.
 * Stopping, or leaving the page, discards it.
 */
export function useSession(onComplete: (minutes: number) => void) {
  const [session, setSession] = useState<Session | null>(null);
  const [now, setNow] = useState(0);
  const complete = useRef(onComplete);
  useEffect(() => {
    complete.current = onComplete;
  });

  useEffect(() => {
    if (!session || session.pausedAt) return;
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (secondsLeft(session, time) === 0) {
        clearInterval(timer);
        setSession(null);
        complete.current(session.minutes);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [session]);

  return {
    session,
    now,
    start: (minutes: number) => {
      const startedAt = Date.now();
      setNow(startedAt);
      setSession({ minutes, startedAt });
    },
    togglePause: () => {
      const time = Date.now();
      setNow(time);
      setSession(
        (current) => current && (current.pausedAt ? resume(current, time) : pause(current, time)),
      );
    },
    stop: () => setSession(null),
  };
}
