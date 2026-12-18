import { useEffect, useRef } from 'react';

/**
 * Where a wide view scrolls sideways on a narrow screen, brings the marked element (today, or the
 * current time) to the middle when it first appears or changes.
 */
export function useScrollTo(key: string) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    const mark = box?.querySelector<HTMLElement>('[data-scroll-to]');
    if (box && mark) box.scrollLeft = mark.offsetLeft - box.clientWidth / 2;
  }, [key]);

  return ref;
}
