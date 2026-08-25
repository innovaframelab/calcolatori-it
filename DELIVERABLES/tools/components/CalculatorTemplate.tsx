'use client';

/**
 * CalculatorTemplate v4 — banking mood (TD Bank / TransUnion inspired).
 *
 * Layout: STACK di LiquidCard impilate verticalmente:
 *  1. "Il tuo TFR" (highlight) — counter-up grande + trend badge + sparkline inline
 *  2. Form (input spalmati in LiquidCard compatte con label + helper inline)
 *  3. Risultati breakdown (timeline anno per anno)
 *  4. Related tool callout
 *
 * Stato gestito interamente client-side. La logica compute è riusata da `lib/compute.ts`.
 */

import { useMemo, useRef, useState } from 'react';
import type { ToolConfig } from '@/lib/schemas';
import { getComputeFunction, type ComputeInput } from '@/lib/compute';
import { formatValue } from '@/lib/format';
import LiquidCard from './ui/LiquidCard';
import Input from './ui/Input';
import Button from './ui/Button';
import CounterUp from './ui/CounterUp';
import Sparkline from './ui/Sparkline';
import BarComparison from './ui/BarComparison';
import RelatedToolCallout from './ui/RelatedToolCallout';
import TonalIcon from './ui/TonalIcon';
import TrendBadge from './ui/TrendBadge';
import { ICONS } from '@/lib/icons';

interface Props {
  tool: ToolConfig;
  relatedToolCallout?: {
    href: string;
    message: string;
    cta: string;
    categoryLabel: string;
  };
}

function buildInitialValues(tool: ToolConfig): ComputeInput {
  const out: ComputeInput = {};
  for (const f of tool.inputs) {
    if (f.defaultValue !== undefined) {
      out[f.name] = f.defaultValue;
    } else if (f.type === 'number') {
      out[f.name] = 0;
    } else if (f.type === 'date') {
      out[f.name] = '';
    } else {
      out[f.name] = f.options[0].value;
    }
  }
  return out;
}

/** Helper: somma input numerici raggruppati per label "money / years / tax". */
function classifyInputs(tool: ToolConfig): { money: typeof tool.inputs; years: typeof tool.inputs; extra: typeof tool.inputs } {
  const money: typeof tool.inputs = [];
  const years: typeof tool.inputs = [];
  const extra: typeof tool.inputs = [];
  for (const f of tool.inputs) {
    const suffix = (f as any).suffix as string | undefined;
    if (suffix === '€' || /rendita|aliquota|ral|retrib/i.test(f.name)) {
      money.push(f);
    } else if (suffix === 'anni' || /anni/i.test(f.name)) {
      years.push(f);
    } else {
      extra.push(f);
    }
  }
  if (money.length === 0) extra.forEach((f) => money.push(f));
  return { money, years, extra };
}

