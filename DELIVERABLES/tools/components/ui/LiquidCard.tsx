'use client';

/**
 * LiquidCard — wrapper "liquid glass" custom (no libreria esterna).
 *
 * Mood banking mobile-first (TD Bank / TransUnion inspired):
 * - backdrop-filter: blur(20px) saturate(180%) per effetto vetro liquido
 * - bordo dashed verde menta accent + radial glow interno
 * - hover lift (-2px) + shadow glow (32px verde menta)
 * - tap active scale 0.98 (microinterazione)
 *
 * Props:
 *  - emphasis: 'primary' | 'highlight' | 'muted' (varia bordo + sfondo)
 *  - interactive: true → aggiunge hover/tap states
 *  - compact: padding ridotto (per card dense in grid)
 *  - as: 'div' | 'button' | 'a' (cambia tag semantico)
 */

import { forwardRef, type ReactNode, type HTMLAttributes } from 'react';

type Emphasis = 'primary' | 'highlight' | 'muted';
type As = 'div' | 'button' | 'a';

interface Props extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  emphasis?: Emphasis;
  interactive?: boolean;
  as?: As;
  compact?: boolean;
  fullWidth?: boolean;
}

const emphasisClass: Record<Emphasis, string> = {
  primary:
    'border-[color:var(--bg-surface-border)] bg-[color:var(--bg-surface)] shadow-[0_8px_32px_rgba(0,0,0,0.4)]',
  highlight:
    'border-[color:var(--accent)] bg-[color:var(--bg-surface-strong)] shadow-[0_0_32px_var(--accent-glow)]',
  muted:
    'border-[color:var(--bg-surface-border)] bg-[color:var(--bg-surface)] shadow-[0_4px_16px_rgba(0,0,0,0.2)]'
};

const LiquidCard = forwardRef<HTMLElement, Props>(function LiquidCard(
  {
    children,
    emphasis = 'primary',
    interactive = false,
    compact = false,
    as: Tag = 'div',
    fullWidth = true,
    className = '',
    ...rest
  },
  ref
) {
  const baseClass =
    'relative rounded-2xl border border-dashed backdrop-blur-[20px] backdrop-saturate-[180%] transition-all duration-200';
  const padClass = compact ? 'p-4' : 'p-5 sm:p-6';
  const hoverClass = interactive
    ? 'hover:-translate-y-0.5 hover:border-[color:var(--accent)] hover:shadow-[0_0_32px_var(--accent-glow)] active:scale-[0.98] cursor-pointer'
    : '';
  const widthClass = fullWidth ? 'w-full' : '';
  const combined = `${baseClass} ${padClass} ${emphasisClass[emphasis]} ${hoverClass} ${widthClass} ${className}`.trim();

  // Type-safe polymorphic render.
  if (Tag === 'button') {
    return (
      <button ref={ref as any} className={combined} {...(rest as any)}>
        {children}
      </button>
    );
  }
  if (Tag === 'a') {
    return (
      <a ref={ref as any} className={combined} {...(rest as any)}>
        {children}
      </a>
    );
  }
  return (
    <div ref={ref as any} className={combined} {...rest}>
      {children}
    </div>
  );
});

export default LiquidCard;