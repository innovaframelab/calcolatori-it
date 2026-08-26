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
 * MethodologyTable v4 — tabella con border --line, header in --canvas-2, formula in font-mono.
 */
export default function MethodologyTable({ intro, formulas }: Props) {
  return (
    <div className="space-y-4">
      {intro ? (
        <p className="text-[15px] leading-relaxed text-ink-2">{intro}</p>
      ) : null}

      <div className="overflow-hidden rounded-md border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-canvas-2 text-[10.5px] uppercase tracking-[0.14em] text-ink-2">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Formula</th>
              <th scope="col" className="px-4 py-3 font-medium">Espressione</th>
              <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {formulas.map((f, i) => (
              <tr key={i} className="text-ink">
                <td className="px-4 py-3 font-medium text-ink">{f.label}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-accent-ink">
                  <span className="rounded bg-accent px-2 py-0.5">{f.expression}</span>
                </td>
                <td className="hidden px-4 py-3 text-[12px] leading-relaxed text-ink-2 sm:table-cell">
                  {f.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <details className="text-[12px] text-ink-2 sm:hidden">
        <summary className="cursor-pointer font-medium">Note per riga</summary>
        <ul className="mt-2 space-y-2 pl-4">
          {formulas.map((f, i) => (
            <li key={i}>
              <strong className="text-ink">{f.label}:</strong> {f.note}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}