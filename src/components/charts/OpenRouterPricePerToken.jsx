import { useEffect, useRef, useState } from "preact/hooks";
import {
  area,
  axisBottom,
  axisLeft,
  extent,
  line,
  max,
  scaleLinear,
  scaleUtc,
  select,
  utcFormat,
  utcParse,
} from "d3";
import { Chart } from "@/components/Chart";
import dataset from "@/data/openrouter-price-per-token.json";

const parseDate = utcParse("%Y-%m-%d");
const formatDate = utcFormat("%-d %b %Y");
const color = "var(--color-oxide)";
const series = dataset.series.map((item) => ({
  ...item,
  points: item.points.map((point) => ({ ...point, date: parseDate(point.date) })),
}));
const points = series[0].points;
const dates = extent(points, (point) => point.date);
const first = points[0];
const last = points.at(-1);
const decline = Math.round((1 - last.value / first.value) * 100);

export function OpenRouterPricePerToken({ class: className = "", detailed = false }) {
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
    const height = 300;
    const left = 46;
    const right = width - 12;
    const top = 14;
    const baseline = height - 34;
    const x = scaleUtc(dates, [left, right]);
    const y = scaleLinear([0, max(points, (point) => point.value)], [baseline, top]).nice(5);

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(5)
          .tickFormat((value) => `$${value.toFixed(2)}`)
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
          .ticks(width < 420 ? 3 : 6, "%b")
          .tickSizeOuter(0),
      )
      .call((axis) => axis.selectAll(".tick text").attr("font-size", 10));
    svg
      .append("text")
      .attr("x", left)
      .attr("y", 11)
      .attr("font-size", 11)
      .attr("fill", "var(--color-ink-soft)")
      .text("USD per 1M tokens");

    svg
      .append("path")
      .datum(points)
      .attr(
        "d",
        area()
          .x((point) => x(point.date))
          .y0(baseline)
          .y1((point) => y(point.value)),
      )
      .attr("fill", color)
      .attr("fill-opacity", 0.14);
    svg
      .append("path")
      .datum(points)
      .attr(
        "d",
        line()
          .x((point) => x(point.date))
          .y((point) => y(point.value)),
      )
      .attr("fill", "none")
      .attr("stroke", color)
      .attr("stroke-width", 2.2);
    svg
      .append("g")
      .attr("fill", color)
      .selectAll("circle")
      .data(points)
      .join("circle")
      .attr("cx", (point) => x(point.date))
      .attr("cy", (point) => y(point.value))
      .attr("r", 2.2)
      .attr("fill-opacity", 0.55)
      .append("title")
      .text(
        (point) => `Week of ${formatDate(point.date)} · $${point.value.toFixed(2)} per 1M tokens`,
      );

    return () => svg.selectAll("*").remove();
  }, [width]);

  return (
    <Chart
      detailed={detailed}
      id="openrouter-price-per-token"
      class={`h-full ${className}`}
      title="Price per million tokens"
      description={`Blended price per 1M paid tokens, Jan–Nov 2026 (USD). Weekly spend per 1M paid tokens fell ${decline}%, from $${first.value.toFixed(2)} to $${last.value.toFixed(2)}.`}
      details={
        <>
          <p>
            The blended price is weekly spend divided by paid tokens. It hovered between roughly
            $0.60 and $0.80 through spring, broke sharply lower in mid-summer, and ended November
            at about $0.14 per million tokens.
          </p>
          <p>
            Paid usage only: free models, bring-your-own-key traffic, resellers and internal
            accounts are excluded.
          </p>
        </>
      }
      source={
        <>
          {" "}
          <a href="https://openrouter.ai/state-of-ai/2026#fig-V.1">
            OpenRouter – State of AI 2026, Fig. V.1
          </a>{" "}
        </>
      }
      sourceNote={dataset.note}
    >
      <svg ref={plot} class="block w-full" height="300" />
    </Chart>
  );
}
