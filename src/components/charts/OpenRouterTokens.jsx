import { useEffect, useRef, useState } from "preact/hooks";
import { axisBottom, axisLeft, scaleBand, scaleLinear, select, stack } from "d3";
import { Chart, ChartHint } from "@/components/Chart";
import dataset from "@/data/openrouter-tokens.json";
import { pointTooltip } from "./pointTooltip";

const providerById = new Map(dataset.providers.map((provider) => [provider.id, provider]));
const providerKeys = dataset.providers.map(({ id }) => id);
const shareTicks = [0, 25, 50, 75, 100];

export function OpenRouterTokens({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const viewport = useRef(null);
  const [width, setWidth] = useState(0);
  const [hidden, setHidden] = useState(() => new Set());

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(plot.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (width <= 80) return;

    const svg = select(plot.current);
    const height = 420;
    const left = 52;
    const right = width - 12;
    const top = 26;
    const baseline = height - 68;
    const months = dataset.series.map(({ month }) => month);
    const x = scaleBand(months, [left, right]).padding(0.2);
    const y = scaleLinear([0, 100], [baseline, top]);
    const visibleProviders = dataset.providers.filter(({ id }) => !hidden.has(id));
    const visibleKeys = visibleProviders.map(({ id }) => id);
    const monthly = dataset.series.map((record) => {
      const visibleTotal = visibleKeys.reduce((sum, key) => sum + record.shares[key], 0);
      return {
        month: record.month,
        shares: Object.fromEntries(
          visibleKeys.map((key) => [
            key,
            visibleTotal > 0 ? (record.shares[key] / visibleTotal) * 100 : 0,
          ]),
        ),
      };
    });
    const layers = stack()
      .keys(visibleKeys)
      .value((record, key) => record.shares[key])(monthly);

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .tickValues(shareTicks)
          .tickFormat((value) => `${value}%`)
          .tickSize(left - right)
          .tickPadding(6),
      )
      .call((axis) => axis.select(".domain").remove())
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.12));

    const visibleMonths = months.filter(
      (_, index) => width >= 500 || index % 2 === 0 || index === months.length - 1,
    );
    svg
      .append("g")
      .attr("transform", `translate(0,${baseline})`)
      .call(axisBottom(x).tickValues(visibleMonths).tickSizeOuter(0))
      .call((axis) =>
        axis
          .selectAll(".tick text")
          .attr("font-size", 10)
          .attr("transform", "rotate(-45)")
          .attr("text-anchor", "end")
          .attr("dx", "-0.35em")
          .attr("dy", "0.35em"),
      );

    svg
      .append("text")
      .attr("x", left)
      .attr("y", 14)
      .attr("fill", "currentColor")
      .attr("font-size", 12)
      .text("Share of total tokens (%)");
    svg
      .append("text")
      .attr("x", (left + right) / 2)
      .attr("y", height - 4)
      .attr("text-anchor", "middle")
      .attr("fill", "currentColor")
      .attr("font-size", 12)
      .text("Month");

    const tooltip = pointTooltip(svg, viewport.current, height);
    layers.forEach((layer) => {
      const provider = providerById.get(layer.key);
      svg
        .append("g")
        .attr("fill", provider.color)
        .selectAll("rect")
        .data(layer)
        .join("rect")
        .attr("x", (segment) => x(segment.data.month))
        .attr("width", x.bandwidth())
        .attr("y", (segment) => y(segment[1]))
        .attr("height", (segment) => Math.max(0, y(segment[0]) - y(segment[1])))
        .attr("tabindex", (segment) => (segment.data.shares[layer.key] > 0 ? 0 : null))
        .on("pointerenter focus", function (_, segment) {
          select(this).attr("stroke", "var(--color-ink)").attr("stroke-width", 1);
          tooltip.show(
            x(segment.data.month) + x.bandwidth() / 2,
            (y(segment[0]) + y(segment[1])) / 2,
            [
              `${provider.name} · ${segment.data.month}`,
              `${segment.data.shares[layer.key].toFixed(1)}% of tokens`,
            ],
          );
        })
        .on("pointerleave blur", function () {
          select(this).attr("stroke", null).attr("stroke-width", null);
          tooltip.hide();
        });
    });

    return () => svg.selectAll("*").remove();
  }, [width, hidden]);

  function toggle(id) {
    setHidden((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else if (next.size < providerKeys.length - 1) next.add(id);
      return next;
    });
  }

  return (
    <Chart
      detailed={detailed}
      id="openrouter-tokens"
      class={className}
      title={dataset.title}
      description="Share of tokens processed through OpenRouter, by model provider (%)."
      details={
        <>
          <p>
            OpenRouter routes requests across many model providers. The share of tokens each
            provider serves is a proxy for where developers and applications actually spend their
            inference workload.
          </p>
          <p>
            This is a 100% stacked bar chart: each month’s column is normalised to 100%, so it shows
            composition over time rather than overall traffic growth. The top 10 providers are shown
            separately; all remaining providers are grouped as Other.
          </p>
        </>
      }
      source={
        <>
          Source: OpenRouter (<a href="https://openrouter.ai/rankings">openrouter.ai/rankings</a>),
          as of <time dateTime={dataset.meta.as_of}>{dataset.meta.as_of}</time>. Licensed under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        </>
      }
      sourceNote={
        <>
          Data obtained from the{" "}
          <a href="https://openrouter.ai/docs/cookbook/administration/data-api">
            OpenRouter Data API
          </a>
          . {dataset.note} Response <code>meta</code>: <code>as_of</code> {dataset.meta.as_of},{" "}
          <code>version</code> {dataset.meta.version}, <code>start_date</code>{" "}
          {dataset.meta.start_date}, <code>end_date</code> {dataset.meta.end_date}.
        </>
      }
    >
      <div class="@container min-w-0">
        <div class="grid items-start gap-4 @min-[30rem]:grid-cols-[minmax(0,1fr)_8rem]">
          <div ref={viewport} class="min-w-0">
            <svg ref={plot} class="block w-full" height="420" />
          </div>
          <div class="space-y-2 text-xs text-ink-soft">
            <p class="font-bold text-ink">Provider</p>
            <ChartHint>Click to hide or show.</ChartHint>
            <div class="flex flex-wrap gap-1 @min-[30rem]:flex-col">
              {dataset.providers.map(({ id, name, color }) => (
                <button
                  key={id}
                  type="button"
                  disabled={!hidden.has(id) && hidden.size === providerKeys.length - 1}
                  onClick={() => toggle(id)}
                  class={`inline-flex cursor-pointer items-center gap-1.5 border border-ink/25 px-2 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 ${hidden.has(id) ? "opacity-45 line-through" : ""}`}
                >
                  <span class="size-2.5 shrink-0 rounded-xs" style={{ backgroundColor: color }} />
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Chart>
  );
}
