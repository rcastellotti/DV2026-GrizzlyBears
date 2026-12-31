import { useContext } from "preact/hooks";
import { DataSource } from "@/components/DataSource";
import { OpenChart } from "@/openChart";

const headerButton =
  "shrink-0 cursor-pointer text-xs whitespace-nowrap underline underline-offset-3 hover:no-underline focus-visible:outline focus-visible:outline-offset-2";

export function ChartHint({ children, detail }) {
  return (
    <p
      class={`${detail !== undefined ? "min-h-10 " : ""}${detail ? "text-sm text-graphite" : "text-xs text-graphite/75"}`}
    >
      {detail || children}
    </p>
  );
}

// `detailed` is the enlarged version, which `ChartDialog` shows.
export function Chart({
  id,
  title,
  description,
  intro,
  details,
  detailed = false,
  caption,
  captionClass = "space-y-2",
  figureClass = "",
  source,
  sourceNote,
  draft = false,
  headerExtra,
  class: className = "",
  children,
}) {
  const openChart = useContext(OpenChart);

  return (
    <article
      id={detailed ? undefined : id}
      class={`flex min-w-0 flex-col ${detailed ? "" : "overflow-hidden"} border border-ink bg-paper p-0 shadow-[4px_4px_0_rgba(24,24,24,0.12)] ${className}`}
    >
      <header
        class={`flex min-h-[34px] flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-graphite px-2.5 py-1 ${detailed ? "sticky top-0 z-30" : ""} ${draft ? "bg-red-600 text-white" : "bg-ink text-paper"}`}
      >
        <h3 class="min-w-0 text-base font-bold">{draft ? `Draft: ${title}` : title}</h3>
        <div class="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-1">
          {headerExtra}
          {detailed ? (
            <form method="dialog" class="contents">
              <button class={headerButton}>close</button>
            </form>
          ) : (
            <button type="button" class={headerButton} onClick={() => openChart(id)}>
              more info
            </button>
          )}
        </div>
      </header>
      {description && <p class="px-4 pt-4 pb-1 text-xs text-ink-soft">{description}</p>}
      <figure class={`flex min-h-0 flex-1 flex-col px-4 pt-3 pb-4 ${figureClass}`}>
        {children}
        {caption && (
          <figcaption class={`text-xs text-ink-soft ${captionClass}`}>{caption}</figcaption>
        )}
      </figure>
      {(source || (detailed && sourceNote)) && (
        <DataSource note={detailed ? sourceNote : undefined}>{source}</DataSource>
      )}
      {detailed && (intro || details) && (
        <aside class="space-y-4 border-t border-ink/25 p-4 text-xs leading-relaxed text-ink">
          <h2 class="text-base font-bold">Additional information</h2>
          {intro && <p>{intro}</p>}
          {details && <div class="space-y-3">{details}</div>}
        </aside>
      )}
    </article>
  );
}
