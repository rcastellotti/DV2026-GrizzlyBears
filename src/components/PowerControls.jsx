import { usePower } from "@/components/PowerProvider";
import { CONTINENT_COLORS, CONTINENT_META, YEARS, Y_MAX, Y_MIN } from "@/lib/power";

const buttonBase =
  "border border-ink px-2.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue";
const chipBase =
  "inline-flex items-center gap-1.5 border px-2 py-1 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue";

const toggleClass = (active) =>
  `${buttonBase} ${active ? "bg-ink text-paper" : "bg-paper text-ink-soft hover:bg-desk hover:text-ink"}`;

const chipClass = (active) =>
  `${chipBase} ${
    active
      ? "border-ink bg-ink text-paper"
      : "border-ink/25 bg-paper text-ink-soft hover:border-ink hover:text-ink"
  }`;

const labelClass = "mb-1 block text-[10px] font-bold tracking-[0.12em] text-graphite uppercase";

const rangeClass = [
  "power-range mt-[7px] mb-[2px] block h-[5px] w-full cursor-pointer appearance-none rounded-full [outline:none]",
  "bg-[linear-gradient(to_right,var(--color-ink)_0%,var(--color-ink)_var(--pct,50%),var(--color-silver)_var(--pct,50%),var(--color-silver)_100%)] shadow-[inset_0_0_0_1px_rgba(24,24,24,0.12)]",
  "focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-blue",
  "[&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-ink [&::-webkit-slider-thumb]:bg-amber",
  "[&::-webkit-slider-thumb]:shadow-[0_0_0_3px_rgba(205,169,89,0.32)] [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:transition-[box-shadow,transform] [&::-webkit-slider-thumb]:duration-150 [&::-webkit-slider-thumb]:ease-[ease]",
  "[&::-webkit-slider-thumb:hover]:shadow-[0_0_0_5px_rgba(205,169,89,0.32)] [&::-webkit-slider-thumb:active]:scale-[1.06] [&::-webkit-slider-thumb:active]:cursor-grabbing",
  "[&::-moz-range-thumb]:size-[13px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-ink [&::-moz-range-thumb]:bg-amber",
  "[&::-moz-range-thumb]:shadow-[0_0_0_3px_rgba(205,169,89,0.32)] [&::-moz-range-thumb]:cursor-grab",
].join(" ");

export function PowerControls() {
  const {
    year,
    metric,
    continent,
    playing,
    setYear,
    setMetric,
    selectContinent,
    togglePlayback,
  } = usePower();

  const percent = ((year - Y_MIN) / (Y_MAX - Y_MIN)) * 100;

  return (
    <section
      class="sticky top-0 z-30 border border-ink bg-paper p-4 shadow-[4px_4px_0_rgba(24,24,24,0.12)]"
      aria-label="Dashboard controls"
    >
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-end gap-x-8 gap-y-4">
          <div class="min-w-[230px] flex-1">
            <div class="flex items-center gap-3">
              <button
                id="play-btn"
                type="button"
                onClick={togglePlayback}
                class="flex size-9 shrink-0 items-center justify-center border border-ink bg-ink text-paper transition-colors hover:bg-graphite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                aria-label={playing ? "Pause years" : "Play years"}
                aria-pressed={playing}
              >
                {playing ? (
                  <svg viewBox="0 0 24 24" class="size-4" aria-hidden="true">
                    <path d="M7 5h3.6v14H7V5Zm6.4 0H17v14h-3.6V5Z" fill="currentColor" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" class="size-4" aria-hidden="true">
                    <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
                  </svg>
                )}
              </button>
              <div class="min-w-0 flex-1">
                <div class="flex items-baseline justify-between gap-3">
                  <span class="text-[10px] font-bold tracking-[0.12em] text-graphite uppercase">
                    Year
                  </span>
                  <span id="year-value" class="text-lg leading-none font-bold tabular-nums">
                    {year}
                  </span>
                </div>
                <input
                  id="year-slider"
                  type="range"
                  min={Y_MIN}
                  max={Y_MAX}
                  step="1"
                  value={year}
                  onInput={(event) => setYear(event.currentTarget.value)}
                  class={rangeClass}
                  style={{ "--pct": `${percent}%` }}
                  aria-label="Year"
                  aria-valuetext={String(year)}
                />
                <div class="mt-1 flex justify-between text-[10px] text-graphite tabular-nums">
                  {YEARS.map((tickYear) => (
                    <span key={tickYear}>{tickYear}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div>
            <span class={labelClass}>Map &amp; ranking metric</span>
            <div
              id="metric-toggle"
              class="inline-flex"
              role="group"
              aria-label="Map and ranking metric"
            >
              <button
                type="button"
                data-metric="generation"
                aria-pressed={metric === "generation"}
                onClick={() => setMetric("generation")}
                class={`${toggleClass(metric === "generation")} -mr-px`}
              >
                Production
              </button>
              <button
                type="button"
                data-metric="demand"
                aria-pressed={metric === "demand"}
                onClick={() => setMetric("demand")}
                class={toggleClass(metric === "demand")}
              >
                Demand
              </button>
            </div>
          </div>
        </div>

        <div class="border-t border-dashed border-steel pt-3">
          <span class={labelClass}>Continent filter</span>
          <div
            id="continent-legend"
            class="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Continent filter"
          >
            <button
              type="button"
              data-continent=""
              class={`chip chip-all ${chipClass(continent === null)}`}
              aria-pressed={continent === null}
              onClick={() => selectContinent(null)}
            >
              All continents
            </button>
            {CONTINENT_META.map(({ name }) => {
              const active = continent === name;
              return (
                <button
                  key={name}
                  type="button"
                  data-continent={name}
                  class={`chip ${chipClass(active)}`}
                  aria-pressed={active}
                  onClick={() => selectContinent(name)}
                >
                  <span
                    class="inline-block size-2 shrink-0"
                    style={{ backgroundColor: CONTINENT_COLORS[name] }}
                    aria-hidden="true"
                  />
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
