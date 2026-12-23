import { useEffect, useRef, useState } from "preact/hooks";
import { axisBottom, axisLeft, max, scaleBand, scaleLinear, select } from "d3";
import { Chart } from "@/components/Chart";
import { pointTooltip } from "./pointTooltip";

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
  marker,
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
    const y = scaleLinear([0, max(data, (datum) => datum[valueKey]) ?? 1], [baseline, top]).nice(5);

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
    const tickStep = Math.max(1, Math.ceil(34 / x.step()));
    const visibleTicks = categories.filter(
      (_, index) => (categories.length - 1 - index) % tickStep === 0,
    );
    svg
      .append("g")
      .attr("transform", `translate(0,${baseline})`)
      .call(axisBottom(x).tickValues(visibleTicks).tickSizeOuter(0));

    const tooltip = pointTooltip(svg, plotContainer.current, height);
    const bars = svg
      .append("g")
      .selectAll("rect")
      .data(data, (datum) => datum[categoryKey])
      .join("rect")
      .attr("x", (datum) => x(datum[categoryKey]))
      .attr("width", x.bandwidth())
      .attr("y", (datum) => y(datum[valueKey]))
      .attr("height", (datum) => baseline - y(datum[valueKey]))
      .attr("fill", (datum, index) => (colorFor ? colorFor(datum, index) : color))
      .attr("tabindex", 0);

    bars
      .on("pointerenter focus", function (_, datum) {
        select(this).attr("stroke", "var(--color-ink)").attr("stroke-width", 1);
        const label = datum.detail
          ? `${datum[categoryKey]} (${datum.detail})`
          : `${datum[categoryKey]}`;
        tooltip.show(x(datum[categoryKey]) + x.bandwidth() / 2, y(datum[valueKey]), [
          label,
          valueFormat(datum[valueKey]),
        ]);
      })
      .on("pointerleave blur", function () {
        select(this).attr("stroke", null).attr("stroke-width", null);
        tooltip.hide();
      });

    if (marker && x(marker.category) !== undefined) {
      const markerX = x(marker.category) - (x.step() - x.bandwidth()) / 2;
      const markerGroup = svg.append("g").attr("pointer-events", "none");
      markerGroup
        .append("line")
        .attr("x1", markerX)
        .attr("x2", markerX)
        .attr("y1", top)
        .attr("y2", baseline)
        .attr("stroke", "var(--color-graphite)")
        .attr("stroke-width", 1.5)
        .attr("stroke-dasharray", "3 4");
      markerGroup
        .append("text")
        .attr("transform", `translate(${markerX - 5},${(top + baseline) / 2}) rotate(-90)`)
        .attr("text-anchor", "middle")
        .attr("font-size", 10)
        .attr("font-weight", 700)
        .attr("fill", "var(--color-ink-soft)")
        .text(marker.label);
    }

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
  }, [size, data, categoryKey, valueKey, valueFormat, tickFormat, color, colorFor, marker]);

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
