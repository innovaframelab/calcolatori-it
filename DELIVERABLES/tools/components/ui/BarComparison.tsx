'use client';

/**
 * BarComparison v4 — accent lime.
 * Layout a 3 regioni: value-label SOPRA + aliquota DENTRO (se c'è spazio) + category SOTTO.
 */

import { useMemo } from 'react';

interface Bar {
  aliquotaPerMille: number;
  imu: number;
  label: string;
}

interface Props {
  bars: Bar[];
  height?: number;
  ariaLabel?: string;
}

export default function BarComparison({ bars, height = 110, ariaLabel = 'Confronto aliquote IMU' }: Props) {
  const geom = useMemo(() => {
    if (!bars || bars.length === 0) return null;
    const W = 320;
    const H = 100;
    const padX = 16;
    const padY = 4;
    const labelArea = 18;
    const usableH = H - padY * 2 - labelArea;
    const maxY = Math.max(...bars.map((b) => b.imu), 1);
    const slot = (W - padX * 2) / bars.length;
    const barWidth = slot * 0.55;
    return { W, H, padX, padY, maxY, slot, barWidth, labelArea, usableH };
  }, [bars]);

  if (!geom) return null;

  return (
    <div className="relative w-full" aria-label={ariaLabel}>
      <svg
        viewBox={`0 0 ${geom.W} ${geom.H}`}
        preserveAspectRatio="none"
        className="block h-[var(--bar-h)] w-full overflow-visible"
        style={{ ['--bar-h' as any]: `${height}px` }}
        role="img"
      >
        <defs>
          <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        {bars.map((b, i) => {
          const cx = geom.padX + i * geom.slot + (geom.slot - geom.barWidth) / 2;
          const ratio = b.imu / geom.maxY;
          const barH = Math.max(2, geom.usableH * Math.min(1, ratio) * 0.85);
          const yBar = geom.H - geom.padY - geom.labelArea - barH;
          const valueLabelY = Math.max(8, yBar - 4);
          const insideLabelY = yBar + barH * 0.6;
          const showInside = barH >= 18;

          return (
            <g key={i}>
              <text
                x={cx + geom.barWidth / 2}
                y={valueLabelY}
                textAnchor="middle"
                fontSize="8"
                fontFamily="ui-monospace, monospace"
                fontWeight="600"
                fill="var(--ink)"
              >
                {b.imu > 0 ? `€ ${b.imu.toFixed(0)}` : 'Esente'}
              </text>
              <rect
                x={cx}
                y={yBar}
                width={geom.barWidth}
                height={barH}
                fill="url(#barFill)"
                stroke="var(--accent)"
                strokeWidth="0.8"
                rx="2"
              />
              {showInside ? (
                <text
                  x={cx + geom.barWidth / 2}
                  y={insideLabelY}
                  textAnchor="middle"
                  fontSize="7"
                  fontWeight="700"
                  fill="var(--accent-ink)"
                >
                  {b.aliquotaPerMille}‰
                </text>
              ) : null}
              <text
                x={cx + geom.barWidth / 2}
                y={geom.H - 2}
                textAnchor="middle"
                fontSize="6.5"
                fill="var(--ink-2)"
              >
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}