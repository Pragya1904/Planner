import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useToday } from './useNow';

afterEach(() => vi.useRealTimers());

it('moves to the new day after midnight', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 50));
  const { result } = renderHook(() => useToday());
  expect(result.current).toBe('2026-12-31');

  act(() => void vi.advanceTimersByTime(30_000));

  expect(result.current).toBe('2027-01-01');
});
