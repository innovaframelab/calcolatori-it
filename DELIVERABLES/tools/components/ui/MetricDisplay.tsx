import type { ReactNode } from 'react';

interface MetricProps {
  /** Valore (numero, stringa, o ReactNode per counter-up animato). */
  value: ReactNode;
  /** Prefisso opzionale (es. "€" o "+"). */
  prefix?: string;
  /** Suffisso/unità opzionale (es. "/anno", "%", "€"). */
  suffix?: string;
  /** Se true usa .metric-sm (dimensione ridotta, 52px). */
  small?: boolean;
  /** Colore: default 'ink' (testo) o 'accent' (highlight). */
  tone?: 'ink' | 'accent';
  className?: string;
}

/**
 * MetricDisplay — il "dato è l'eroe" del design system v4.
 * Font weight 200-300, letter-spacing -0.055em, dimensione clamp(48px, 6vw, 74px).
 * L'unità (.metric-unit) è in scala ridotta (42%) e in --ink-3.
 */
export default function MetricDisplay({
  value,
  prefix,
  suffix,
  small = false,
  tone = 'ink',
  className = ''
}: MetricProps) {
  const sizeClass = small ? 'metric-sm' : 'metric';
  const colorClass = tone === 'accent' ? 'text-accent-ink' : 'text-ink';
  return (
    <div className={`${sizeClass} ${colorClass} ${className}`.trim()}>
      {prefix ? <span className="metric-unit mr-0.5">{prefix}</span> : null}
      <span>{value}</span>
      {suffix ? <span className="metric-unit ml-1">{suffix}</span> : null}
    </div>
  );
}