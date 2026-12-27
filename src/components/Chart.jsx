import { DataSource } from "@/components/DataSource";

const basePath = import.meta.env.BASE_URL;

export function ChartHint({ children, detail }) {
  return (
    <p
      class={`${detail !== undefined ? "min-h-10 " : ""}${detail ? "text-sm text-graphite" : "text-xs text-graphite/75"}`}
    >
      {detail || children}
    </p>
  );
}

export function Chart({
  id,
  title,
  description,
  intro,
  details,
  more,
  detailed = false,
  caption,
  captionClass = "space-y-2",
  figureClass = "",
  source,
  sourceNote,
  draft = false,
  class: className = "",
  children,
}) {
  return (
    <article
      id={id}
      class={`flex min-w-0 flex-col overflow-hidden border border-ink bg-paper p-0 shadow-[4px_4px_0_rgba(24,24,24,0.12)] ${className}`}
    >
      <header
        class={`flex min-h-[34px] items-center justify-between gap-2 border-b border-graphite px-2.5 py-1 ${draft ? "bg-red-600 text-white" : "bg-ink text-paper"}`}
      >
        <h3 id={`${id}-title`} class="min-w-0 text-base font-bold">
          {draft ? `Draft: ${title}` : title}
        </h3>
        {!detailed && (
          <a
            class="shrink-0 text-xs whitespace-nowrap text-inherit normal-case hover:text-inherit focus-visible:outline focus-visible:outline-offset-2"
            href={`${basePath}charts/${id}/`}
          >
            more info
          </a>
        )}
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
      {/* `more` is a second chart: `{ title, description, chart }`. */}
      {detailed && more && (
        <section class="space-y-3 border-t border-ink/25 p-4">
          <h3 class="text-base font-bold">{more.title}</h3>
          {more.description && <p class="text-xs text-ink-soft">{more.description}</p>}
          {more.chart}
        </section>
      )}
    </article>
  );
}
