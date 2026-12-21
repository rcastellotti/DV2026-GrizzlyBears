import { useEffect, useRef, useState } from "preact/hooks";
import { axisBottom, axisLeft, line, max, min, scaleLinear, scalePoint, select } from "d3";
import { Chart } from "@/components/Chart";
import dataset from "@/data/consumer-prices.json";

const series = [
  { key: "gpu", name: "GPU", color: "var(--color-oxide)" },
  { key: "memory", name: "Memory (DRAM)", color: "var(--color-blue)" },
];

export function ConsumerPrices({ class: className = "", detailed = false }) {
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
    const height = 340;
    const left = 54;
    const right = width - 16;
    const top = 22;
    const baseline = height - 42;
    const quarters = dataset.series.map(({ quarter }) => quarter);
    const allValues = dataset.series.flatMap((record) =>
      series.map(({ key }) => record[key]),
    );
    const low = min(allValues) ?? 0;
    const high = max(allValues) ?? 1;
    const x = scalePoint(quarters, [left + 12, right - 12]).padding(0);
    const y = scaleLinear([Math.floor(low / 10) * 10 - 10, high], [baseline, top]).nice(5);

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(5)
          .tickSize(left - right)
          .tickPadding(6),
      )
      .call((axis) => axis.select(".domain").remove())
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.08));
    svg
      .append("g")
      .attr("transform", `translate(0,${baseline})`)
      .call(
        axisBottom(x)
          .tickValues(
            quarters.filter(
              (_, index) => width >= 520 || index % 2 === 0 || index === quarters.length - 1,
            ),
          )
          .tickSizeOuter(0),
      )
      .selectAll(".tick text")
      .attr("font-size", 10);

    for (const { key, name, color } of series) {
      const drawLine = line()
        .x((record) => x(record.quarter))
        .y((record) => y(record[key]));
      svg
        .append("path")
        .datum(dataset.series)
        .attr("d", drawLine)
        .attr("fill", "none")
        .attr("stroke", color)
        .attr("stroke-width", 2.2);

      svg
        .append("g")
        .attr("fill", color)
        .selectAll("circle")
        .data(dataset.series)
        .join("circle")
        .attr("cx", (record) => x(record.quarter))
        .attr("cy", (record) => y(record[key]))
        .attr("r", 3)
        .append("title")
        .text((record) => `${name} · ${record.quarter} · ${record[key]} (index)`);
    }

    return () => svg.selectAll("*").remove();
  }, [width]);

  return (
    <Chart
      detailed={detailed}
      id="consumer-prices"
      class={className}
      title="Consumer prices for GPUs and memory"
      description="Index of retail GPU and memory prices, Q1 2024 = 100."
      details={
        <>
          <p>
            <strong>Fake placeholder visualization.</strong> The values are invented to reserve the
            layout for real GPU and DRAM retail price data.
          </p>
          <p>
            The intended sources are GPU price tracking (for example Keepa on Amazon listings) and
            DRAM contract or retail price series.
          </p>
        </>
      }
      captionClass="flex flex-wrap justify-center gap-x-5 gap-y-1"
      caption={
        <>
          {series.map(({ key, name, color }) => (
            <span key={key} class="inline-flex items-center gap-1.5">
              <span class="size-2.5 rounded-xs" style={{ backgroundColor: color }} />
              {name}
            </span>
          ))}
        </>
      }
      source="Fake placeholder data"
      sourceNote={dataset.note}
    >
      <svg ref={plot} class="block w-full" height="340" />
    </Chart>
  );
}
