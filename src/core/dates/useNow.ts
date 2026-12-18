import { useEffect, useState } from 'react';
import { toDayKey } from './day';

/** The current time, refreshed often enough to notice midnight and changes in time of day. */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, intervalMs);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [intervalMs]);

  return now;
}

export const useToday = () => toDayKey(useNow());
