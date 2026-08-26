import type { ReactNode, HTMLAttributes } from 'react';

type Variant = 'default' | 'gooey';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** 'default' = .card plain, 'gooey' = .card-gooey (gradient + grain). */
  variant?: Variant;
  /** Classi extra per il gradient (es. 'card-gooey--olive' o 'bg-clay'). */
  gradientClass?: string;
  /** Se true applica l'hover lift effect. */
  lift?: boolean;
}

/**
 * Card — wrapper riusabile per v4 design system.
 * Default usa la classe `.card` plain; con `variant="gooey"` applica `.card-gooey` (+ grain texture).
 * Per il gradient specifico passare `gradientClass` (es. "card-gooey--olive").
 */
export default function Card({
  children,
  variant = 'default',
  gradientClass,
  lift = false,
  className = '',
  ...rest
}: Props) {
  const variantClass = variant === 'gooey' ? 'card-gooey' : 'card';
  const grad = gradientClass ?? '';
  const liftClass = lift ? 'card-lift' : '';
  return (
    <div
      className={`${variantClass} ${grad} ${liftClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}