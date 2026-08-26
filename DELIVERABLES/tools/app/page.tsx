import type { Metadata } from 'next';
import Link from 'next/link';
import { loadAllTools } from '@/lib/tools';
import { getCategoryMeta, getAllCategories } from '@/lib/theme';
import Card from '@/components/ui/Card';
import IconChip from '@/components/ui/IconChip';
import ToolHeroCard from '@/components/ToolHeroCard';
import FaqAccordion from '@/components/ui/FaqAccordion';
import { ICONS } from '@/lib/icons';

export const metadata: Metadata = {
  title: 'Calcolatori IT — Quanto ti spetta? Lo sai in cinque secondi.',
  description:
    'Strumenti gratuiti per il calcolo di TFR, IMU e altri calcoli finanziari e fiscali italiani. Aggiornati al 2026. Zero dati inviati a server.',
  alternates: { canonical: 'https://calcolatori.it' }
};

/**
 * Homepage v4 — "Gooey Premium"
 * 1. Hero compatto (.metric H1) + 2 CTA + trust strip
 * 2. 2 hero card inline (TFR/IMU) con switcher + range slider
 * 3. Sezione strumenti: grid 2x2 con .card (active + placeholder mist/bone)
 * 4. Sezione "Perché noi" con 3 .card + .icon-chip
 * 5. Sezione roadmap .label-mono timeline
 * 6. FAQ inline
 */

function ToolGridCard({ id, title, description, category, hasTool, gradientClass }: {
  id: string;
  title: string;
  description: string;
  category: string;
  hasTool: boolean;
  gradientClass: string;
}) {
  const cat = getCategoryMeta(category);
  const inner = (
    <>
      <div className="mb-3 flex items-center justify-between">
        <p className="label-mono">{cat.label}</p>
        <IconChip path={cat.iconPath} size="sm" />
      </div>
      <h3 className="text-[22px] font-light leading-[1.1] tracking-[-0.02em]">{title}</h3>
      <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">{description}</p>
      <div className="mt-5 flex items-center justify-between">
        <p className="label-mono">
          {hasTool ? 'Apri' : 'Coming soon'}
        </p>
        <span
          aria-hidden="true"
          className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-line text-ink-2 transition group-hover:border-ink group-hover:text-ink"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 0 1 1.414 0L10 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 0-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </span>
      </div>
    </>
  );

  if (hasTool) {
    return (
      <Link href={`/${id}/`} className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md">
        <Card lift className="h-full">{inner}</Card>
      </Link>
    );
  }
  return (
    <div
      className="block h-full cursor-not-allowed opacity-50"
      aria-disabled="true"
      role="group"
      aria-label={`${title} — in arrivo`}
    >
      <Card className="h-full bg-canvas-2">{inner}</Card>
    </div>
  );
}

