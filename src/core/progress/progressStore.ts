import { useSyncExternalStore } from 'react';

/** Something the user aims to finish today. Publishers and readers never know about each other. */
export interface ProgressItem {
  id: string;
  label: string;
  colour: string;
  done: boolean;
  /** Current run of completed repeats. */
  streak?: number;
}

const listeners = new Set<() => void>();
let items: ProgressItem[] = [];

export function publishProgress(next: ProgressItem[]): void {
  items = next;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useProgress = () => useSyncExternalStore(subscribe, () => items);
