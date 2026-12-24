export function CcBy() {
  return <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>;
}

// One source per line. `use` says what the chart takes from it.
function SourceList({ items, terms }) {
  return (
    <div class="space-y-1.5">
      <ul class={`grid gap-x-6 gap-y-1 ${items.length > 3 ? "sm:grid-cols-2" : ""}`}>
        {items.map(({ name, href, use }) => (
          <li key={name}>
            {href ? <a href={href}>{name}</a> : name}
            {use && `, ${use}`}
          </li>
        ))}
      </ul>
      {terms && <p>{terms}</p>}
    </div>
  );
}

// `children` is either free text or `{ items, terms }`, which becomes a list.
export function DataSource({ children, note }) {
  const frame =
    "border-t border-dashed border-steel px-4 py-4 text-xs text-ink-soft [&_a]:text-ink-soft";

  if (children?.items) {
    return (
      <div class={`grid gap-x-6 gap-y-1 leading-relaxed sm:grid-cols-[7rem_1fr] ${frame}`}>
        <p class="font-bold text-ink">
          {children.items.length > 1 ? "Data sources" : "Data source"}
        </p>
        <SourceList {...children} />
        {note && (
          <>
            <p class="mt-1.5 font-bold text-ink">How we used it</p>
            <p class="sm:mt-1.5">{note}</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div class={frame}>
      <p>
        <span class="font-bold">Data source</span>
        {children && <> · {children}</>}
      </p>
      {note && <p class="mt-1">{note}</p>}
    </div>
  );
}
