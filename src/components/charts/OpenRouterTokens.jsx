import { useEffect, useRef, useState } from "preact/hooks";
import { axisBottom, axisLeft, scaleBand, scaleLinear, select, stack } from "d3";
import { Chart } from "@/components/Chart";
import dataset from "@/data/openrouter-tokens.json";

const providerById = new Map(dataset.providers.map((provider) => [provider.id, provider]));
const providerKeys = dataset.providers.map(({ id }) => id);
const shareTicks = [0, 25, 50, 75, 100];
const layers = stack()
  .keys(providerKeys)
  .value((record, key) => record.shares[key])(dataset.series);

export function OpenRouterTokens({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(plot.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (width <= 80) return;

    const svg = select(plot.current);
    const height = 360;
    const left = 46;
    const right = width - 12;
    const top = 18;
    const baseline = height - 46;
    const months = dataset.series.map(({ month }) => month);
    const x = scaleBand(months, [left, right]).padding(0.22);
    const y = scaleLinear([0, 100], [baseline, top]);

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
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.08));

    const visibleMonths = months.filter(
      (_, index) => width >= 560 || index % 2 === 0 || index === months.length - 1,
    );
    svg
      .append("g")
      .attr("transform", `translate(0,${baseline})`)
      .call(axisBottom(x).tickValues(visibleMonths).tickSizeOuter(0))
      .selectAll(".tick text")
      .attr("font-size", 10);

    layers.forEach((layer, index) => {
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
        .attr("height", (segment) => y(segment[0]) - y(segment[1]))
        .append("title")
        .text(
          (segment) =>
            `${segment.data.month} · ${provider.name} ${segment.data.shares[layer.key]}%`,
        );
    });

    return () => svg.selectAll("*").remove();
  }, [width]);

  return (
    <Chart
      detailed={detailed}
      id="openrouter-tokens"
      class={className}
      title="Where do OpenRouter tokens come from?"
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
            composition over time rather than overall traffic growth.
          </p>
        </>
      }
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={
        <>
          {dataset.providers.map(({ id, name, color }) => (
            <span key={id} class="inline-flex items-center gap-1.5">
              <span class="size-2.5 rounded-xs" style={{ backgroundColor: color }} />
              {name}
            </span>
          ))}
        </>
      }
      source="Illustrative placeholder data"
      sourceNote={dataset.note}
    >
      <svg ref={plot} class="block w-full" height="360" />
    </Chart>
  );
}
