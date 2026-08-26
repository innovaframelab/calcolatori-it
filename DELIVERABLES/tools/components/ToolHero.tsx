'use client';

/**
 * ToolHero — client component riusabile per le pagine singole tool.
 * - 1 sola card full-width con gradient (--grad-olive per TFR, --grad-clay per IMU)
 * - IconChip + label-mono + h1 + range sliders + .metric live
 * - Submit button btn-primary inline che chiama computeTfr/computeImu
 * - onSubmit: passa i risultati al parent via callback `onResults`
 */

import { useMemo, useState } from 'react';
import type { ToolConfig } from '@/lib/schemas';
import { getComputeFunction, type ComputeInput } from '@/lib/compute';
import Card from './ui/Card';
import IconChip from './ui/IconChip';
import FormField from './ui/FormField';
import { ICONS } from '@/lib/icons';

interface Props {
  tool: ToolConfig;
  /** Gradient: 'olive' o 'clay' (case-insensitive). Default 'olive'. */
  gradient: 'olive' | 'clay';
  /** Path SVG per IconChip. */
  iconPath: string;
  /** Titolo hero (H1-like grande). */
  title: string;
  /** Eyebrow label-mono sopra (es. "Lavoro · 2026"). */
  eyebrow: string;
  /** Callback quando l'utente clicca Calcola. */
  onResults: (results: Record<string, any>) => void;
}

function buildInitialValues(tool: ToolConfig): ComputeInput {
  const out: ComputeInput = {};
  for (const f of tool.inputs) {
    if (f.defaultValue !== undefined) out[f.name] = f.defaultValue;
    else if (f.type === 'number') out[f.name] = 0;
    else if (f.type === 'date') out[f.name] = '';
    else out[f.name] = f.options[0].value;
  }
  return out;
}

export default function ToolHero({ tool, gradient, iconPath, title, eyebrow, onResults }: Props) {
  const [values, setValues] = useState<ComputeInput>(() => buildInitialValues(tool));

  const compute = useMemo(() => {
    try {
      return getComputeFunction(tool.computeId);
    } catch {
      return null;
    }
  }, [tool.computeId]);

  const handleChange = (name: string, value: string | number) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compute) return;
    const out = compute(values);
    onResults(out);
  };

  const gradientClass = gradient === 'olive' ? 'card-gooey--olive' : 'card-gooey--clay';

  return (
    <Card variant="gooey" gradientClass={gradientClass} className="card-lift">
      <div className="flex items-center justify-between gap-3">
        <p className="label-mono" style={{ color: 'inherit', opacity: 0.78 }}>
          {eyebrow}
        </p>
        <IconChip path={iconPath} size="sm" onGooey />
      </div>

      <h1
        className="mt-4 text-[36px] font-light leading-[1.02] tracking-[-0.04em] sm:text-[48px]"
        style={{ color: 'inherit' }}
      >
        {title}
      </h1>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {tool.inputs.map((f) => {
            if (f.type === 'select') {
              return (
                <FormField
                  key={f.name}
                  type="select"
                  name={f.name}
                  label={f.label}
                  helpText={f.helpText}
                  value={values[f.name] as string | number}
                  options={f.options.map((o) => ({ value: o.value, label: o.label }))}
                  onChange={(v) => handleChange(f.name, v)}
                />
              );
            }
            if (f.type === 'date') {
              return (
                <FormField
                  key={f.name}
                  type="date"
                  name={f.name}
                  label={f.label}
                  helpText={f.helpText}
                  value={(values[f.name] as string) || ''}
                  onChange={(v) => handleChange(f.name, v)}
                />
              );
            }
            return (
              <FormField
                key={f.name}
                type="number"
                name={f.name}
                label={f.label}
                helpText={f.helpText}
                suffix={f.suffix as string | undefined}
                min={(f as any).min}
                max={(f as any).max}
                step={(f as any).step}
                value={values[f.name] as number}
                onChange={(v) => handleChange(f.name, v)}
              />
            );
          })}
        </div>

        <button
          type="submit"
          className="btn-primary mt-2 w-full justify-center sm:w-auto"
        >
          <span>Calcola</span>
          <span className="btn-arrow" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
              <path
                fillRule="evenodd"
                d="M5.293 7.293a1 1 0 0 1 1.414 0L10 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 0-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </span>
        </button>
      </form>
    </Card>
  );
}