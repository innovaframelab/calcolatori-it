import Link from 'next/link';

interface Props {
  href: string;
  message: string;
  cta: string;
  /** Testo categoria per il tag (es. 'Immobili'). */
  categoryLabel: string;
}

/**
 * Mini-card "tool correlato" — GlassCard compatta con cross-link dinamico.
 * Appare sotto i risultati per first-party cross-selling.
 */
export default function RelatedToolCallout({ href, message, cta, categoryLabel }: Props) {
  return (
    <Link
      href={href}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl"
      aria-label={`${cta}: ${href}`}
    >
      <div className="flex items-center gap-4 rounded-2xl border border-glass bg-surface p-4 transition-all duration-200 hover:border-accent hover:bg-surface-strong hover:shadow-[0_0_24px_var(--accent-glow)] sm:p-5">
        <span className="hidden text-[10px] font-bold uppercase tracking-widest text-accent sm:inline">
          {categoryLabel}
        </span>
        <p className="flex-1 text-sm leading-snug text-secondary-fg">
          {message}{' '}
          <span className="font-semibold text-accent group-hover:underline">{cta}</span>
        </p>
        <span className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-full border border-glass bg-surface-strong text-accent transition-all duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-[color:var(--accent-foreground)] group-hover:shadow-[0_0_18px_var(--accent-glow)]">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
            <path
              fillRule="evenodd"
              d="M10.293 5.293a1 1 0 0 1 1.414 0l4 4a1 1 0 0 1 0 1.414l-4 4a1 1 0 0 1-1.414-1.414L12.586 11H5a1 1 0 1 1 0-2h7.586l-2.293-2.293a1 1 0 0 1 0-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </span>
      </div>
    </Link>
  );
}