import type { ReactNode } from 'react';

interface Props {
  /** Hero category tag (es. "Lavoro", "Immobili"). */
  categoryLabel: string;
  /** H1 principale. */
  title: string;
  /** Descrizione sotto H1. */
  description: string;
  /** Icona quadrato verde menta per il category tag (path SVG). */
  categoryIconPath?: string;
  children: ReactNode;
}

/**
 * CalculatorLayout — wrapper riusabile per le pagine tool.
 * Struttura coerente: hero compatto → form GlassCard → results → methodology → FAQ → related.
 * I 6 prossimi tool possono importare questo componente senza ridisegnare il layout.
 */
export default function CalculatorLayout({
  categoryLabel,
  title,
  description,
  categoryIconPath,
  children
}: Props) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-14">
      {/* Hero compatto: category tag + H1 + descrizione */}
      <header className="mb-10 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-glass bg-surface px-3 py-1 text-xs font-medium uppercase tracking-wider text-secondary-fg">
          {categoryIconPath ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-3.5 w-3.5 text-accent"
            >
              <path d={categoryIconPath} />
            </svg>
          ) : null}
          <span>{categoryLabel}</span>
        </div>

        <h1 className="text-balance text-3xl font-bold text-primary-fg sm:text-4xl lg:text-5xl">
          {title}
        </h1>

        <p className="max-w-2xl text-pretty text-base leading-relaxed text-secondary-fg sm:text-lg">
          {description}
        </p>
      </header>

      {children}
    </div>
  );
}