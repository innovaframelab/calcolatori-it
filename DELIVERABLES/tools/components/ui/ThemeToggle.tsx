'use client';

import { useEffect, useState } from 'react';

type Theme = 'dark' | 'light';
const STORAGE_KEY = 'calcolatori-it:theme';

/**
 * ThemeToggle — toggle dark/light, persist in localStorage.
 * Server-rendered default = dark (configurato in <html data-theme="dark">).
 * L'attributo [data-theme] viene applicato sul <html> per switchare i token CSS.
 *
 * Icone: heroicons-style outline (stroke-based) per garantire rendering visibile
 * a tutte le dimensioni. In dark mostriamo il sole (per passare a light);
 * in light mostriamo la luna (per passare a dark).
 */
export default function ThemeToggle() {
  // Default 'dark' lato SSR per evitare flash; effetto mount legge localStorage.
  const [current, setCurrent] = useState<Theme>('dark');

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (saved === 'light' || saved === 'dark') {
      setCurrent(saved);
      document.documentElement.setAttribute('data-theme', saved);
    }
  }, []);

  const toggle = () => {
    const next: Theme = current === 'dark' ? 'light' : 'dark';
    setCurrent(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // localStorage non disponibile (es. Safari ITP) — toggle funziona comunque
      // per la sessione corrente ma non persiste.
    }
  };

  const label =
    current === 'dark' ? 'Passa al tema chiaro' : 'Passa al tema scuro';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-glass bg-surface-strong text-primary-fg transition hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {/* Sole (current = dark → click → light) */}
      {current === 'dark' ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[18px] w-[18px]"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      ) : (
        /* Luna (current = light → click → dark) */
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[18px] w-[18px]"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}