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
const formatPriceChange = new Intl.NumberFormat("en-US", {
  style: "percent",
  signDisplay: "exceptZero",
  maximumFractionDigits: 6,
});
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
    id,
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
const defaultVisibleIds = ["copper", "aluminum", "gold", "silver", "tin", "nickel", "platinum"];
const height = 340;

export function MineralPrices({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const viewport = useRef(null);
  const [width, setWidth] = useState(0);
  const [visibleIds, setVisibleIds] = useState(() => new Set(defaultVisibleIds));

  function toggleSeries(id) {
    setVisibleIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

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
    const visibleSeries = series.filter(({ id }) => visibleIds.has(id));
    const visiblePoints = visibleSeries.flatMap(({ points }) => points);
    const [low, high] = extent(
      visiblePoints.length ? visiblePoints : allPoints,
      ({ indexedPrice }) => indexedPrice,
    );
    const padding = (high - low) * 0.1;
    const x = scaleUtc(dates, [left, right]);
    const y = scaleLinear([low - padding, high + padding], [bottom, 28]).nice(5);

    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(5)
          .tickFormat((index) => formatPriceChange.format((index - 100) / 100))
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
      .text(`Price change since ${formatMonth(dates[0])}`);

    const priceLine = line()
      .x(({ date }) => x(date))
      .y(({ indexedPrice }) => y(indexedPrice));
    svg
      .append("g")
      .selectAll("path")
      .data(visibleSeries)
      .join("path")
      .attr("d", ({ points }) => priceLine(points))
      .attr("fill", "none")
      .attr("stroke", ({ color }) => color)
      .attr("stroke-width", 2);

    const points = svg
      .append("g")
      .selectAll("g")
      .data(visiblePoints)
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
  }, [width, visibleIds]);

  return (
    <Chart
      id="mineral-prices"
      class={className}
      detailed={detailed}
      title="Prices changes for selected metals and minerals"
      description={`Monthly benchmark prices from ${formatMonth(dates[0])} to ${formatMonth(dates[1])}.`}
      caption={
        <ChartHint>
          By default, the chart shows metals used in chips and electronic components. 
          Select a legend item to show or hide its series. Hover over or focus a marker to see its price.
        </ChartHint>
      }
      details={
        <>
          <p>
            Each commodity’s price is compared with its price in {formatMonth(dates[0])}.
          </p>
          <p>
            These metals and minerals are used in semiconductor manufacturing, data center infrastructure 
            and electricity generation and transmission, among many other industries.
          </p>
          <p>
            Copper and aluminum are widely used across all these areas.
            Gold, silver, tin, nickel and platinum are used in chips and electronic components.
            Iron ore and zinc support data center infrastructure.
            Lead, nickel and silver are used in energy systems.
          </p>
          <p>
            Over the period analyzed, tin, silver and copper recorded the largest price increases.
            Silver and platinum were the most volatile, peaking in January before falling.
            Lead and iron ore remained relatively stable and ended slightly lower.
          </p>
        </>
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
            {series.map(({ id, name, color, marker }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={visibleIds.has(id)}
                  onClick={() => toggleSeries(id)}
                  class="inline-flex cursor-pointer items-center gap-1.5 aria-[pressed=false]:opacity-60 aria-[pressed=false]:line-through"
                >
                  <svg aria-hidden="true" width="20" height="14" viewBox="-10 -7 20 14">
                    <path d="M-10 0H10" stroke={color} stroke-width="2" />
                    <path {...marker} />
                  </svg>
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Chart>
  );
}
