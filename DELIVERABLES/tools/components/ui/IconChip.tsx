interface IconChipProps {
  /** Path SVG (stroke lucide-style). */
  path: string;
  size?: 'sm' | 'md' | 'lg';
  /** Se true, usa il variant `icon-chip--on-gooey` (per card gradient). */
  onGooey?: boolean;
  className?: string;
}

const SIZES: Record<NonNullable<IconChipProps['size']>, string> = {
  sm: 'h-[34px] w-[34px]',
  md: 'h-11 w-11',
  lg: 'h-14 w-14'
};

const ICON_SIZES: Record<NonNullable<IconChipProps['size']>, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-5 w-5',
  lg: 'h-6 w-6'
};

/**
 * IconChip — cerchio con bordo sottile (1px) che contiene un'icona a tratto 1.5px.
 * Regola v4: MAI icone piene, MAI tile con gradient. Solo stroke sottile.
 */
export default function IconChip({ path, size = 'md', onGooey = false, className = '' }: IconChipProps) {
  return (
    <span
      className={`icon-chip ${SIZES[size]} ${onGooey ? 'icon-chip--on-gooey' : ''} ${className}`.trim()}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={ICON_SIZES[size]}
      >
        <path d={path} />
      </svg>
    </span>
  );
}