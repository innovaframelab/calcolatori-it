'use client';

/**
 * ToolCrossLink — piccola call-out "Vai all'altro tool" (post-calcola).
 */

import Link from 'next/link';
import IconChip from './ui/IconChip';
import { ICONS } from '@/lib/icons';

interface Props {
  href: string;
  message: string;
  cta: string;
}

export default function ToolCrossLink({ href, message, cta }: Props) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-md border border-line bg-surface p-4 transition hover:bg-canvas-2"
    >
      <IconChip path={ICONS.calculator} size="sm" />
      <div className="flex-1">
        <p className="label-mono mb-1">Passa al prossimo</p>
        <p className="text-[14px] text-ink">
          {message}{' '}
          <span className="text-accent-ink underline-offset-2 group-hover:underline">{cta}</span>
        </p>
      </div>
      <span aria-hidden="true" className="icon-action">
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 0 1 1.414 0L10 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 0-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </span>
    </Link>
  );
}