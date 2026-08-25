/**
 * TrustPill — piccolo badge inline con check, usato accanto al titolo del tool.
 * Solo visual trust signal (non interattivo).
 */

interface Props {
  children: React.ReactNode;
  /** Variant: primary (accent green) o neutral (borderless). */
  variant?: 'primary' | 'neutral';
}

export default function TrustPill({ children, variant = 'primary' }: Props) {
  const styles =
    variant === 'primary'
      ? 'border-accent/30 bg-accent/10 text-accent'
      : 'border-glass bg-surface text-secondary-fg';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${styles}`}
      aria-label={`Garanzia: ${children}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-3.5 w-3.5"
      >
        <path
          fillRule="evenodd"
          d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z"
          clipRule="evenodd"
        />
      </svg>
      <span>{children}</span>
    </span>
  );
}