'use client';

import { useState } from 'react';
import Link from 'next/link';
import Card from './ui/Card';
import IconChip from './ui/IconChip';
import { getCategoryMeta, type ToolCategory } from '@/lib/theme';

interface ToolSeed {
  id: string;
  title: string;
  category: ToolCategory;
  eyebrow: string;
  range: { min: number; max: number; step: number; default: number; unit: string };
  /** Cosa produce la .metric a destra del card. */
  formulaHint: (range: number) => string;
  /** Path SVG (lucide-style stroke 1.5px) per IconChip. */
  iconPath: string;
}

const TOOL_SEEDS: ToolSeed[] = [
  {
    id: 'calcolatore-tfr',
    title: 'Stima il tuo TFR netto',
    eyebrow: 'Lavoro · TFR',
    category: 'lavoro',
    range: { min: 1, max: 40, step: 1, default: 10, unit: 'anni di servizio' },
    formulaHint: (n) =>
      `≈ €${Math.round(2074 * n * 0.77).toLocaleString('it-IT')} netto`,
    iconPath:
      'M20 7h-3V5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM9 5h6v2H9V5z'
  },
  {
    id: 'calcolo-imu',
    title: 'Calcola la tua IMU 2026',
    eyebrow: 'Immobili · IMU',
    category: 'immobili',
    range: { min: 200, max: 4000, step: 50, default: 800, unit: '€ rendita catastale' },
    formulaHint: (r) =>
      `≈ €${Math.round(r * 1.25 * 8.6 / 1000).toLocaleString('it-IT')} annui`,
    iconPath:
      'M3 12l9-9 9 9M5 10v10h14V10'
  }
];

function HeroCard({ seed, value, setValue }: {
  seed: ToolSeed;
  value: number;
  setValue: (v: number) => void;
}) {
  const meta = getCategoryMeta(seed.category);
  const gradientClass = seed.category === 'lavoro' ? 'card-gooey--olive' : 'card-gooey--clay';

  return (
    <Card variant="gooey" gradientClass={gradientClass} lift>
      <div className="flex items-center justify-between gap-3">
        <p
          className="label-mono"
          style={{ color: 'inherit', opacity: 0.78 }}
        >
          {seed.eyebrow}
        </p>
        <IconChip path={seed.iconPath} size="sm" onGooey />
      </div>

      <h3
        className="mt-4 text-[24px] font-light leading-[1.05] tracking-[-0.025em]"
        style={{ color: 'inherit' }}
      >
        {seed.title}
      </h3>

      {/* Range slider */}
      <div className="mt-6">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="label-mono" style={{ color: 'inherit', opacity: 0.7 }}>
            {seed.category === 'lavoro' ? 'Anni di servizio' : 'Rendita catastale'}
          </p>
          <p
            className="font-mono text-[12.5px]"
            style={{ color: 'inherit' }}
          >
            {value.toLocaleString('it-IT')} {seed.range.unit}
          </p>
        </div>
        <input
          type="range"
          min={seed.range.min}
          max={seed.range.max}
          step={seed.range.step}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-label={`${seed.category === 'lavoro' ? 'Anni di servizio' : 'Rendita catastale'}: ${value} ${seed.range.unit}`}
          className="w-full cursor-pointer accent-white"
        />
      </div>

      {/* .metric grande */}
      <div className="mt-6">
        <p
          className="label-mono"
          style={{ color: 'inherit', opacity: 0.7 }}
        >
          Stima rapida
        </p>
        <p
          className="mt-1 font-extralight leading-[0.95] tracking-[-0.05em]"
          style={{
            color: 'inherit',
            fontSize: 'clamp(36px, 4.4vw, 56px)'
          }}
        >
          {seed.formulaHint(value)}
        </p>
      </div>

      {/* CTA — btn-primary inline + .icon-action come arrow */}
      <div className="mt-6 flex items-center justify-between">
        <Link
          href={`/${seed.id}/`}
          className="inline-flex h-10 items-center gap-2 rounded-pill bg-btn px-5 text-[13.5px] font-medium text-btn-ink shadow-md transition hover:-translate-y-0.5"
        >
          <span>Calcola {seed.id === 'calcolatore-tfr' ? 'TFR' : 'IMU'}</span>
          <span aria-hidden="true">↗</span>
        </Link>
        <Link
          href={`/${seed.id}/`}
          className="icon-action"
          aria-label={`Apri ${seed.title}`}
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 0 1 1.414 0L10 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 0-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </Link>
      </div>
    </Card>
  );
}

/**
 * ToolHeroCard — 2 card AFFIANCATE (no tab, no switcher).
 * Card 1: TFR (gradiente --grad-olive) — range slider anni servizio.
 * Card 2: IMU (gradiente --grad-clay) — range slider rendita catastale.
 * Ogni card ha il suo slider indipendente + .metric dedicata + btn-primary verso /calcolatore-tfr/ o /calcolo-imu/.
 */
export default function ToolHeroCard() {
  const [tfrValue, setTfrValue] = useState<number>(TOOL_SEEDS[0].range.default);
  const [imuValue, setImuValue] = useState<number>(TOOL_SEEDS[1].range.default);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {TOOL_SEEDS.map((seed) => (
        <HeroCard
          key={seed.id}
          seed={seed}
          value={seed.id === 'calcolatore-tfr' ? tfrValue : imuValue}
          setValue={seed.id === 'calcolatore-tfr' ? setTfrValue : setImuValue}
        />
      ))}
    </div>
  );
}