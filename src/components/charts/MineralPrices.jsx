import { useEffect, useRef, useState } from "preact/hooks";
import {
  axisBottom,
  axisLeft,
  extent,
  line,
  scaleLinear,
  scaleUtc,
  schemeTableau10,
  select,
  symbol,
  symbolAsterisk,
  symbolPlus,
  symbolTimes,
  symbolsFill,
  utcFormat,
  utcParse,
} from "d3";
import { Chart, ChartHint } from "@/components/Chart";
import dataset from "@/data/mineral-prices.json";
import { pointTooltip } from "./pointTooltip";

const parseMonth = utcParse("%Y-%m");
const formatMonth = utcFormat("%B %Y");
const formatTick = utcFormat("%b %y");
const formatPrice = new Intl.NumberFormat("en-US");
const pinkSheetEditions = [
  [
    "December 2025",
    "18675f1d1639c7a34d463f59263ba0a2-0050012025/related/CMO-Pink-Sheet-December-2025.pdf",
  ],
  [
    "February 2026",
    "74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/original/CMO-Pink-Sheet-February-2026.pdf",
  ],
  [
    "March 2026",
    "74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-March-2026.pdf",
  ],
  ["May 2026", "74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-May-2026.pdf"],
  ["July 2026", "74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-July-2026.pdf"],
  [
    "October 2026",
    "74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf",
  ],
];
const observations = dataset.observations.map((observation) => ({
  ...observation,
  date: parseMonth(observation.month),
}));
const dates = extent(observations, ({ date }) => date);
const markerTypes = [...symbolsFill, symbolPlus, symbolTimes, symbolAsterisk];
const series = dataset.commodities.map(({ id, name, unit }, index) => {
  const baseline = observations[0].prices[id];
  const color = schemeTableau10[index];
  const marker = {
    d: symbol(markerTypes[index], 36)(),
    fill: index < symbolsFill.length ? color : "none",
    stroke: color,
  };
  return {
    name,
    color,
    marker,
    points: observations.map(({ date, prices }) => ({
      date,
      price: prices[id],
      indexedPrice: (prices[id] / baseline) * 100,
      name,
      unit,
      marker,
    })),
  };
});
const allPoints = series.flatMap(({ points }) => points);
const [low, high] = extent(allPoints, ({ indexedPrice }) => indexedPrice);
const height = 340;

export function MineralPrices({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const viewport = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(plot.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (width <= 100) return;
    const svg = select(plot.current).attr("viewBox", `0 0 ${width} ${height}`);
    const left = 62;
    const right = width - 32;
    const bottom = height - 33;
    const padding = (high - low) * 0.1;
    const x = scaleUtc(dates, [left, right]);
    const y = scaleLinear([low - padding, high + padding], [bottom, 28]).nice(5);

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
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.1));
    svg
      .append("g")
      .attr("transform", `translate(0,${bottom})`)
      .call(
        axisBottom(x)
          .ticks(width < 450 ? 3 : 6)
          .tickFormat(formatTick)
          .tickSizeOuter(0),
      );
    svg
      .append("text")
      .attr("x", left)
      .attr("y", 13)
      .attr("fill", "currentColor")
      .attr("font-size", 12)
      .text(`Price index (${formatMonth(dates[0])} = 100)`);

    const priceLine = line()
      .x(({ date }) => x(date))
      .y(({ indexedPrice }) => y(indexedPrice));
    svg
      .append("g")
      .selectAll("path")
      .data(series)
      .join("path")
      .attr("d", ({ points }) => priceLine(points))
      .attr("fill", "none")
      .attr("stroke", ({ color }) => color)
      .attr("stroke-width", 2);

    const points = svg
      .append("g")
      .selectAll("g")
      .data(allPoints)
      .join("g")
      .attr("transform", ({ date, indexedPrice }) => `translate(${x(date)},${y(indexedPrice)})`)
      .attr("tabindex", 0);
    points.append("circle").attr("r", 7).attr("fill", "transparent");
    points
      .append("path")
      .attr("d", ({ marker }) => marker.d)
      .attr("fill", ({ marker }) => marker.fill)
      .attr("stroke", ({ marker }) => marker.stroke)
      .attr("pointer-events", "none");
    const tooltip = pointTooltip(svg, viewport.current, height);
    points
      .on("pointerenter focus", function (_, { date, indexedPrice, name, price, unit }) {
        select(this).select("path").attr("transform", "scale(1.5)");
        tooltip.show(x(date), y(indexedPrice), [
          `${name} · ${formatMonth(date)}`,
          `$${formatPrice.format(price)} per ${unit}`,
        ]);
      })
      .on("pointerleave blur", function () {
        select(this).select("path").attr("transform", null);
        tooltip.hide();
      });

    return () => svg.selectAll("*").remove();
  }, [width]);

  return (
    <Chart
      id="mineral-prices"
      class={className}
      detailed={detailed}
      title="Monthly prices for selected metals and minerals"
      description={`Monthly benchmark prices from ${formatMonth(dates[0])} to ${formatMonth(dates[1])}.`}
      caption={<ChartHint>Hover over or focus a marker to see its price.</ChartHint>}
      details={
        <p>
          Each commodity starts at 100 in {formatMonth(dates[0])}. An index of 120 means the price
          has risen 20%.
        </p>
      }
      source={
        <a href="https://www.worldbank.org/en/research/commodity-markets">
          World Bank Commodity Price Data (The Pink Sheet)
        </a>
      }
      sourceNote={
        <>
          Pink Sheet editions used ·{" "}
          {pinkSheetEditions.map(([edition, path], index) => (
            <span key={edition}>
              {index > 0 && " · "}
              <a href={`https://thedocs.worldbank.org/en/doc/${path}`}>{edition}</a>
            </span>
          ))}
        </>
      }
    >
      <div class="@container min-w-0">
        <div class="grid items-start gap-4 @min-[30rem]:grid-cols-[minmax(0,1fr)_8rem]">
          <div ref={viewport} class="min-w-0">
            <svg ref={plot} class="block w-full" height={height} />
          </div>
          <ul class="flex flex-wrap gap-x-4 gap-y-2 text-xs @min-[30rem]:flex-col @min-[30rem]:pt-6">
            {series.map(({ name, color, marker }) => (
              <li key={name} class="inline-flex items-center gap-1.5">
                <svg width="20" height="14" viewBox="-10 -7 20 14">
                  <path d="M-10 0H10" stroke={color} stroke-width="2" />
                  <path {...marker} />
                </svg>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Chart>
  );
}
