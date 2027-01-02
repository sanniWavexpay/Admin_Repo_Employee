import { useEffect, useRef, useState } from 'react';

/**
 * Triggers a brief smooth shimmer (~180ms) whenever search, date, tab, or dropdown filters change.
 * Skips the very first mount so initial API loading states handle themselves cleanly.
 */
export function useFilterShimmer(deps: ReadonlyArray<unknown>, durationMs = 280): boolean {
  const [isShimming, setIsShimming] = useState(false);
  const mountedRef = useRef(false);
  const key = deps
    .map((d) => (d === undefined ? '__u__' : Number.isNaN(d) ? '__nan__' : String(d)))
    .join('|');

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    setIsShimming(true);
    const timer = window.setTimeout(() => setIsShimming(false), durationMs);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, durationMs]);

  return isShimming;
}
