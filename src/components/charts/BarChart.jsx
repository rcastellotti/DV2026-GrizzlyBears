import { useEffect, useRef, useState } from "preact/hooks";
import { axisBottom, axisLeft, max, scaleBand, scaleLinear, select } from "d3";
import { Chart } from "@/components/Chart";

export function BarChart({
  id,
  class: className = "",
  detailed = false,
  title,
  description,
  data,
  categoryKey,
  valueKey,
  valueFormat = (value) => String(value),
  tickFormat = valueFormat,
  color = "var(--color-blue)",
  colorFor,
  source,
  sourceNote,
  details,
  caption,
  captionClass,
}) {
  const plotContainer = useRef(null);
  const svgRef = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = plotContainer.current;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const { width, height } = size;
    if (!width || !height) return;

    const svg = select(svgRef.current);
    const left = Math.min(72, Math.max(42, width * 0.13));
    const right = 12;
    const top = 24;
    const baseline = height - 34;
    const categories = data.map((datum) => datum[categoryKey]);
    const x = scaleBand(categories, [left, width - right]).padding(0.28);
    const y = scaleLinear(
      [0, max(data, (datum) => datum[valueKey]) ?? 1],
      [baseline, top],
    ).nice(5);

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(5)
          .tickFormat(tickFormat)
          .tickSize(left - (width - right))
          .tickPadding(6),
      )
      .call((axis) => axis.select(".domain").remove())
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.08));
    svg
      .append("g")
      .attr("transform", `translate(0,${baseline})`)
      .call(axisBottom(x).tickSizeOuter(0));

    svg
      .append("g")
      .selectAll("rect")
      .data(data, (datum) => datum[categoryKey])
      .join("rect")
      .attr("x", (datum) => x(datum[categoryKey]))
      .attr("width", x.bandwidth())
      .attr("y", (datum) => y(datum[valueKey]))
      .attr("height", (datum) => baseline - y(datum[valueKey]))
      .attr("fill", (datum, index) => (colorFor ? colorFor(datum, index) : color))
      .append("title")
      .text(
        (datum) =>
          `${datum.detail ? `${datum[categoryKey]} (${datum.detail})` : datum[categoryKey]} · ${valueFormat(datum[valueKey])}`,
      );

    if (x.bandwidth() >= 26) {
      svg
        .append("g")
        .selectAll("text")
        .data(data)
        .join("text")
        .attr("x", (datum) => x(datum[categoryKey]) + x.bandwidth() / 2)
        .attr("y", (datum) => y(datum[valueKey]) - 6)
        .attr("text-anchor", "middle")
        .attr("font-size", 10)
        .attr("fill", "var(--color-ink-soft)")
        .text((datum) => valueFormat(datum[valueKey]));
    }

    return () => svg.selectAll("*").remove();
  }, [size, data, categoryKey, valueKey, valueFormat, tickFormat, color, colorFor]);

  return (
    <Chart
      detailed={detailed}
      id={id}
      class={`h-full ${className}`}
      title={title}
      description={description}
      details={details}
      caption={caption}
      captionClass={captionClass}
      source={source}
      sourceNote={sourceNote}
    >
      <div ref={plotContainer} class="min-h-[20rem] flex-1">
        <svg ref={svgRef} class="block h-full w-full" />
      </div>
    </Chart>
  );
}
