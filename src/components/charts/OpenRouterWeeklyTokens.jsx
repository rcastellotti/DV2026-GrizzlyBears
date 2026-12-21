import { useEffect, useRef, useState } from "preact/hooks";
import { axisBottom, axisLeft, line, max, scaleLinear, select, utcFormat, utcParse } from "d3";
import { Chart } from "@/components/Chart";
import dataset from "@/data/openrouter-weekly-tokens.json";
import { pointTooltip } from "./pointTooltip";

const parseDate = utcParse("%Y-%m-%d");
const formatMonth = utcFormat("%b");
const formatDate = utcFormat("%-d %b %Y");
const colors = ["var(--color-steel)", "var(--color-blue)"];
const series = dataset.series.map((item) => ({
  ...item,
  points: item.points.map((point) => ({ ...point, date: parseDate(point.date) })),
}));
const currentPoints = series.at(-1).points;
const monthTicks = currentPoints
  .filter(
    (point, index) =>
      index === 0 || point.date.getUTCMonth() !== currentPoints[index - 1].date.getUTCMonth(),
  )
  .map((point) => point.week);
const maxWeek = max(series, (item) => max(item.points, (point) => point.week));

function formatTokens(value) {
  if (value >= 1e12) return `${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
  return `${Math.round(value)}`;
}

export function OpenRouterWeeklyTokens({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const viewport = useRef(null);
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
    const left = 50;
    const right = width - 12;
    const top = 14;
    const baseline = height - 34;
    const x = scaleLinear([0, maxWeek], [left, right]);
    const y = scaleLinear(
      [0, max(series, (item) => max(item.points, (point) => point.value))],
      [baseline, top],
    ).nice(5);

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(5, ".2s")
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
          .tickValues(width >= 420 ? monthTicks : monthTicks.filter((_, index) => index % 2 === 0))
          .tickFormat((week) => formatMonth(currentPoints[week].date))
          .tickSizeOuter(0),
      )
      .call((axis) => axis.selectAll(".tick text").attr("font-size", 10));

    const drawLine = line()
      .x((point) => x(point.week))
      .y((point) => y(point.value));

    series.forEach((item, index) => {
      const color = colors[index] ?? colors.at(-1);
      svg
        .append("path")
        .datum(item.points)
        .attr("d", drawLine)
        .attr("fill", "none")
        .attr("stroke", color)
        .attr("stroke-width", index === series.length - 1 ? 2.2 : 1.5)
        .attr("stroke-opacity", index === series.length - 1 ? 1 : 0.75);
    });

    const points = svg
      .append("g")
      .selectAll("g")
      .data(
        series.flatMap((item, index) =>
          item.points.map((point) => ({
            ...point,
            name: item.name,
            color: colors[index] ?? colors.at(-1),
            current: index === series.length - 1,
          })),
        ),
      )
      .join("g")
      .attr("transform", (point) => `translate(${x(point.week)},${y(point.value)})`)
      .attr("tabindex", 0);
    points
      .append("circle")
      .attr("r", 2)
      .attr("fill", (point) => point.color)
      .attr("fill-opacity", (point) => (point.current ? 0.55 : 0.3))
      .attr("pointer-events", "none");
    points.append("circle").attr("r", 8).attr("fill", "transparent");

    const tooltip = pointTooltip(svg, viewport.current, height);
    points
      .on("pointerenter focus", function (_, point) {
        select(this).select("circle").attr("r", 3.5).attr("fill-opacity", 1);
        tooltip.show(x(point.week), y(point.value), [
          `${point.name} · week of ${formatDate(point.date)}`,
          `${formatTokens(point.value)} tokens`,
        ]);
      })
      .on("pointerleave blur", function (_, point) {
        select(this)
          .select("circle")
          .attr("r", 2)
          .attr("fill-opacity", point.current ? 0.55 : 0.3);
        tooltip.hide();
      });

    return () => svg.selectAll("*").remove();
  }, [width]);

  return (
    <Chart
      detailed={detailed}
      id="openrouter-tokens-weekly"
      class={`h-full ${className}`}
      title="OpenRouter — Tokens per Week"
      description="Weekly tokens processed on OpenRouter: Dec 2025 – Nov 2026 compared with Dec 2024 – Nov 2025."
      details={
        <>
          <p>
            Token usage grew 25× year over year, from 127 trillion tokens to 3.13 quadrillion tokens
            between the two December–November periods.
          </p>
          <p>
            The two lines are aligned by week of the year. The current period starts at the week of
            1 December 2025 and ends at the week of 23 November 2026.
          </p>
        </>
      }
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={
        <>
          {series.map((item, index) => (
            <span key={item.key} class="inline-flex items-center gap-1.5">
              <span
                class="size-2.5 rounded-xs"
                style={{ backgroundColor: colors[index] ?? colors.at(-1) }}
              />
              {item.name}
            </span>
          ))}
        </>
      }
      source={
        <>
          {" "}
          <a href="https://openrouter.ai/state-of-ai/2026#fig-II.1">
            OpenRouter – State of AI 2026, Fig. II.1
          </a>{" "}
        </>
      }
      sourceNote={dataset.note}
    >
      <div ref={viewport} class="min-w-0">
        <svg ref={plot} class="block w-full" height="300" />
      </div>
    </Chart>
  );
}
