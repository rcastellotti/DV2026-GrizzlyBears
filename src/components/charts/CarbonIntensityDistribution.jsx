import { useEffect, useRef, useState } from "preact/hooks";
import {
  ascending,
  axisBottom,
  axisLeft,
  group,
  max,
  quantileSorted,
  scaleBand,
  scaleLinear,
  select,
} from "d3";
import dataset from "@/data/electricity-carbon-intensity.json";
import { Chart, ChartHint } from "@/components/Chart";
import { pointTooltip } from "./pointTooltip";

const continents = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"];
const colors = ["#a35c36", "#376f93", "#438363", "#815b98", "#ad5065", "#9b7428"];
const groups = group(dataset.countries, (country) => country.continent);
const summaries = continents.map((continent) => {
  const countries = groups.get(continent);
  const values = countries.map((country) => country.intensityGco2ePerKwh).sort(ascending);
  const q1 = quantileSorted(values, 0.25);
  const median = quantileSorted(values, 0.5);
  const q3 = quantileSorted(values, 0.75);
  const iqr = q3 - q1;
  const withinWhiskers = values.filter(
    (value) => value >= q1 - 1.5 * iqr && value <= q3 + 1.5 * iqr,
  );
  return {
    continent,
    countries,
    q1,
    median,
    q3,
    low: withinWhiskers[0],
    high: withinWhiskers.at(-1),
  };
});

// Stable jitter keeps each country's horizontal position unchanged on resize.
function jitter(country) {
  let hash = 0;
  for (const character of country) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return (hash % 1000) / 999 - 0.5;
}

export function CarbonIntensityDistribution({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const scrollArea = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(plot.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;
    const svg = select(plot.current);
    const height = 440;
    const left = 60;
    const right = width - 12;
    const baseline = height - 58;
    const x = scaleBand(continents, [left, right]).padding(0.25);
    const y = scaleLinear(
      [0, max(dataset.countries, (country) => country.intensityGco2ePerKwh)],
      [baseline, 28],
    ).nice(6);
    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(6)
          .tickSize(left - right)
          .tickPadding(6),
      )
      .call((axis) => axis.select(".domain").remove())
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.1));
    svg
      .append("text")
      .attr("x", left)
      .attr("y", 14)
      .attr("fill", "currentColor")
      .attr("font-size", 12)
      .text("gCO₂e/kWh");
    svg
      .append("g")
      .attr("transform", `translate(0,${baseline})`)
      .call(axisBottom(x).tickSizeOuter(0))
      .selectAll(".tick text")
      .text(null)
      .each(function (continent) {
        const label = select(this).attr("font-size", 12);
        continent.split(" ").forEach((word, index) => {
          label
            .append("tspan")
            .attr("x", 0)
            .attr("dy", index ? "1.1em" : "0.7em")
            .text(word);
        });
        label
          .append("tspan")
          .attr("x", 0)
          .attr("dy", "1.2em")
          .attr("fill", "var(--color-graphite)")
          .text(`n=${groups.get(continent).length}`);
      });

    summaries.forEach(({ continent, countries, q1, median, q3, low, high }, index) => {
      const center = x(continent) + x.bandwidth() / 2;
      const halfBox = x.bandwidth() * 0.27;
      const box = svg.append("g").attr("stroke", colors[index]);
      box
        .append("line")
        .attr("x1", center)
        .attr("x2", center)
        .attr("y1", y(low))
        .attr("y2", y(high));
      for (const value of [low, high]) {
        box
          .append("line")
          .attr("x1", center - halfBox / 2)
          .attr("x2", center + halfBox / 2)
          .attr("y1", y(value))
          .attr("y2", y(value));
      }
      box
        .append("rect")
        .attr("x", center - halfBox)
        .attr("width", halfBox * 2)
        .attr("y", y(q3))
        .attr("height", y(q1) - y(q3))
        .attr("fill", colors[index])
        .attr("fill-opacity", 0.12)
        .attr("stroke-width", 1.5)
        .append("title")
        .text(
          `${continent}: median ${median.toFixed(1)}, middle 50% ${q1.toFixed(1)}–${q3.toFixed(1)} gCO₂e/kWh`,
        );
      const points = box
        .selectAll("g.country-point")
        .data(countries)
        .join("g")
        .attr("class", "country-point")
        .attr(
          "transform",
          ({ country, intensityGco2ePerKwh }) =>
            `translate(${center + jitter(country) * x.bandwidth() * 0.85},${y(intensityGco2ePerKwh)})`,
        )
        .attr("tabindex", 0)
        .on("pointerenter focus", function (_, country) {
          select(this).select("circle").attr("r", 6).attr("fill-opacity", 1);
          const pointX = center + jitter(country.country) * x.bandwidth() * 0.85;
          const pointY = y(country.intensityGco2ePerKwh);
          tooltip.show(pointX, pointY, [
            country.country,
            `${country.intensityGco2ePerKwh.toFixed(1)} gCO₂e/kWh`,
          ]);
        })
        .on("pointerleave blur", function () {
          select(this).select("circle").attr("r", 3.5).attr("fill-opacity", 0.65);
          tooltip.hide();
        });
      points
        .append("circle")
        .attr("r", 3.5)
        .attr("fill", colors[index])
        .attr("fill-opacity", 0.65)
        .attr("stroke", "var(--color-paper)")
        .attr("stroke-width", 0.6)
        .attr("pointer-events", "none");
      points.append("circle").attr("r", 7).attr("fill", "transparent").attr("stroke", "none");
      box
        .append("line")
        .attr("x1", center - halfBox)
        .attr("x2", center + halfBox)
        .attr("y1", y(median))
        .attr("y2", y(median))
        .attr("stroke-width", 3)
        .attr("pointer-events", "none");
    });
    const tooltip = pointTooltip(svg, scrollArea.current, height);
    return () => svg.selectAll("*").remove();
  }, [width]);

  return (
    <Chart
      id="electricity-carbon-intensity"
      detailed={detailed}
      class={className}
      title="How carbon-intensive is electricity around the world?"
      description={`Distribution across ${dataset.countries.length} countries and economies in ${dataset.year}, grouped by continent. The label n shows how many are included for each continent.`}
      details={
        <>
          <p>
            Each dot is one country or economy. Line up the countries in a continent from lowest to
            highest carbon intensity, and the box covers the middle half. The height of the box is
            the interquartile range (IQR). A taller box means those countries’ values are more
            spread out. The thick line marks the median.
          </p>
          <p>
            The whiskers reach the furthest points within 1.5 times the IQR of either edge of the
            box. Points beyond the whiskers are still shown.{" "}
            <a
              class="underline underline-offset-2"
              href="https://en.wikipedia.org/wiki/Box_plot#Elements"
            >
              More information around boxplots on Wikipedia
            </a>
            .
          </p>
          <p class="text-graphite">
            Countries have equal weight. Horizontal jitter separates dots and simply serves as a way
            to allow to hover on dots. National generation averages do not measure individual data
            centres.
          </p>
        </>
      }
      caption={<ChartHint>Hover over or focus a dot to inspect a country.</ChartHint>}
      source={
        <>
          {" "}
          <a href="https://ember-energy.org/data/yearly-electricity-data/">
            Ember – Yearly Electricity Data
          </a>{" "}
        </>
      }
      sourceNote="2024 is the latest year in the downloaded file with broad coverage across continents. Regional aggregates and missing intensity values are excluded."
    >
      <div ref={scrollArea} class="overflow-x-auto" tabIndex={0}>
        <svg ref={plot} class="block w-full min-w-[620px]" height="440" />
      </div>
    </Chart>
  );
}
