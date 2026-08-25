import type { ReactNode, HTMLAttributes } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  /** Disabilita effetto hover (per card statiche / info). */
  noHover?: boolean;
  /** Bordo accent verde menta invece del vetro. */
  accentBorder?: boolean;
  /** Padding responsive ridotto (per card dense in grid). */
  compact?: boolean;
  children: ReactNode;
}

/**
 * GlassCard — wrapper vetro scuro riusabile.
 * - bg-surface (rgba glass)
 * - border dashed (in dark è evidente, in light è soft)
 * - backdrop-blur(12px)
 * - shadow-card
 * - hover effect opzionale (translate + shadow)
 */
export default function GlassCard({
  noHover = false,
  accentBorder = false,
  compact = false,
  className = '',
  children,
  ...rest
}: Props) {
  const hoverClass = noHover ? '' : 'glass-card-hover';
  const borderClass = accentBorder ? 'dashed-border-accent' : '';
  const padClass = compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8';

  return (
    <div
      className={`glass-card ${hoverClass} ${borderClass} ${padClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}