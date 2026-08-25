'use client';

/**
 * CounterUp — wrapper che applica useCountUp a un valore numerico.
 * Riusabile per qualsiasi output numerico.
 */

import { useCountUp } from '@/lib/useCountUp';
import { formatCurrency, formatDecimal, formatInteger, formatPercentage } from '@/lib/format';

interface Props {
  value: number;
  trigger: number;
  format: 'currency' | 'percentage' | 'decimal' | 'integer';
  duration?: number;
}

export default function CounterUp({ value, trigger, format, duration = 800 }: Props) {
  const animated = useCountUp(value, trigger, duration);

  let display: string;
  switch (format) {
    case 'currency':
      display = formatCurrency(animated);
      break;
    case 'percentage':
      display = formatPercentage(animated);
      break;
    case 'integer':
      display = formatInteger(animated);
      break;
    case 'decimal':
      display = formatDecimal(animated);
      break;
  }

  return <span aria-live="polite">{display}</span>;
}