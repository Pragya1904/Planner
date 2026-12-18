import { useState } from 'react';
import type { Repeat } from '@core/schedule/repeat';

export type RepeatType = Repeat['type'] | 'none';

/** The form state behind a repeat rule; 'none' is for things that happen once. */
export function useRepeatDraft(initial: Repeat | { type: 'none' }) {
  const [type, setType] = useState<RepeatType>(initial.type);
  const [days, setDays] = useState(initial.type === 'weekdays' ? initial.days : [0, 1, 2, 3, 4]);
  const [every, setEvery] = useState(initial.type === 'interval' ? initial.every : 2);
  const [unit, setUnit] = useState(initial.type === 'interval' ? initial.unit : 'day');
  const [times, setTimes] = useState(initial.type === 'weekly' ? initial.times : 3);

  const rule = (): Repeat | undefined => {
    if (type === 'none') return undefined;
    if (type === 'weekdays') return { type, days: [...days].sort((a, b) => a - b) };
    if (type === 'interval') return { type, every, unit };
    if (type === 'weekly') return { type, times };
    return { type };
  };

  return {
    type,
    setType,
    days,
    toggleDay: (day: number) =>
      setDays(days.includes(day) ? days.filter((other) => other !== day) : [...days, day]),
    every,
    setEvery,
    unit,
    setUnit,
    times,
    setTimes,
    missingDays: type === 'weekdays' && days.length === 0,
    /** Undefined only when the type is 'none'. */
    repeat: rule() as Repeat,
  };
}
