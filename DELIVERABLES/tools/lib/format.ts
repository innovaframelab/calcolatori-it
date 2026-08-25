/**
 * Format helpers per output rendering.
 * Currency in EUR (target IT), percentage in italiano "X,XX %".
 */
export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 2
  }).format(value);
}

export function formatPercentage(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('it-IT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value) + ' %';
}

export function formatDecimal(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('it-IT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}

export function formatInteger(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 }).format(value);
}

export type OutputFormat = 'currency' | 'percentage' | 'decimal' | 'integer' | 'text';

export function formatValue(value: string | number | boolean, format: OutputFormat): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'boolean') return value ? 'Sì' : 'No';
  switch (format) {
    case 'currency':
      return formatCurrency(value);
    case 'percentage':
      return formatPercentage(value);
    case 'integer':
      return formatInteger(value);
    case 'decimal':
      return formatDecimal(value);
    case 'text':
    default:
      return String(value);
  }
}
