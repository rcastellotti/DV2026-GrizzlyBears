export function DataSource({ children, note }) {
  return (
    <div class="border-t border-dashed border-steel px-4 py-4 text-xs text-ink-soft [&_a]:text-ink-soft [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:no-underline">
      <p>
        <span class="font-bold">Data source</span>
        {children && <> · {children}</>}
      </p>
      {note && <p class="mt-1">{note}</p>}
    </div>
  );
}
