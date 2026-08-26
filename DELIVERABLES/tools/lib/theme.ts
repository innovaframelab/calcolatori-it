/**
 * Theme helper — mappa la categoria del tool a:
 *  - colore accent (CSS var)
 *  - icona (path SVG inline)
 *  - label italiana
 *  - gradient category per la card "hero" (v4 design system)
 */

export type ToolCategory = 'lavoro' | 'immobili' | 'fiscale' | 'finanza' | 'personale';

export interface CategoryMeta {
  id: ToolCategory;
  label: string;
  /** Path SVG inline (stroke-only, 1.3-1.5px). */
  iconPath: string;
  /** Gradient CSS per la card hero. Mappato in `bg-olive` / `bg-clay` / `bg-mist` / `bg-bone`. */
  gradient: 'olive' | 'clay' | 'mist' | 'bone';
  /** Quando true, la card mostra un placeholder 'Coming soon' invece di un link. */
  isPlaceholder?: boolean;
}

const ICON_BRIEFCASE =
  'M20 7h-3V5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM9 5h6v2H9V5z';

const ICON_HOME =
  'M3 12l9-9 9 9M5 10v10h14V10';

const ICON_CALC =
  'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 7h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h8';

const ICON_TRENDING =
  'M3 17l6-6 4 4 8-8M14 7h7v7';

const CATEGORIES: Record<ToolCategory, CategoryMeta> = {
  lavoro: {
    id: 'lavoro',
    label: 'Lavoro',
    iconPath: ICON_BRIEFCASE,
    gradient: 'olive'
  },
  immobili: {
    id: 'immobili',
    label: 'Immobili',
    iconPath: ICON_HOME,
    gradient: 'clay'
  },
  fiscale: {
    id: 'fiscale',
    label: 'Fisco',
    iconPath: ICON_CALC,
    gradient: 'mist',
    isPlaceholder: true
  },
  finanza: {
    id: 'finanza',
    label: 'Investimenti',
    iconPath: ICON_TRENDING,
    gradient: 'bone',
    isPlaceholder: true
  },
  personale: {
    id: 'personale',
    label: 'Personale',
    iconPath: ICON_BRIEFCASE,
    gradient: 'mist',
    isPlaceholder: true
  }
};

export function getCategoryMeta(category: string): CategoryMeta {
  return (
    CATEGORIES[category as ToolCategory] ?? {
      id: 'personale',
      label: category,
      iconPath: ICON_BRIEFCASE,
      gradient: 'mist',
      isPlaceholder: true
    }
  );
}

export function getAllCategories(): CategoryMeta[] {
  return [CATEGORIES.lavoro, CATEGORIES.immobili, CATEGORIES.fiscale, CATEGORIES.finanza];
}