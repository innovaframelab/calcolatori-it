import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Card from '@/components/ui/Card';
import MethodologyTable from '@/components/ui/MethodologyTable';
import FaqAccordion from '@/components/ui/FaqAccordion';
import IconChip from '@/components/ui/IconChip';
import ToolPageClient from '@/components/ToolPageClient';
import { getAllSlugs, getRelatedTools, getToolBySlug } from '@/lib/tools';
import { FaqPageSchema } from '@/lib/schemas';
import { getCategoryMeta } from '@/lib/theme';
import { ICONS } from '@/lib/icons';

interface Props {
  params: { slug: string };
}

const SITE_URL = 'https://calcolatori.it';

// Configurazione specifica per ogni tool: gradient, icona, eyebrow, related callout.
const TOOL_PRESET: Record<string, {
  gradient: 'olive' | 'clay';
  iconPath: string;
  heroTitle: string;
  heroEyebrow: string;
  callout: { href: string; message: string; cta: string } | null;
}> = {
  'calcolatore-tfr': {
    gradient: 'olive',
    iconPath: ICONS.briefcase,
    heroTitle: 'Calcolatore TFR',
    heroEyebrow: 'Lavoro · 2026',
    callout: {
      href: '/calcolo-imu/',
      message: 'Hai calcolato il TFR.',
      cta: 'Calcola anche la tua IMU →'
    }
  },
  'calcolo-imu': {
    gradient: 'clay',
    iconPath: ICONS.home,
    heroTitle: 'Calcolo IMU 2026',
    heroEyebrow: 'Immobili · 2026',
    callout: {
      href: '/calcolatore-tfr/',
      message: 'Hai calcolato l\'IMU.',
      cta: 'Pianifica anche la tua liquidazione →'
    }
  }
};

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = getToolBySlug(params.slug);
  if (!tool) return {};
  const ogImage = tool.seo.ogImage?.startsWith('/') ? SITE_URL + tool.seo.ogImage : tool.seo.ogImage;
  return {
    title: tool.seo.title,
    description: tool.seo.description,
    keywords: tool.seo.keywords,
    alternates: tool.seo.canonical ? { canonical: tool.seo.canonical } : undefined,
    openGraph: {
      title: tool.seo.title,
      description: tool.seo.description,
      url: `${SITE_URL}/${tool.id}/`,
      siteName: 'Calcolatori IT',
      locale: 'it_IT',
      type: 'website',
      images: ogImage ? [{ url: ogImage }] : undefined
    }
  };
}

export default function ToolPage({ params }: Props) {
  const tool = getToolBySlug(params.slug);
  if (!tool) notFound();

  const related = getRelatedTools(tool);
  const category = getCategoryMeta(tool.category);
  const preset = TOOL_PRESET[tool.id] ?? {
    gradient: 'olive' as const,
    iconPath: ICONS.briefcase,
    heroTitle: tool.title,
    heroEyebrow: `${category.label} · 2026`,
    callout: null
  };

  const faqJsonLd = FaqPageSchema.parse({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: tool.faq.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer }
    }))
  });

  const methodology = (tool as any).methodology as
    | {
        title: string;
        intro: string;
        formulas: Array<{ label: string; expression: string; note: string }>;
        istatNote?: string;
        disclaimer?: string;
      }
    | undefined;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <main data-tool={tool.id} className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-16">
        <div className="space-y-5">
          {/* ── HERO CARD con gradient (form + compute onsubmit) ── */}
          <ToolPageClient
            tool={tool}
            gradient={preset.gradient}
            iconPath={preset.iconPath}
            heroTitle={preset.heroTitle}
            heroEyebrow={preset.heroEyebrow}
            relatedCallout={preset.callout}
          />

          {/* ── Methodology collassabile ── */}
          {methodology ? (
            <Card>
              <details>
                <summary className="flex cursor-pointer items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <IconChip path={ICONS.calculator} size="sm" />
                    <p className="label-mono">{methodology.title}</p>
                  </div>
                  <span aria-hidden="true" className="text-ink-2 text-[18px]">+</span>
                </summary>
                <div className="mt-5 space-y-4">
                  <MethodologyTable intro={methodology.intro} formulas={methodology.formulas} />
                  {methodology.istatNote ? (
                    <p className="rounded-md border border-line bg-canvas-2 p-3 text-[12.5px] leading-relaxed text-ink-2">
                      <strong>Nota ISTAT:</strong> {methodology.istatNote}
                    </p>
                  ) : null}
                  {methodology.disclaimer ? (
                    <p className="rounded-md border border-line bg-canvas-2 p-3 text-[11.5px] leading-relaxed text-ink-2">
                      <strong>Disclaimer:</strong> {methodology.disclaimer}
                    </p>
                  ) : null}
                </div>
              </details>
            </Card>
          ) : null}

          {/* ── FAQ ── */}
          {tool.faq.length > 0 ? (
            <Card>
              <p className="label-mono mb-5">Domande frequenti</p>
              <FaqAccordion items={tool.faq} />
            </Card>
          ) : null}

          {/* ── Related tools ── */}
          {related.length > 0 ? (
            <Card>
              <p className="label-mono mb-5">Vedi anche</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    href={`/${r.id}/`}
                    className="group flex items-center justify-between gap-3 rounded-md border border-line bg-canvas-2 p-4 transition hover:bg-surface"
                  >
                    <div>
                      <p className="label-mono">{getCategoryMeta(r.category).label}</p>
                      <p className="mt-1 text-[15px] text-ink">{r.title}</p>
                      <p className="mt-1 text-[12.5px] text-ink-2">{r.shortDescription}</p>
                    </div>
                    <span aria-hidden="true" className="icon-action">
                      <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 0 1 1.414 0L10 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 0-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                  </Link>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      </main>
    </>
  );
}