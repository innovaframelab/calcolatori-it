'use client';

/**
 * CalculatorTemplate v5 — v4 design system.
 * Layout lineare: form in una card → risultati in una card separata.
 * Il dato è l'eroe: .metric grande al centro, unità in .metric-unit.
 */

import { useMemo, useRef, useState } from 'react';
import type { ToolConfig } from '@/lib/schemas';
import { getComputeFunction, type ComputeInput } from '@/lib/compute';
import { formatValue } from '@/lib/format';
import Card from './ui/Card';
import FormField from './ui/FormField';
import MetricDisplay from './ui/MetricDisplay';
import CounterUp from './ui/CounterUp';
import Sparkline from './ui/Sparkline';
import BarComparison from './ui/BarComparison';
import IconChip from './ui/IconChip';
import { ICONS } from '@/lib/icons';

interface Props {
  tool: ToolConfig;
  /** Cross-link al tool correlato. */
  relatedToolCallout?: {
    href: string;
    message: string;
    cta: string;
  };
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

export default function CalculatorTemplate({ tool, relatedToolCallout }: Props) {
  const [values, setValues] = useState<ComputeInput>(() => buildInitialValues(tool));
  const [results, setResults] = useState<Record<string, any> | null>(null);
  const [counterTrigger, setCounterTrigger] = useState(0);
  const formRef = useRef<HTMLFormElement | null>(null);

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
    setResults(out);
    setCounterTrigger((t) => t + 1);
  };

  const errorMsg = results && typeof results.errore === 'string' ? results.errore : '';
  const isValid = !errorMsg && results !== null;
  const computeError = !compute ? `Funzione compute "${tool.computeId}" non disponibile.` : null;

  // Main output = primo highlight
  const mainOutput = tool.outputs.find((o) => o.highlight) ?? tool.outputs[0];
  const mainValue = results && mainOutput ? Number(results[mainOutput.name]) || 0 : 0;

  // Calcola la .metric "pulita" (senza € / unità — gestiti da prefix/suffix).
  let mainDisplay = '';
  if (results && mainOutput) {
    if (mainOutput.format === 'currency') {
      mainDisplay = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 }).format(mainValue);
    } else if (mainOutput.format === 'percentage') {
      mainDisplay = (mainValue * 100).toLocaleString('it-IT', { maximumFractionDigits: 1 });
    } else {
      mainDisplay = mainValue.toLocaleString('it-IT', { maximumFractionDigits: 0 });
    }
  }

  // Trend (TFR only)
  const trendDeltaPct = useMemo(() => {
    if (!results || !Array.isArray(results.breakdownAnnuale) || results.breakdownAnnuale.length < 2) return 0;
    const rows = results.breakdownAnnuale;
    const last = rows[rows.length - 1].cumulatoRivalutato;
    const prev = rows[rows.length - 2].cumulatoRivalutato;
    if (prev <= 0) return 0;
    return ((last - prev) / prev) * 100;
  }, [results]);

  return (
    <>
      {/* ── CARD 1: form ─────────────────────────────────────────── */}
      <Card>
        <div className="mb-5 flex items-center justify-between">
          <p className="label-mono">Inserisci i dati</p>
          <IconChip path={ICONS.receipt} size="sm" />
        </div>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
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

      {computeError ? (
        <div className="rounded-md border border-line bg-canvas-2 p-4 text-[13px] text-ink-2">
          <strong>Errore:</strong> {computeError}
        </div>
      ) : null}

      {/* ── CARD 2: risultato .metric ─────────────────────────────── */}
      {isValid && mainOutput ? (
        <Card>
          <div className="flex items-center justify-between">
            <p className="label-mono">{mainOutput.label}</p>
            {trendDeltaPct !== 0 && (
              <p className="font-mono text-[12px] text-ink-2">
                {trendDeltaPct > 0 ? '+' : ''}
                {trendDeltaPct.toFixed(1)}% vs anno prec.
              </p>
            )}
          </div>

          <div className="my-6">
            <MetricDisplay
              value={
                <CounterUp
                  value={mainValue}
                  trigger={counterTrigger}
                  format={mainOutput.format as any}
                />
              }
              prefix={mainOutput.format === 'currency' ? '€' : undefined}
              suffix={tool.id === 'calcolatore-tfr' ? '/ netto' : tool.id === 'calcolo-imu' ? '/ anno' : undefined}
              tone="ink"
            />
          </div>

          {/* Sparkline / BarComparison */}
          {Array.isArray(results?.breakdownAnnuale) && results.breakdownAnnuale.length > 0 ? (
            <div className="mt-4 rounded-md border border-line bg-canvas-2 p-3">
              <Sparkline rows={results.breakdownAnnuale} height={80} ariaLabel="Andamento TFR anno per anno" />
            </div>
          ) : null}
          {Array.isArray(results?.breakdownAliquote) && results.breakdownAliquote.length > 0 ? (
            <div className="mt-4 rounded-md border border-line bg-canvas-2 p-3">
              <BarComparison bars={results.breakdownAliquote} height={120} ariaLabel="Confronto aliquote IMU" />
            </div>
          ) : null}
        </Card>
      ) : null}

      {/* ── CARD 3: breakdown secondario ─────────────────────────── */}
      {isValid && results ? (
        <Card>
          <p className="label-mono mb-4">Dettaglio</p>
          <dl className="grid gap-3 sm:grid-cols-2">
            {tool.outputs
              .filter((o) => o.name !== 'errore' && o.name !== mainOutput.name)
              .map((out) => {
                const numValue = Number(results[out.name]) || 0;
                const useCount = ['currency', 'percentage', 'decimal', 'integer'].includes(out.format);
                return (
                  <div
                    key={out.name}
                    className="flex items-center justify-between gap-3 rounded-md border border-line bg-canvas-2 px-3.5 py-2.5"
                  >
                    <dt className="text-[12.5px] text-ink-2">{out.label}</dt>
                    <dd className="font-mono text-[14px] font-medium text-ink">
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
        </Card>
      ) : null}

      {errorMsg ? (
        <Card>
          <p className="rounded-md border border-line bg-canvas-2 p-4 text-[13px] text-ink-2">
            {errorMsg}
          </p>
        </Card>
      ) : null}

      {/* ── Cross-link al tool correlato ─────────────────────────── */}
      {relatedToolCallout && isValid ? (
        <a
          href={relatedToolCallout.href}
          className="group flex items-center gap-4 rounded-md border border-line bg-surface p-4 transition hover:bg-canvas-2"
        >
          <IconChip path={ICONS.calculator} size="sm" />
          <div className="flex-1">
            <p className="label-mono mb-1">Passa al prossimo</p>
            <p className="text-[14px] text-ink">
              {relatedToolCallout.message}{' '}
              <span className="text-accent-ink underline-offset-2 group-hover:underline">
                {relatedToolCallout.cta}
              </span>
            </p>
          </div>
          <span
            aria-hidden="true"
            className="icon-action"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
              <path
                fillRule="evenodd"
                d="M5.293 7.293a1 1 0 0 1 1.414 0L10 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 0-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </span>
        </a>
      ) : null}
    </>
  );
}