export default function CalculatorTemplate({ tool, relatedToolCallout }: Props) {
  const [values, setValues] = useState<ComputeInput>(() => buildInitialValues(tool));
  const [results, setResults] = useState<Record<string, any> | null>(null);
  const [visible, setVisible] = useState(false);
  const [counterTrigger, setCounterTrigger] = useState(0);
  const formRef = useRef<HTMLFormElement | null>(null);
  const topResultRef = useRef<HTMLDivElement | null>(null);

  const compute = useMemo(() => {
    try {
      return getComputeFunction(tool.computeId);
    } catch (err) {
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
    setResults(out);
    setVisible(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setVisible(true);
        setCounterTrigger((t) => t + 1);
        // Smooth scroll verso la prima card highlight
        topResultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  const computeError =
    !compute ? `Funzione compute "${tool.computeId}" non disponibile nel registry.` : null;

  const errorMsg = results && typeof results.errore === 'string' ? results.errore : '';
  const isValid = !errorMsg && results !== null;

  // Identifica l'output principale per la prima card highlight.
  const mainOutput = tool.outputs.find((o) => o.highlight) ?? tool.outputs[0];
  const mainValue = results && mainOutput ? Number(results[mainOutput.name]) || 0 : 0;

  // Trend: confronto TFR netto anno N vs anno N-1 (se esiste breakdownAnnuale).
  const trendDeltaPct = useMemo(() => {
    if (!results || !Array.isArray(results.breakdownAnnuale) || results.breakdownAnnuale.length < 2) {
      return 0;
    }
    const rows = results.breakdownAnnuale;
    const last = rows[rows.length - 1].cumulatoRivalutato;
    const prev = rows[rows.length - 2].cumulatoRivalutato;
    if (prev <= 0) return 0;
    return ((last - prev) / prev) * 100;
  }, [results]);

  const inputs = classifyInputs(tool);

  return (
    <div className="space-y-4">
      {/* CARD 1 (top): "Il tuo TFR" — highlight + counter-up + trend + sparkline */}
      <LiquidCard
        ref={topResultRef as any}
        emphasis={isValid ? 'highlight' : 'primary'}
        className="space-y-4"
      >
        {isValid && mainOutput ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <TonalIcon
                  path={tool.id === 'calcolatore-tfr' ? ICONS.wallet : ICONS.home}
                  size="md"
                />
                <div>
                  <p className="text-xs uppercase tracking-widest text-tertiary-fg">Il tuo {tool.id === 'calcolatore-tfr' ? 'TFR netto' : 'IMU dovuta'}</p>
                  <p className="text-[11px] text-tertiary-fg">Aggiornato in tempo reale</p>
                </div>
              </div>
              {trendDeltaPct !== 0 && mainOutput.format === 'currency' && (
                <TrendBadge delta={trendDeltaPct} label="vs anno prec." unit="%" />
              )}
            </div>

            <div className="font-mono text-5xl font-bold tracking-tight text-accent sm:text-6xl">
              <CounterUp
                value={mainValue}
                trigger={counterTrigger}
                format={mainOutput.format as any}
              />
            </div>

            {/* Sparkline (TFR) o BarComparison (IMU) */}
            {Array.isArray(results?.breakdownAnnuale) && results.breakdownAnnuale.length > 0 ? (
              <Sparkline rows={results.breakdownAnnuale} height={70} ariaLabel="Andamento TFR anno per anno" />
            ) : null}
            {Array.isArray(results?.breakdownAliquote) && results.breakdownAliquote.length > 0 ? (
              <BarComparison bars={results.breakdownAliquote} height={110} ariaLabel="Confronto aliquote IMU" />
            ) : null}
          </>
        ) : (
          <div className="space-y-2 text-center">
            <TonalIcon path={ICONS.receipt} size="lg" className="mx-auto" />
            <h2 className="font-serif text-2xl font-bold text-primary-fg">
              Calcola il tuo {tool.id === 'calcolatore-tfr' ? 'TFR' : 'IMU'}
            </h2>
            <p className="text-sm text-secondary-fg">Inserisci i dati qui sotto e premi Calcola.</p>
          </div>
        )}
      </LiquidCard>

      {/* CARD 2 (form): input spalmati in LiquidCard compatte */}
      <LiquidCard emphasis="primary" className="space-y-4">
        {errorMsg ? (
          <p className="rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-3 text-sm text-yellow-200">
            {errorMsg}
          </p>
        ) : null}

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          {inputs.money.length > 0 ? (
            <div className="space-y-3">
              {inputs.money.map((f) => {
                const suffix = (f as any).suffix as string | undefined;
                if (f.type === 'select') {
                  return (
                    <Input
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
                    <Input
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
                  <Input
                    key={f.name}
                    type="number"
                    name={f.name}
                    label={f.label}
                    helpText={f.helpText}
                    suffix={suffix}
                    min={(f as any).min}
                    max={(f as any).max}
                    step={(f as any).step}
                    value={values[f.name] as number}
                    onChange={(v) => handleChange(f.name, v)}
                  />
                );
              })}
            </div>
          ) : null}

          {inputs.years.length > 0 || inputs.extra.length > 0 ? (
            <details className="rounded-lg border border-glass bg-surface p-3 open:bg-surface-strong">
              <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-secondary-fg">
                Impostazioni avanzate
              </summary>
              <div className="mt-3 space-y-3">
                {[...inputs.years, ...inputs.extra].map((f) =>
                  f.type === 'select' ? (
                    <Input
                      key={f.name}
                      type="select"
                      name={f.name}
                      label={f.label}
                      helpText={f.helpText}
                      value={values[f.name] as string | number}
                      options={f.options.map((o) => ({ value: o.value, label: o.label }))}
                      onChange={(v) => handleChange(f.name, v)}
                    />
                  ) : f.type === 'date' ? (
                    <Input
                      key={f.name}
                      type="date"
                      name={f.name}
                      label={f.label}
                      helpText={f.helpText}
                      value={(values[f.name] as string) || ''}
                      onChange={(v) => handleChange(f.name, v)}
                    />
                  ) : (
                    <Input
                      key={f.name}
                      type="number"
                      name={f.name}
                      label={f.label}
                      helpText={f.helpText}
                      suffix={f.suffix}
                      min={f.min}
                      max={f.max}
                      step={f.step}
                      value={values[f.name] as number}
                      onChange={(v) => handleChange(f.name, v)}
                    />
                  )
                )}
              </div>
            </details>
          ) : null}

          <Button type="submit" variant="primary" arrow fullWidth>
            Calcola
          </Button>
        </form>
      </LiquidCard>

      {/* CARD 3 (breakdown): timeline anno-per-anno + breakdown secondari */}
      {isValid && results ? (
        <LiquidCard emphasis="primary" className="space-y-3">
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-primary-fg">
            <TonalIcon path={ICONS.trendingUp} size="sm" />
            Dettaglio anno per anno
          </h2>

          <dl className="grid gap-3 sm:grid-cols-2">
            {tool.outputs
              .filter((o) => o.name !== 'errore' && o.name !== mainOutput.name)
              .map((out) => {
                const numValue = Number(results[out.name]) || 0;
                const useCount = ['currency', 'percentage', 'decimal', 'integer'].includes(out.format);
                return (
                  <div
                    key={out.name}
                    className="flex items-center justify-between gap-3 rounded-lg border border-glass bg-surface px-3 py-2"
                  >
                    <dt className="text-xs text-tertiary-fg">{out.label}</dt>
                    <dd className="font-mono text-sm font-semibold text-primary-fg">
                      {useCount ? (
                        <CounterUp
                          value={numValue}
                          trigger={counterTrigger}
                          format={out.format as any}
                        />
                      ) : (
                        formatValue(results[out.name] as any, out.format)
                      )}
                    </dd>
                  </div>
                );
              })}
          </dl>
        </LiquidCard>
      ) : null}

      {computeError ? (
        <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          <strong>Errore di configurazione:</strong> {computeError}
        </div>
      ) : null}

      {/* CARD 4: Related tool callout */}
      {relatedToolCallout ? (
        <RelatedToolCallout
          href={relatedToolCallout.href}
          message={relatedToolCallout.message}
          cta={relatedToolCallout.cta}
          categoryLabel={relatedToolCallout.categoryLabel}
        />
      ) : null}
    </div>
  );
}