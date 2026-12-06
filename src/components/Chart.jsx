import { DataSource } from "@/components/DataSource";

const basePath = import.meta.env.BASE_URL;

export function ChartHint({ children, detail }) {
  return (
    <p
      class={`${detail !== undefined ? "min-h-10 " : ""}${detail ? "text-sm text-graphite" : "text-xs text-graphite/75"}`}
      aria-live={detail !== undefined ? "polite" : undefined}
    >
      {detail || children}
    </p>
  );
}

export function Chart({
  id,
  title,
  heading,
  description,
  intro,
  details,
  detailed = false,
  caption,
  captionClass = "space-y-2",
  figureClass = "",
  source,
  sourceNote,
  class: className = "",
  children,
}) {
  const content = (
    <>
      <header class="px-4 pt-4 pb-1">
        <h3 class="text-base font-bold">{heading}</h3>
        {description && <p class="mt-1 text-xs text-ink-soft">{description}</p>}
      </header>
      <figure class={`flex min-h-0 flex-1 flex-col px-4 pt-3 pb-4 ${figureClass}`}>
        {children}
        {caption && <figcaption class={`text-xs text-ink-soft ${captionClass}`}>{caption}</figcaption>}
      </figure>
      {source && <DataSource>{source}</DataSource>}
    </>
  );

  return (
    <article
      id={id}
      class={`flex min-w-0 flex-col overflow-hidden border border-ink bg-paper p-0 shadow-[4px_4px_0_rgba(24,24,24,0.12)] ${className}`}
      aria-labelledby={`${id}-title`}
    >
      <div class="flex min-h-[34px] items-center justify-between gap-2 border-b border-graphite bg-ink px-2.5 py-1 text-base font-normal tracking-[0.04em] text-paper uppercase">
        <span id={`${id}-title`}>{title}</span>
        <a
          class="text-xs text-inherit normal-case underline decoration-current hover:text-inherit hover:no-underline focus-visible:outline focus-visible:outline-offset-2"
          href={`${basePath}charts/${id}/`}
          aria-label={`Permalink to ${title}`}
        >
          Permalink
        </a>
      </div>
      {detailed && (intro || details || sourceNote) ? (
        <div class="grid min-w-0 items-start md:grid-cols-[minmax(0,1fr)_16rem]">
          <div class="flex min-w-0 flex-col">{content}</div>
          <aside
            aria-label="Additional chart information"
            class="self-stretch space-y-4 border-t border-ink/25 p-4 text-xs leading-relaxed text-ink-soft md:border-t-0 md:border-l"
          >
            <h2 class="text-base font-bold text-ink">Additional information</h2>
            {intro && <p>{intro}</p>}
            {details && <div class="space-y-3">{details}</div>}
            {sourceNote && (
              <section class="space-y-2 border-t border-ink/25 pt-3">
                <h3 class="font-bold text-ink">Data notes</h3>
                <p>{sourceNote}</p>
              </section>
            )}
          </aside>
        </div>
      ) : (
        content
      )}
    </article>
  );
}
