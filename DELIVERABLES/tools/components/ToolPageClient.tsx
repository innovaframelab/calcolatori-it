'use client';

/**
 * ToolPageClient — orchestratore client-side per le pagine singole tool.
 * Stato: 'idle' → 'results'. Al submit, mostra sezione risultati sotto la hero card.
 */

import { useState } from 'react';
import type { ToolConfig } from '@/lib/schemas';
import ToolHero from './ToolHero';
import ToolResults from './ToolResults';
import ToolCrossLink from './ToolCrossLink';

interface Props {
  tool: ToolConfig;
  /** Cross-link al tool correlato. */
  relatedCallout: { href: string; message: string; cta: string } | null;
  /** Gradient (per la card hero). */
  gradient: 'olive' | 'clay';
  iconPath: string;
  heroTitle: string;
  heroEyebrow: string;
}

export default function ToolPageClient({
  tool,
  relatedCallout,
  gradient,
  iconPath,
  heroTitle,
  heroEyebrow
}: Props) {
  const [results, setResults] = useState<Record<string, any> | null>(null);
  const [counterTrigger, setCounterTrigger] = useState(0);

  const handleResults = (r: Record<string, any>) => {
    setResults(r);
    setCounterTrigger((t) => t + 1);
    // Smooth scroll verso i risultati
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        const el = document.getElementById('tool-results');
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* ── HERO CARD con gradient + form ── */}
      <ToolHero
        tool={tool}
        gradient={gradient}
        iconPath={iconPath}
        title={heroTitle}
        eyebrow={heroEyebrow}
        onResults={handleResults}
      />

      {/* ── RISULTATI (post-submit) ── */}
      {results ? (
        <div id="tool-results" className="rise">
          <ToolResults tool={tool} results={results} counterTrigger={counterTrigger} />

          {relatedCallout ? (
            <ToolCrossLink
              href={relatedCallout.href}
              message={relatedCallout.message}
              cta={relatedCallout.cta}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}