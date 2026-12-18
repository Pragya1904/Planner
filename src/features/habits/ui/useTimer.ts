import { useEffect, useState } from 'react';
import { useToday } from '@core/dates/useNow';
import { elapsedLabel, timedMinutes, type Timer } from '../domain/timer';

const read = (key: string): Timer | null => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as Timer | null;
  } catch {
    return null;
  }
};

/** A per-habit stopwatch that survives page changes and reloads. */
export function useTimer(habitId: string, amount: number, onMinutes: (minutes: number) => void) {
  const key = `planner.timer.${habitId}`;
  const today = useToday();
  const [stored, setStored] = useState(() => read(key));
  const [now, setNow] = useState(() => Date.now());
  // A timer left running overnight belongs to yesterday.
  const timer = stored?.day === today ? stored : null;

  useEffect(() => {
    if (!timer) return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [timer]);

  const minutes = timer ? timedMinutes(timer, now) : amount;

  useEffect(() => {
    if (minutes > amount) onMinutes(minutes);
    // onMinutes is recreated on every render; only a new minute matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minutes]);

  const stop = () => {
    localStorage.removeItem(key);
    setStored(null);
  };
  const start = () => {
    const started = { since: Date.now(), base: amount, day: today };
    localStorage.setItem(key, JSON.stringify(started));
    setNow(started.since);
    setStored(started);
  };

  return {
    running: timer !== null,
    label: timer ? elapsedLabel(timer, now) : '',
    start,
    stop,
  };
}
