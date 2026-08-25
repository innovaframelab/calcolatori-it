/**
 * Server-side loader per ToolConfig.
 *
 * Scansiona data/tools/*.json a build time (fs è disponibile durante
 * generateStaticParams / generateMetadata). A runtime il sito è statico,
 * quindi niente fs.
 *
 * La validazione Zod è RIDONDANTE per design: scopriamo i problemi in fase
 * di build con messaggi chiari, non a runtime / in produzione.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ToolConfigSchema, type ToolConfig } from './schemas';
import { computeRegistry } from './compute';

const TOOLS_DIR = path.join(process.cwd(), 'data', 'tools');

let cache: ToolConfig[] | null = null;
let slugCache: Map<string, ToolConfig> | null = null;

export function loadAllTools(): ToolConfig[] {
  if (cache) return cache;

  const files = fs.readdirSync(TOOLS_DIR).filter((f) => f.endsWith('.json'));
  const tools: ToolConfig[] = [];

  for (const file of files) {
    const fullPath = path.join(TOOLS_DIR, file);
    const raw = fs.readFileSync(fullPath, 'utf-8');
    const parsed = ToolConfigSchema.safeParse(JSON.parse(raw));

    if (!parsed.success) {
      const issues = parsed.error.errors.map((e) => `  - ${e.path.join('.')}: ${e.message}`).join('\n');
      throw new Error(
        `Configurazione non valida in data/tools/${file}:\n${issues}\n\n` +
        `Vedi lib/schemas.ts per lo schema canonico.`
      );
    }

    // Cross-validate computeId against the registry.
    const computeId = parsed.data.computeId;
    if (!computeRegistry[computeId]) {
      throw new Error(
        `Tool "${parsed.data.id}" (${file}): computeId "${computeId}" non è registrato in lib/compute.ts. ` +
        `Aggiungi la funzione al registry.`
      );
    }

    tools.push(parsed.data);
  }

  // Ordinamento stabile: per publishedAt desc, poi id asc.
  cache = tools.sort((a, b) => {
    if (a.publishedAt !== b.publishedAt) return b.publishedAt.localeCompare(a.publishedAt);
    return a.id.localeCompare(b.id);
  });
  slugCache = new Map(cache.map((t) => [t.id, t]));

  return cache;
}

export function getToolBySlug(slug: string): ToolConfig | undefined {
  if (!slugCache) loadAllTools();
  return slugCache?.get(slug);
}

export function getAllSlugs(): string[] {
  return loadAllTools().map((t) => t.id);
}

export function getRelatedTools(tool: ToolConfig): ToolConfig[] {
  const related: ToolConfig[] = [];
  for (const id of tool.relatedTools) {
    const t = getToolBySlug(id);
    if (t) related.push(t);
  }
  return related;
}
