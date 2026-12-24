'use client';

import { useCallback, useEffect, useRef } from 'react';

// A toast released with no time left still stays this long, so it never vanishes under the pointer.
const MIN_RESUME_MS = 1000;

interface Timer {
  handle: ReturnType<typeof setTimeout> | null;
  remaining: number;
  startedAt: number;
  holds: number;
}

/** One timer per toast; `remove` must keep its identity. */
export const useToastTimers = (remove: (id: string) => void) => {
  const timers = useRef(new Map<string, Timer>());

  const removeToast = useCallback(
    (id: string) => {
      const timer = timers.current.get(id);
      if (timer?.handle) clearTimeout(timer.handle);
      timers.current.delete(id);
      remove(id);
    },
    [remove]
  );

  const arm = useCallback(
    (id: string, timer: Timer) => {
      timer.startedAt = Date.now();
      timer.handle = setTimeout(() => removeToast(id), timer.remaining);
    },
    [removeToast]
  );

  // Hover and focus each hold the timer; it resumes with the time left once both let go.
  const hold = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (!timer) return;
    timer.holds += 1;
    if (timer.handle) {
      clearTimeout(timer.handle);
      timer.handle = null;
      timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt));
    }
  }, []);

  const release = useCallback(
    (id: string) => {
      const timer = timers.current.get(id);
      if (!timer) return;
      timer.holds = Math.max(0, timer.holds - 1);
      if (timer.holds > 0 || timer.handle) return;
      timer.remaining = Math.max(timer.remaining, MIN_RESUME_MS);
      arm(id, timer);
    },
    [arm]
  );

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => {
        if (t.handle) clearTimeout(t.handle);
      });
      map.clear();
    };
  }, []);

  const start = useCallback(
    (id: string, duration: number) => {
      // A non-finite or non-positive duration keeps the toast until it is dismissed.
      if (!Number.isFinite(duration) || duration <= 0) return;
      const timer: Timer = { handle: null, remaining: duration, startedAt: 0, holds: 0 };
      timers.current.set(id, timer);
      arm(id, timer);
    },
    [arm]
  );

  return { start, hold, release, removeToast };
};
