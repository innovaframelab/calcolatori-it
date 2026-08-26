'use client';

/**
 * ToolResults — sezione risultati DOPO il submit.
 * Mostra .metric grande, sparkline/bar chart, breakdown secondario.
 * Tutto dentro .card (bg --surface, no gradient — per separazione visiva).
 */

import { useMemo } from 'react';
import type { ToolConfig } from '@/lib/schemas';
import { formatValue } from '@/lib/format';
import Card from './ui/Card';
import MetricDisplay from './ui/MetricDisplay';
import CounterUp from './ui/CounterUp';
import Sparkline from './ui/Sparkline';
import BarComparison from './ui/BarComparison';

interface Props {
  tool: ToolConfig;
  results: Record<string, any>;
  /** Trigger incrementato ad ogni submit (per re-run counter-up). */
  counterTrigger: number;
}

export default function ToolResults({ tool, results, counterTrigger }: Props) {
  const errorMsg = typeof results.errore === 'string' ? results.errore : '';
  const isValid = !errorMsg && results !== null;

  const mainOutput = tool.outputs.find((o) => o.highlight) ?? tool.outputs[0];
  const mainValue = isValid && mainOutput ? Number(results[mainOutput.name]) || 0 : 0;

  // Trend (TFR only — quando breakdownAnnuale ha almeno 2 righe)
  const trendDeltaPct = useMemo(() => {
    if (!isValid || !Array.isArray(results.breakdownAnnuale) || results.breakdownAnnuale.length < 2) return 0;
    const rows = results.breakdownAnnuale;
    const last = rows[rows.length - 1].cumulatoRivalutato;
    const prev = rows[rows.length - 2].cumulatoRivalutato;
    if (prev <= 0) return 0;
    return ((last - prev) / prev) * 100;
  }, [isValid, results]);

  if (!isValid) {
    return null;
  }

  return (
    <div className="space-y-5">
      {/* ── CARD principale: .metric grande ── */}
      <Card>
        <div className="flex items-center justify-between gap-3">
          <p className="label-mono">{mainOutput?.label}</p>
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
                format={mainOutput?.format as any}
              />
            }
            prefix={mainOutput?.format === 'currency' ? '€' : undefined}
            suffix={tool.id === 'calcolatore-tfr' ? '/ netto' : tool.id === 'calcolo-imu' ? '/ anno' : undefined}
            tone="ink"
          />
        </div>

        {/* Sparkline (TFR) o BarComparison (IMU) */}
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

      {/* ── CARD breakdown secondario ── */}
      <Card>
        <p className="label-mono mb-4">Dettaglio</p>
        <dl className="grid gap-3 sm:grid-cols-2">
          {tool.outputs
            .filter((o) => o.name !== 'errore' && o.name !== mainOutput?.name)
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
    </div>
  );
}