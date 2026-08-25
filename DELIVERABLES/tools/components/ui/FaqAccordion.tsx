import type { ReactNode } from 'react';

interface Item {
  question: string;
  answer: ReactNode;
}

interface Props {
  items: Item[];
}

/**
 * FaqAccordion — accordion animato per FAQ con <details>/<summary> nativi.
 * Animazione fadeInUp via .faq-answer (definita in globals.css @layer components).
 * Accessibilità: <details>/<summary> supportano tastiera nativamente.
 */
export default function FaqAccordion({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      {items.map((item, idx) => (
        <details
          key={idx}
          className="group rounded-xl border border-glass bg-surface transition hover:border-glass-strong"
        >
          <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-base font-semibold text-primary-fg">
            <span>{item.question}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4 flex-none text-tertiary-fg transition-transform group-open:rotate-180"
            >
              <path
                fillRule="evenodd"
                d="M5.293 7.293a1 1 0 0 1 1.414 0L10 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 0-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </summary>
          <div className="faq-answer px-5 pb-4 text-sm leading-relaxed text-secondary-fg">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}