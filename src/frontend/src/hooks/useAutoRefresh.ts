import { useEffect, useRef, useState } from "react";

export interface AutoRefreshState {
  isRefreshing: boolean;
  lastRefreshed: Date | null;
  tick: number;
}

/**
 * Calls the given callback every `intervalMs` milliseconds.
 * Returns refresh state for UI indicators.
 */
export function useAutoRefresh(
  callback: () => void,
  intervalMs = 4000,
): AutoRefreshState {
  const [state, setState] = useState<AutoRefreshState>({
    isRefreshing: false,
    lastRefreshed: null,
    tick: 0,
  });
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const id = setInterval(() => {
      setState((prev) => ({
        isRefreshing: true,
        lastRefreshed: new Date(),
        tick: prev.tick + 1,
      }));
      callbackRef.current();
      setTimeout(() => {
        setState((prev) => ({ ...prev, isRefreshing: false }));
      }, 500);
    }, intervalMs);

    return () => clearInterval(id);
  }, [intervalMs]);

  return state;
}

/**
 * Returns a tick counter that increments every `intervalMs` ms.
 * Use this as a query key to trigger React Query refetches.
 */
export function useRefreshTick(intervalMs = 4000): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return tick;
}
