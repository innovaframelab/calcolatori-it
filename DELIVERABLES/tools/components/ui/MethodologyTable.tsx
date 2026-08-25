interface Formula {
  label: string;
  expression: string;
  note: string;
}

interface Props {
  intro?: string;
  formulas: Formula[];
}

/**
 * MethodologyTable — tabella formule responsive.
 * In dark: bg trasparente + bordo vetro + monospace verde menta per le espressioni.
 */
export default function MethodologyTable({ intro, formulas }: Props) {
  return (
    <div className="space-y-4">
      {intro ? (
        <p className="text-base leading-relaxed text-secondary-fg">{intro}</p>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-glass">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-strong text-xs uppercase tracking-wider text-tertiary-fg">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Formula
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Espressione
              </th>
              <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">
                Note
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--bg-surface-border)]">
            {formulas.map((f, i) => (
              <tr key={i} className="text-primary-fg">
                <td className="px-4 py-3 font-semibold">{f.label}</td>
                <td className="px-4 py-3 font-mono text-xs text-accent">
                  {f.expression}
                </td>
                <td className="hidden px-4 py-3 text-xs leading-relaxed text-tertiary-fg sm:table-cell">
                  {f.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: mostro le note sotto la tabella (nascoste sopra per non rompere layout). */}
      <details className="text-xs text-tertiary-fg sm:hidden">
        <summary className="cursor-pointer font-medium">Note per riga</summary>
        <ul className="mt-2 space-y-2 pl-4">
          {formulas.map((f, i) => (
            <li key={i}>
              <strong className="text-secondary-fg">{f.label}:</strong> {f.note}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}