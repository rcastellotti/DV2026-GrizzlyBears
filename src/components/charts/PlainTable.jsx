// Table for the "more info" pages. Each column has a `label`, a `cell` function
// and optionally `number` (right-aligned), `strong` and `wide` (left out on phones).
// The first column names the row.
export function PlainTable({ columns, rows, label, class: className = "" }) {
  return (
    <div
      class={`overflow-auto border border-ink/25 ${className}`}
      tabindex={0}
      role="region"
      aria-label={label}
    >
      <table class="w-full text-left text-xs text-ink-soft">
        <thead class="sticky top-0 bg-paper text-ink shadow-[0_1px_0_var(--color-ink)]">
          <tr class="align-bottom">
            {columns.map(({ label: name, number, wide }) => (
              <th
                key={name}
                scope="col"
                class={`p-2 last:pr-4 ${number ? "text-right" : ""} ${wide ? "hidden pl-8 sm:table-cell" : ""}`}
              >
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} class="border-b border-ink/10 align-top">
              {columns.map(({ label: name, cell, number, strong, wide }, column) => {
                const Cell = column === 0 ? "th" : "td";
                return (
                  <Cell
                    key={name}
                    scope={column === 0 ? "row" : undefined}
                    class={`px-2 py-1.5 last:pr-4 ${number ? "text-right tabular-nums" : ""} ${
                      strong ? "font-bold text-ink" : "font-normal"
                    } ${column === 0 ? "text-ink" : ""} ${wide ? "hidden pl-8 sm:table-cell" : ""}`}
                  >
                    {cell(row)}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
