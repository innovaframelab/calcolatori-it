import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CalculatorTemplate from '@/components/CalculatorTemplate';
import CalculatorLayout from '@/components/CalculatorLayout';
import LiquidCard from '@/components/ui/LiquidCard';
import MethodologyTable from '@/components/ui/MethodologyTable';
import FaqAccordion from '@/components/ui/FaqAccordion';
import TrustPill from '@/components/ui/TrustPill';
import { getAllSlugs, getRelatedTools, getToolBySlug } from '@/lib/tools';
import { FaqPageSchema } from '@/lib/schemas';
import { getCategoryMeta } from '@/lib/theme';

interface Props {
  params: { slug: string };
}

const SITE_URL = 'https://calcolatori.it';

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

function getRelatedToolCallout(toolId: string) {
  if (toolId === 'calcolatore-tfr') {
    return {
      href: '/calcolo-imu/',
      message: 'Hai calcolato il TFR?',
      cta: 'Calcola anche quanto spendi per la tua seconda casa → IMU 2026',
      categoryLabel: 'Immobili'
    };
  }
  if (toolId === 'calcolo-imu') {
    return {
      href: '/calcolatore-tfr/',
      message: 'Hai calcolato l\'IMU?',
      cta: 'Pianifica anche la tua liquidazione → Calcolatore TFR',
      categoryLabel: 'Lavoro'
    };
  }
  return undefined;
}

export default function ToolPage({ params }: Props) {
  const tool = getToolBySlug(params.slug);
  if (!tool) notFound();

  const related = getRelatedTools(tool);
  const category = getCategoryMeta(tool.category);
  const callout = getRelatedToolCallout(tool.id);

  const faqJsonLd = FaqPageSchema.parse({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: tool.faq.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer
      }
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
      {/* JSON-LD FAQPage per rich snippet Google */}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <CalculatorLayout
        categoryLabel={category.label}
        categoryIconPath={category.iconPath}
        title={tool.title}
        description={tool.shortDescription}
      >
        {/* Trust pills inline sotto il titolo */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <TrustPill variant="primary">Conforme art. 2120 c.c.</TrustPill>
          <TrustPill variant="primary">Dati non inviati a server</TrustPill>
        </div>

        {/* CalculatorTemplate contiene già le LiquidCard impilate. */}
        <CalculatorTemplate tool={tool} relatedToolCallout={callout} />

        {methodology ? (
          <LiquidCard emphasis="primary">
            <h2 className="mb-4 font-serif text-xl font-semibold text-primary-fg">
              {methodology.title}
            </h2>
            <MethodologyTable intro={methodology.intro} formulas={methodology.formulas} />
            {methodology.istatNote ? (
              <p className="mt-4 rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-4 text-sm leading-relaxed text-yellow-200">
                <strong>Nota ISTAT:</strong> {methodology.istatNote}
              </p>
            ) : null}
            {methodology.disclaimer ? (
              <p className="mt-4 rounded-lg border border-glass bg-surface p-4 text-xs leading-relaxed text-tertiary-fg">
                <strong className="text-secondary-fg">Disclaimer:</strong>{' '}
                {methodology.disclaimer}
              </p>
            ) : null}
          </LiquidCard>
        ) : null}

        {tool.faq.length > 0 ? (
          <LiquidCard emphasis="primary">
            <h2 className="mb-5 font-serif text-xl font-semibold text-primary-fg">
              Domande frequenti
            </h2>
            <FaqAccordion items={tool.faq} />
          </LiquidCard>
        ) : null}

        {related.length > 0 ? (
          <section aria-labelledby="related-title">
            <h2
              id="related-title"
              className="mb-4 text-sm font-semibold uppercase tracking-widest text-primary-fg"
            >
              Strumenti correlati
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {related.map((r) => (
                <Link key={r.id} href={`/${r.id}/`} className="block">
                  <LiquidCard emphasis="primary" interactive className="h-full">
                    <p className="text-xs uppercase tracking-wider text-accent">
                      {getCategoryMeta(r.category).label}
                    </p>
                    <p className="mt-1 font-serif text-base font-semibold text-primary-fg">
                      {r.title}
                    </p>
                    <p className="mt-2 text-sm text-secondary-fg">{r.shortDescription}</p>
                  </LiquidCard>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </CalculatorLayout>
    </>
  );
}