'use client';

/**
 * Sparkline v4 — accent lime (#c7e928).
 * SVG puro, viewBox 320×100, responsive via preserveAspectRatio="none".
 */

import { useMemo, useRef, useState } from 'react';

interface Row {
  anno: number;
  cumulatoRivalutato: number;
  aliquotaISTAT?: number;
}

interface Props {
  rows: Row[];
  height?: number;
  ariaLabel?: string;
}

export default function Sparkline({ rows, height = 90, ariaLabel = 'Andamento anno per anno' }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  const geom = useMemo(() => {
    if (!rows || rows.length === 0) return null;
    const W = 320;
    const H = 100;
    const padX = 8;
    const padY = 12;
    const maxY = Math.max(...rows.map((r) => r.cumulatoRivalutato));
    const minY = 0;
    const stepX = (W - padX * 2) / Math.max(1, rows.length - 1);
    const points = rows.map((r, i) => {
      const x = padX + i * stepX;
      const y = H - padY - ((r.cumulatoRivalutato - minY) / (maxY - minY || 1)) * (H - padY * 2);
      return { x, y, ...r };
    });
    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
    const areaD =
      `M ${padX} ${H - padY} ` +
      points.map((p) => `L ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ') +
      ` L ${(padX + (rows.length - 1) * stepX).toFixed(2)} ${H - padY} Z`;
    return { W, H, padX, padY, points, pathD, areaD, maxY };
  }, [rows]);

  if (!geom) return null;

  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const xPx = ((e.clientX - rect.left) / rect.width) * geom.W;
    let nearestIdx = 0;
    let minDist = Infinity;
    geom.points.forEach((p, i) => {
      const d = Math.abs(p.x - xPx);
      if (d < minDist) {
        minDist = d;
        nearestIdx = i;
      }
    });
    setHover(nearestIdx);
  };

  const hoverPoint = hover !== null ? geom.points[hover] : null;

  return (
    <div className="relative w-full" aria-label={ariaLabel}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${geom.W} ${geom.H}`}
        preserveAspectRatio="none"
        className="block h-[var(--spark-h)] w-full overflow-visible"
        style={{ ['--spark-h' as any]: `${height}px` }}
        onMouseMove={handleMove}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label={`${ariaLabel}: ${rows.length} anni, totale € ${geom.maxY.toFixed(0)}`}
      >
        <defs>
          <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path d={geom.areaD} fill="url(#sparkFill)" />
        <path
          d={geom.pathD}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {geom.points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={hover === i ? 3.2 : 1.6}
            fill="var(--accent)"
            stroke="var(--canvas)"
            strokeWidth={hover === i ? 1.5 : 0.8}
          />
        ))}

        {hoverPoint ? (
          <line
            x1={hoverPoint.x}
            y1={geom.padY}
            x2={hoverPoint.x}
            y2={geom.H - geom.padY}
            stroke="var(--accent)"
            strokeWidth="0.6"
            strokeOpacity="0.4"
            strokeDasharray="2,2"
          />
        ) : null}
      </svg>

      {hoverPoint ? (
        <div
          className="pointer-events-none absolute -top-1 z-10 -translate-y-full rounded-md border border-line bg-surface px-3 py-1.5 text-xs shadow-md"
          style={{ left: `${(hoverPoint.x / geom.W) * 100}%`, transform: `translate(-${(hoverPoint.x / geom.W) * 100}%, -100%)` }}
        >
          <div className="font-mono font-semibold text-accent-ink">
            Anno {hoverPoint.anno}: € {hoverPoint.cumulatoRivalutato.toLocaleString('it-IT', { maximumFractionDigits: 0 })}
          </div>
          {hoverPoint.aliquotaISTAT !== undefined ? (
            <div className="text-[10px] text-ink-2">
              rivalutazione ISTAT {(hoverPoint.aliquotaISTAT * 100).toFixed(2)}%
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-1 flex justify-between text-[10px] text-ink-2">
        <span>Anno {rows[0].anno}</span>
        {rows.length > 2 ? <span>Anno {rows[Math.floor(rows.length / 2)].anno}</span> : null}
        <span>Anno {rows[rows.length - 1].anno}</span>
      </div>
    </div>
  );
}