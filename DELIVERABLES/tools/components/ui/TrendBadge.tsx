'use client';

/**
 * TrendBadge — pill piccolo che mostra trend (+/- X rispetto anno scorso).
 * Banking mood: sempre visibile accanto al counter-up principale.
 */

interface Props {
  /** Valore delta (può essere negativo). */
  delta: number;
  /** Label per il tooltip / screen reader. */
  label?: string;
  /** Suffisso dell'unità (default '%'). */
  unit?: string;
}

export default function TrendBadge({ delta, label = 'rispetto anno scorso', unit = '%' }: Props) {
  const isPositive = delta > 0;
  const isFlat = delta === 0;
  const color = isFlat
    ? 'border-glass bg-surface text-secondary-fg'
    : isPositive
    ? 'border-accent/40 bg-accent/10 text-accent'
    : 'border-red-500/40 bg-red-500/10 text-red-300';
  const arrow = isFlat ? '→' : isPositive ? '↑' : '↓';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${color}`}
      aria-label={`${label}: ${delta > 0 ? 'più' : delta < 0 ? 'meno' : 'uguale'} ${Math.abs(delta).toFixed(1)}${unit}`}
    >
      <span aria-hidden="true">{arrow}</span>
      <span>
        {isPositive ? '+' : ''}
        {delta.toFixed(1)}
        {unit}
      </span>
      <span className="text-tertiary-fg">{label}</span>
    </span>
  );
}