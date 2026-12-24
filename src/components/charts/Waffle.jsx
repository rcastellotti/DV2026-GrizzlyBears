// 100 squares, colored in order by `parts`. Squares left over stay grey.
export function Waffle({ parts, label, class: className = "max-w-72" }) {
  const colors = parts.flatMap(({ count, color }) => Array(count).fill(color));

  return (
    <div role="img" aria-label={label} class={`grid grid-cols-10 gap-0.5 sm:gap-1 ${className}`}>
      {Array.from({ length: 100 }, (_, index) => (
        <span
          key={index}
          class="aspect-square rounded-[2px]"
          style={{ backgroundColor: colors[index] ?? "var(--color-silver)" }}
        />
      ))}
    </div>
  );
}

export function Key({ items }) {
  return items.map(({ color, label }) => (
    <span key={label} class="inline-flex items-center gap-1.5">
      <span class="size-2.5 rounded-[2px]" style={{ backgroundColor: color }} />
      {label}
    </span>
  ));
}