export default function HomePage() {
  const tools = loadAllTools();
  const allCategories = getAllCategories();

  // Tools raggruppati per categoria (per mostrare TFR sotto "Lavoro", IMU sotto "Immobili").
  const toolsByCategory: Record<string, { id: string; title: string; description: string; category: string }[]> = {};
  for (const t of tools) {
    if (!toolsByCategory[t.category]) toolsByCategory[t.category] = [];
    toolsByCategory[t.category].push({
      id: t.id,
      title: t.title,
      description: t.shortDescription,
      category: t.category
    });
  }

  // 4-card grid: TFR (lavoro, olive) + IMU (immobili, clay) + 2 placeholder.
  const gridItems = [
    {
      id: 'calcolatore-tfr',
      title: 'Calcolatore TFR',
      description: 'Quanto ti spetta di liquidazione. Con rivalutazione ISTAT anno per anno.',
      category: 'lavoro',
      hasTool: true,
      gradientClass: 'card-gooey--olive'
    },
    {
      id: 'calcolo-imu',
      title: 'Calcolo IMU 2026',
      description: 'Seconda casa e altri immobili. Aliquota comunale personalizzabile.',
      category: 'immobili',
      hasTool: true,
      gradientClass: 'card-gooey--clay'
    },
    ...allCategories
      .filter((c) => (toolsByCategory[c.id] ?? []).length === 0 && c.id !== 'lavoro' && c.id !== 'immobili')
      .map((c) => ({
        id: c.id,
        title: c.label === 'Fisco' ? 'Calcolo Fiscale' : 'Calcolo Investimenti',
        description: 'In arrivo. Stiamo lavorando per te.',
        category: c.id,
        hasTool: false,
        gradientClass: ''
      }))
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="relative mb-16">
        {/* Ambient gradient blob (animato) */}
        <div className="ambient" aria-hidden="true">
          <div
            className="ambient-blob bg-glow-1"
            style={{ top: '-10%', left: '0%', width: '420px', height: '420px', opacity: 0.5 }}
          />
          <div
            className="ambient-blob bg-glow-2"
            style={{ top: '20%', right: '-5%', width: '380px', height: '380px', opacity: 0.35, animationDelay: '-12s' }}
          />
        </div>

        <div className="relative">
          <div className="mb-6 inline-flex items-center gap-2 rounded-pill border border-line bg-surface px-3 py-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
            <span className="label-mono">Beta 2026 · aggiornato oggi</span>
          </div>

          <h1 className="metric max-w-4xl text-balance text-ink">
            Quanto ti spetta? Lo sai in cinque secondi.
          </h1>

          <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-ink-2 sm:text-[18px]">
            Calcolatrice <span className="text-ink">TFR</span>, <span className="text-ink">IMU</span> e altri strumenti
            finanziari italiani. Risultato in tempo reale, zero invio dati.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/calcolatore-tfr/" className="btn-primary">
              <span>Calcola il tuo TFR</span>
              <span className="btn-arrow" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 0 1 1.414 0L10 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 0-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            </Link>
            <Link href="#come-funziona" className="btn-ghost">
              Come funziona
            </Link>
          </div>

          {/* Trust strip */}
          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
            <li className="label-mono">Zero dati inviati</li>
            <li aria-hidden="true" className="text-ink-3">·</li>
            <li className="label-mono">Norme 2026</li>
            <li aria-hidden="true" className="text-ink-3">·</li>
            <li className="label-mono">Gratis, sempre</li>
          </ul>
        </div>
      </section>

      {/* ── HERO CARD (TFR/IMU switcher) ──────────────────────────────── */}
      <section className="mb-16">
        <ToolHeroCard />
      </section>

      {/* ── TOOLS GRID ──────────────────────────────────────────────── */}
      <section className="mb-20">
        <p className="label-mono mb-5">Tutti gli strumenti</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {gridItems.map((item) => (
            <ToolGridCard key={item.id} {...item} />
          ))}
        </div>
      </section>

      {/* ── PERCHÉ NOI ─────────────────────────────────────────────── */}
      <section id="come-funziona" className="mb-20">
        <p className="label-mono mb-5">Perché noi</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <IconChip path={ICONS.shield} size="md" />
            <h3 className="mt-5 text-[18px] font-light tracking-[-0.02em]">Locale, non cloud</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">
              I calcoli avvengono nel tuo browser. Nessun dato lascia il dispositivo.
            </p>
          </Card>
          <Card>
            <IconChip path={ICONS.calculator} size="md" />
            <h3 className="mt-5 text-[18px] font-light tracking-[-0.02em]">Formula ufficiale</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">
              Applichiamo le normative italiane vigenti (art. 2120 c.c., L. 160/2019).
            </p>
          </Card>
          <Card>
            <IconChip path={ICONS.trendingUp} size="md" />
            <h3 className="mt-5 text-[18px] font-light tracking-[-0.02em]">Rivalutazione reale</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">
              Curva anno per anno: vedi come cresce il tuo TFR con ISTAT + 1,5%.
            </p>
          </Card>
        </div>
      </section>

      {/* ── ROADMAP ───────────────────────────────────────────────── */}
      <section className="mb-20">
        <p className="label-mono mb-5">Roadmap 2026</p>
        <Card>
          <ol className="space-y-4">
            <li className="flex items-start gap-4">
              <span className="label-mono mt-0.5 w-12 shrink-0">2026 Q1</span>
              <span className="text-[15px] text-ink">Calcolatore TFR + IMU · rilasciati</span>
            </li>
            <li className="flex items-start gap-4">
              <span className="label-mono mt-0.5 w-12 shrink-0">2026 Q2</span>
              <span className="text-[15px] text-ink">Stipendio netto (lavoro dipendente e parasubordinato)</span>
            </li>
            <li className="flex items-start gap-4">
              <span className="label-mono mt-0.5 w-12 shrink-0">2026 Q3</span>
              <span className="text-[15px] text-ink">IRPEF, addizionali, detrazioni (fisco)</span>
            </li>
            <li className="flex items-start gap-4">
              <span className="label-mono mt-0.5 w-12 shrink-0">2026 Q4</span>
              <span className="text-[15px] text-ink">Mutuo prima casa, rata mensile, TAEG (finanza)</span>
            </li>
          </ol>
        </Card>
      </section>

      {/* ── FAQ ────────────────────────────────────────────────────── */}
      <section className="mb-10">
        <p className="label-mono mb-5">FAQ</p>
        <FaqAccordion
          items={[
            {
              question: 'I miei dati vengono inviati a un server?',
              answer: 'No. Tutti i calcoli sono eseguiti localmente nel tuo browser, senza alcuna chiamata di rete. Apri i DevTools e controlla: zero fetch verso domini esterni.'
            },
            {
              question: 'Le aliquote sono aggiornate al 2026?',
              answer: 'Sì. TFR segue art. 2120 c.c. + L. 297/82, rivalutazione ISTAT 1,5% fisso + 75% inflazione. IMU segue L. 160/2019 con aliquota standard 8,6‰ personalizzabile.'
            },
            {
              question: 'Posso fidarmi del risultato per scopi fiscali?',
              answer: 'No. Questo strumento è divulgativo. Per il calcolo ufficiale consulta un commercialista, patronato (INCA, INAS) o l\'Agenzia delle Entrate.'
            }
          ]}
        />
      </section>
    </main>
  );
}