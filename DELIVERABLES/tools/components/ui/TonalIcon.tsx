'use client';

/**
 * TonalIcon — icona in quadrato con gradient verde menta (lucide-style SVG inline).
 * Mood banking: icone piccole dentro tile accent per categorizzare le card.
 */

import type { ReactNode } from 'react';

interface Props {
  /** Path SVG (stroke-based lucide-style) oppure children SVG. */
  children?: ReactNode;
  /** Quando children è assente, usa questo path con stroke. */
  path?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE: Record<NonNullable<Props['size']>, string> = {
  sm: 'h-9 w-9',
  md: 'h-12 w-12',
  lg: 'h-14 w-14'
};

const ICON: Record<NonNullable<Props['size']>, string> = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7'
};

export default function TonalIcon({
  children,
  path,
  size = 'md',
  className = ''
}: Props) {
  return (
    <span
      className={
        'inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-hover text-[color:var(--accent-foreground)] shadow-[0_4px_16px_var(--accent-glow)] ' +
        SIZE[size] +
        ' ' +
        className
      }
      aria-hidden="true"
    >
      {children ?? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={ICON[size]}
        >
          {path ? <path d={path} /> : <circle cx="12" cy="12" r="3" />}
        </svg>
      )}
    </span>
  );
}