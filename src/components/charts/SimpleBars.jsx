import { CompanyMark } from "./companies";

// Horizontal bars with the value written out, for readers who don't read axes.
export function SimpleBars({ rows, color }) {
  const largest = Math.max(...rows.map(({ value }) => value));

  return (
    <ul class="space-y-3.5 py-2">
      {rows.map(({ label, note, value, text, color: ownColor, organization }) => (
        <li key={label}>
          <p class="text-sm">
            {organization && (
              <>
                <CompanyMark organization={organization} />{" "}
              </>
            )}
            <span class="font-bold text-ink">{label}</span>
            {note && <span class="text-xs text-ink-soft"> {note}</span>}
          </p>
          <div class="mt-1 flex items-center gap-2">
            <span
              class="block h-5 shrink-0"
              style={{
                width: `max(2px, ${(value / largest) * 65}%)`,
                backgroundColor: ownColor ?? color,
              }}
            />
            <span class="text-sm font-bold text-ink">{text}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
