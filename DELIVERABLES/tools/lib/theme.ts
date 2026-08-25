/**
 * Theme helper — mappa la categoria del tool a:
 *  - colore accent (CSS var)
 *  - icona (path SVG inline)
 *  - label italiana
 *
 * I 6 prossimi tool possono importare questa funzione per ottenere un look
 * coerente senza dover reinventare il design system.
 */

export type ToolCategory = 'lavoro' | 'immobili' | 'fiscale' | 'finanza' | 'personale';

export interface CategoryMeta {
  id: ToolCategory;
  label: string;
  /** Path SVG inline (no fill="currentColor" per permettere styling via CSS). */
  iconPath: string;
  /** Quando true, la card mostra un placeholder 'Coming soon' invece di un link. */
  isPlaceholder?: boolean;
}

const ICON_BRIEFCASE =
  'M20 7h-3V5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM9 5h6v2H9V5zm11 14H4v-7h3v1a1 1 0 0 0 2 0v-1h6v1a1 1 0 0 0 2 0v-1h3v7z';

const ICON_HOME =
  'M12 3 2 12h3v8h6v-6h2v6h6v-8h3L12 3z';

const ICON_CALC =
  'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 4v2h2V7H7zm4 0v2h2V7h-2zm4 0v2h2V7h-2zM7 11v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2zM7 15v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2z';

const ICON_TRENDING =
  'M3.5 18.5l6-6 4 4L22 6.92 20.59 5.5l-7.09 8.08-4-4L2 16.59 3.5 18.5z';

const CATEGORIES: Record<ToolCategory, CategoryMeta> = {
  lavoro: {
    id: 'lavoro',
    label: 'Lavoro',
    iconPath: ICON_BRIEFCASE
  },
  immobili: {
    id: 'immobili',
    label: 'Immobili',
    iconPath: ICON_HOME
  },
  fiscale: {
    id: 'fiscale',
    label: 'Fisco',
    iconPath: ICON_CALC,
    isPlaceholder: true
  },
  finanza: {
    id: 'finanza',
    label: 'Investimenti',
    iconPath: ICON_TRENDING,
    isPlaceholder: true
  },
  personale: {
    id: 'personale',
    label: 'Personale',
    iconPath: ICON_BRIEFCASE,
    isPlaceholder: true
  }
};

export function getCategoryMeta(category: string): CategoryMeta {
  return (
    CATEGORIES[category as ToolCategory] ?? {
      id: 'personale',
      label: category,
      iconPath: ICON_BRIEFCASE,
      isPlaceholder: true
    }
  );
}

export function getAllCategories(): CategoryMeta[] {
  // Ordine fisso per la homepage: Lavoro, Immobili, Fisco, Investimenti.
  return [CATEGORIES.lavoro, CATEGORIES.immobili, CATEGORIES.fiscale, CATEGORIES.finanza];
}