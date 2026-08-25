/**
 * Schemas Zod per ToolConfig e FAQPage JSON-LD.
 *
 * - ToolConfig: il JSON in data/tools/<slug>.json
 * - FaqItem / FaqPage: struttura JSON-LD schema.org richiesta da Google per rich snippets.
 *
 * Perché Zod: i file JSON sono scritti da tool/umani. Una build che fallisce su un
 * campo mancante è molto meglio di una pagina rotta in produzione.
 *
 * Convenzioni di naming:
 * - slug in kebab-case (es. "calcolatore-tfr", "calcolo-imu")
 * - campi input/output in camelCase (matching TS, no adapter)
 * - date in formato ISO 8601 (YYYY-MM-DD) — si evita timezone drift
 */
import { z } from 'zod';

// ──────────────────────────────────────────────────────────────────────────────
// Input field tipizzati
// ──────────────────────────────────────────────────────────────────────────────

export const InputFieldBase = z.object({
  name: z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/, 'name deve essere camelCase identificatore JS valido'),
  label: z.string().min(1),
  helpText: z.string().optional(),
  defaultValue: z.union([z.number(), z.string()]).optional()
});

export const NumberInput = InputFieldBase.extend({
  type: z.literal('number'),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
  suffix: z.string().optional() // es. "€", "%", "anni"
});

export const DateInput = InputFieldBase.extend({
  type: z.literal('date'),
  min: z.string().optional(),
  max: z.string().optional()
});

export const SelectOption = z.object({
  value: z.union([z.string(), z.number()]),
  label: z.string()
});

export const SelectInput = InputFieldBase.extend({
  type: z.literal('select'),
  options: z.array(SelectOption).min(1)
});

export const InputField = z.discriminatedUnion('type', [NumberInput, DateInput, SelectInput]);
export type InputField = z.infer<typeof InputField>;

// ──────────────────────────────────────────────────────────────────────────────
// Output fields
// ──────────────────────────────────────────────────────────────────────────────

export const OutputField = z.object({
  name: z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/),
  label: z.string().min(1),
  format: z.enum(['currency', 'percentage', 'decimal', 'integer', 'text']),
  highlight: z.boolean().optional() // mostrato in grande in cima ai risultati
});
export type OutputField = z.infer<typeof OutputField>;

// ──────────────────────────────────────────────────────────────────────────────
// FAQ JSON-LD (schema.org FAQPage)
// https://schema.org/FAQPage
// ──────────────────────────────────────────────────────────────────────────────

export const FaqItemSchema = z.object({
  question: z.string().min(5),
  answer: z.string().min(10)
});
export type FaqItem = z.infer<typeof FaqItemSchema>;

export const FaqPageSchema = z.object({
  '@context': z.literal('https://schema.org'),
  '@type': z.literal('FAQPage'),
  mainEntity: z.array(
    z.object({
      '@type': z.literal('Question'),
      name: z.string(),
      acceptedAnswer: z.object({
        '@type': z.literal('Answer'),
        text: z.string()
      })
    })
  )
});
export type FaqPageJsonLd = z.infer<typeof FaqPageSchema>;

// ──────────────────────────────────────────────────────────────────────────────
// SEO metadata
// ──────────────────────────────────────────────────────────────────────────────

export const SeoSchema = z.object({
  title: z.string().min(10).max(70),
  description: z.string().min(50).max(160),
  keywords: z.array(z.string()).default([]),
  ogImage: z.string().url().or(z.string().regex(/^\/.+/, 'path relativo a /public')).optional(),
  canonical: z.string().url().optional()
});
export type ToolSeo = z.infer<typeof SeoSchema>;

// ──────────────────────────────────────────────────────────────────────────────
// ToolConfig: il file JSON completo
// ──────────────────────────────────────────────────────────────────────────────

export const ToolConfigSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id deve essere kebab-case'),
  title: z.string().min(3),
  shortDescription: z.string().min(20).max(200),
  category: z.enum(['fiscale', 'lavoro', 'immobili', 'finanza', 'personale']),
  computeId: z.string().regex(/^[a-z][a-zA-Z0-9]*$/), // chiave registry, camelCase
  inputs: z.array(InputField).min(1),
  outputs: z.array(OutputField).min(1),
  faq: z.array(FaqItemSchema).min(0),
  seo: SeoSchema,
  relatedTools: z.array(z.string()).default([]),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  // Methodology block opzionale: tabella formule + nota ISTAT + disclaimer.
  // Resa server-side per SEO. Se assente, il blocco non viene renderizzato.
  methodology: z
    .object({
      title: z.string().min(3),
      intro: z.string().min(20),
      formulas: z
        .array(
          z.object({
            label: z.string().min(1),
            expression: z.string().min(1),
            note: z.string().min(1)
          })
        )
        .min(1),
      istatNote: z.string().optional(),
      disclaimer: z.string().optional()
    })
    .optional()
});
export type ToolConfig = z.infer<typeof ToolConfigSchema>;
