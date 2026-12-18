import { useRegistry } from '../features/RegistryContext';
import type { DayKey } from '../dates/day';
import type { Agenda } from './agenda';

/** Everything the features have on the given days. */
export function useAgenda(days: DayKey[]): Agenda {
  // The registry is fixed for the life of the app, so these hooks run in the same order every time.
  const results = useRegistry().agenda.map((source) => source(days));

  return {
    status: results.some((result) => result.status === 'failed')
      ? 'failed'
      : results.some((result) => result.status === 'loading')
        ? 'loading'
        : 'ready',
    retry: () => results.forEach((result) => result.retry()),
    items: results.flatMap((result) => result.items),
  };
}
