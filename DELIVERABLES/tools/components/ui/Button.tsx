import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  /** Mostra arrow icon a destra del label (default per primary). */
  arrow?: boolean;
  /** Mostra icona a sinistra del label. */
  iconLeft?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
}

/**
 * Button — variant primary (verde menta) / secondary (vetro).
 * Incluse freccia + icona laterale, hover states evidenti via .btn-primary.
 */
export default function Button({
  variant = 'primary',
  arrow = false,
  iconLeft,
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...rest
}: Props) {
  const baseClass = variant === 'primary' ? 'btn-primary' : 'btn-secondary';
  const wClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      className={`${baseClass} ${wClass} ${className}`.trim()}
      {...rest}
    >
      {iconLeft ? <span aria-hidden="true">{iconLeft}</span> : null}
      <span>{children}</span>
      {arrow ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
        >
          <path
            fillRule="evenodd"
            d="M10.293 5.293a1 1 0 0 1 1.414 0l4 4a1 1 0 0 1 0 1.414l-4 4a1 1 0 0 1-1.414-1.414L12.586 11H5a1 1 0 1 1 0-2h7.586l-2.293-2.293a1 1 0 0 1 0-1.414z"
            clipRule="evenodd"
          />
        </svg>
      ) : null}
    </button>
  );
}