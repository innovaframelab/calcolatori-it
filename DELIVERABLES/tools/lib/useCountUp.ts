'use client';

/**
 * useCountUp — animazione counter 0 → value con easing easeOutCubic.
 * requestAnimationFrame loop, no deps.
 *
 * Si attiva quando `trigger` cambia (e.g. ogni submit ricalcola). Se `value`
 * è 0 o NaN, resta a 0. Respects prefers-reduced-motion: in quel caso salta
 * l'animazione e mostra direttamente il valore finale.
 */
import { useEffect, useState } from 'react';

export function useCountUp(target: number, trigger: number, duration = 800): number {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    // Reduced motion: salta animazione.
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setDisplay(target);
        return;
      }
    }

    if (!Number.isFinite(target) || target <= 0) {
      setDisplay(0);
      return;
    }

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutCubic: 1 - (1 - t)^3
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      setDisplay(current);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, trigger, duration]);

  return display;
}