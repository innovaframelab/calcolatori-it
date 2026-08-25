import type { Metadata } from 'next';
import Link from 'next/link';
import { loadAllTools } from '@/lib/tools';
import { getCategoryMeta, getAllCategories, type CategoryMeta } from '@/lib/theme';
import LiquidCard from '@/components/ui/LiquidCard';
import TonalIcon from '@/components/ui/TonalIcon';
import { ICONS } from '@/lib/icons';

export const metadata: Metadata = {
  title: 'Calcolatori IT — Calcolatori finanziari e fiscali italiani',
  description:
    'Il tuo calcolatore TFR e IMU. Subito, nel browser, senza invio dati. Strumenti finanziari italiani gratuiti e locali.',
  alternates: { canonical: 'https://calcolatori.it' }
};

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
}

function StatItem({ icon, label }: StatItemProps) {
  return (
    <li className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-primary-fg sm:text-sm">
      <span className="inline-flex h-5 w-5 flex-none items-center justify-center rounded-md bg-accent/15 text-accent">
        {icon}
      </span>
      <span>{label}</span>
    </li>
  );
}

function CategoryCard({
  cat,
  primaryTool,
  iconPath
}: {
  cat: CategoryMeta;
  primaryTool?: { id: string; title: string };
  iconPath: string;
}) {
  const isPlaceholder = !primaryTool || cat.isPlaceholder;

  const inner = (
    <>
      <div className="mb-4 flex items-start justify-between">
        <TonalIcon path={iconPath} size="md" />
        {isPlaceholder ? (
          <span className="rounded-full border border-glass bg-surface-strong px-2 py-0.5 text-[10px] uppercase tracking-wider text-tertiary-fg">
            Coming soon
          </span>
        ) : (
          <span className="inline-flex h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_var(--accent-glow)]" aria-hidden="true" />
        )}
      </div>

      <h3 className="font-serif text-2xl font-bold text-primary-fg">{cat.label}</h3>

      {primaryTool ? (
        <p className="mt-2 text-sm leading-relaxed text-secondary-fg">{primaryTool.title}</p>
      ) : (
        <p className="mt-2 text-xs leading-relaxed text-tertiary-fg">
          Strumenti in arrivo. Nel frattempo esplora le categorie già attive.
        </p>
      )}

      <div className="mt-auto flex items-center justify-end pt-4">
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-glass bg-surface text-tertiary-fg transition-all duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-[color:var(--accent-foreground)] group-hover:shadow-[0_0_18px_var(--accent-glow)]"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
            <path
              fillRule="evenodd"
              d="M10.293 5.293a1 1 0 0 1 1.414 0l4 4a1 1 0 0 1 0 1.414l-4 4a1 1 0 0 1-1.414-1.414L12.586 11H5a1 1 0 1 1 0-2h7.586l-2.293-2.293a1 1 0 0 1 0-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </span>
      </div>
    </>
  );

  if (isPlaceholder) {
    return (
      <div className="group block h-full cursor-not-allowed opacity-50" aria-disabled="true" role="group" aria-label={`${cat.label} — in arrivo`}>
        <LiquidCard emphasis="muted" className="flex h-full flex-col">
          {inner}
        </LiquidCard>
      </div>
    );
  }

  return (
    <Link
      href={`/${primaryTool!.id}/`}
      className="group block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl"
      aria-label={`Apri ${primaryTool!.title}`}
    >
      <LiquidCard emphasis="primary" interactive className="flex h-full flex-col">
        {inner}
      </LiquidCard>
    </Link>
  );
}

export default function HomePage() {
  const tools = loadAllTools();
  const allCategories = getAllCategories();

  const toolsByCategory: Record<string, { id: string; title: string }[]> = {};
  for (const t of tools) {
    if (!toolsByCategory[t.category]) toolsByCategory[t.category] = [];
    toolsByCategory[t.category].push({ id: t.id, title: t.title });
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero personale banking */}
      <section className="relative isolate mb-12 space-y-6 text-center sm:mb-14">
        <div className="inline-flex items-center gap-2 rounded-full border border-glass bg-surface-strong px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary-fg">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent-glow)]" />
          <span>Beta 2026</span>
        </div>

        <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold text-primary-fg sm:text-5xl lg:text-6xl">
          Il tuo calcolatore{' '}
          <span className="text-accent">TFR</span>. Subito, nel browser, senza invio dati.
        </h1>

        <p className="mx-auto max-w-2xl text-pretty text-base leading-relaxed text-primary-fg sm:text-lg">
          Calcola la tua liquidazione e la tua IMU in pochi secondi. Tutto in locale, tutto{' '}
          <span className="font-semibold text-accent">gratis</span>, tutto italiano.
        </p>
      </section>

      {/* Stats strip con icone piccole */}
      <section className="mb-14" aria-label="Caratteristiche">
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-center">
          <StatItem
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-3 w-3">
                <path d="M9 11l3 3 8-8M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            }
            label="2 strumenti"
          />
          <li aria-hidden="true" className="text-tertiary-fg/40">·</li>
          <StatItem
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-3 w-3">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            }
            label="100% locale"
          />
          <li aria-hidden="true" className="text-tertiary-fg/40">·</li>
          <StatItem
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-3 w-3">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
              </svg>
            }
            label="Made in Italy"
          />
        </ul>
      </section>

      {/* Categorie grid 2x2 */}
      <section id="categorie" className="mb-14">
        <h2 className="mb-6 text-sm font-semibold uppercase tracking-widest text-primary-fg">
          Scegli uno strumento
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {allCategories.map((cat) => {
            const items = toolsByCategory[cat.id] ?? [];
            return (
              <CategoryCard
                key={cat.id}
                cat={cat}
                primaryTool={items[0]}
                iconPath={cat.iconPath}
              />
            );
          })}
        </div>
      </section>

      {/* Come funziona — minimal */}
      <section id="come-funziona" className="mb-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-primary-fg">
          Come funziona
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <LiquidCard compact>
            <TonalIcon path={ICONS.receipt} size="sm" />
            <p className="mt-3 text-sm font-semibold text-primary-fg">1. Inserisci i dati</p>
          </LiquidCard>
          <LiquidCard compact>
            <TonalIcon path={ICONS.calculator} size="sm" />
            <p className="mt-3 text-sm font-semibold text-primary-fg">2. Calcola</p>
          </LiquidCard>
          <LiquidCard compact>
            <TonalIcon path={ICONS.shield} size="sm" />
            <p className="mt-3 text-sm font-semibold text-primary-fg">3. Verifica e consulta</p>
          </LiquidCard>
        </div>
      </section>
    </main>
  );
}