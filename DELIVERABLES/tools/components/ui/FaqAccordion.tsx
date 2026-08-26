import type { ReactNode } from 'react';

interface Item {
  question: string;
  answer: ReactNode;
}

interface Props {
  items: Item[];
}

/**
 * FaqAccordion v4 — <details>/<summary> con tipografia Geist.
 * Question in --ink (weight 300), answer in --ink-2. Border --line.
 */
export default function FaqAccordion({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-2">
      {items.map((item, idx) => (
        <details
          key={idx}
          className="group rounded-md border border-line bg-surface transition open:bg-surface-sunk"
        >
          <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-[15.5px] font-light text-ink">
            <span>{item.question}</span>
            <span
              aria-hidden="true"
              className="inline-flex h-6 w-6 flex-none items-center justify-center rounded-pill border border-line text-ink-2 transition group-open:rotate-45"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
                <path d="M10 4a1 1 0 0 1 1 1v4h4a1 1 0 1 1 0 2h-4v4a1 1 0 1 1-2 0v-4H5a1 1 0 1 1 0-2h4V5a1 1 0 0 1 1-1z" />
              </svg>
            </span>
          </summary>
          <div className="px-5 pb-4 text-[14px] leading-relaxed text-ink-2">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}