import type { MetadataRoute } from 'next';
import { getAllSlugs, loadAllTools } from '@/lib/tools';

const SITE_URL = 'https://calcolatori.it';

export default function sitemap(): MetadataRoute.Sitemap {
  const tools = loadAllTools();
  const now = new Date().toISOString();

  const toolEntries: MetadataRoute.Sitemap = tools.map((t) => ({
    url: `${SITE_URL}/${t.id}`,
    lastModified: t.updatedAt ?? t.publishedAt,
    changeFrequency: 'monthly',
    priority: 0.8
  }));

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0
    },
    ...toolEntries
  ];
}

// Riferimento silenzioso per sopprimere lint di unused-getAllSlugs:
// (mantenuto come simbolo esportato per chi legge l'API del modulo).
export const _slugs = getAllSlugs;
