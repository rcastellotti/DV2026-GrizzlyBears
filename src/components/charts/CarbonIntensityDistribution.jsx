import { useEffect, useRef, useState } from "preact/hooks";
import { ascending, axisBottom, axisLeft, group, max, quantileSorted, scaleBand, scaleLinear, select } from "d3";
import dataset from "@/data/electricity-carbon-intensity.json";
import { Chart, ChartHint } from "@/components/Chart";

const continents = ["Africa", "Asia", "Europe", "North America", "Oceania", "South America"];
const colors = ["#a35c36", "#376f93", "#438363", "#815b98", "#9b7428", "#ad5065"];
const groups = group(dataset.countries, (country) => country.continent);
const summaries = continents.map((continent) => {
  const countries = groups.get(continent);
  const values = countries.map((country) => country.intensityGco2ePerKwh).sort(ascending);
  const q1 = quantileSorted(values, 0.25);
  const median = quantileSorted(values, 0.5);
  const q3 = quantileSorted(values, 0.75);
  const iqr = q3 - q1;
  const withinWhiskers = values.filter((value) => value >= q1 - 1.5 * iqr && value <= q3 + 1.5 * iqr);
  return { continent, countries, q1, median, q3, low: withinWhiskers[0], high: withinWhiskers.at(-1) };
});

// Stable jitter keeps each country's horizontal position unchanged on resize.
function jitter(country) {
  let hash = 0;
  for (const character of country) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return (hash % 1000) / 999 - 0.5;
}

export function CarbonIntensityDistribution({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState(null);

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
    const y = scaleLinear([0, max(dataset.countries, (country) => country.intensityGco2ePerKwh)], [baseline, 28]).nice(6);
    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg.append("g").attr("transform", `translate(${left},0)`)
      .call(axisLeft(y).ticks(6).tickSize(left - right).tickPadding(6))
      .call((axis) => axis.select(".domain").remove())
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.1));
    svg.append("text").attr("x", left).attr("y", 14)
      .attr("fill", "currentColor").attr("font-size", 12).text("gCO₂e/kWh");
    svg.append("g").attr("transform", `translate(0,${baseline})`)
      .call(axisBottom(x).tickSizeOuter(0))
      .selectAll(".tick text").text(null)
      .each(function (continent) {
        const label = select(this).attr("font-size", 12);
        continent.split(" ").forEach((word, index) => {
          label.append("tspan").attr("x", 0).attr("dy", index ? "1.1em" : "0.7em").text(word);
        });
        label.append("tspan").attr("x", 0).attr("dy", "1.2em")
          .attr("fill", "var(--color-graphite)").text(`n=${groups.get(continent).length}`);
      });

    summaries.forEach(({ continent, countries, q1, median, q3, low, high }, index) => {
      const center = x(continent) + x.bandwidth() / 2;
      const halfBox = x.bandwidth() * 0.27;
      const box = svg.append("g").attr("stroke", colors[index]);
      box.append("line").attr("x1", center).attr("x2", center)
        .attr("y1", y(low)).attr("y2", y(high));
      for (const value of [low, high]) {
        box.append("line").attr("x1", center - halfBox / 2).attr("x2", center + halfBox / 2)
          .attr("y1", y(value)).attr("y2", y(value));
      }
      box.append("rect").attr("x", center - halfBox).attr("width", halfBox * 2)
        .attr("y", y(q3)).attr("height", y(q1) - y(q3))
        .attr("fill", colors[index]).attr("fill-opacity", 0.12).attr("stroke-width", 1.5)
        .append("title").text(`${continent}: median ${median.toFixed(1)}, middle 50% ${q1.toFixed(1)}–${q3.toFixed(1)} gCO₂e/kWh`);
      box.selectAll("circle").data(countries).join("circle")
        .attr("cx", ({ country }) => center + jitter(country) * x.bandwidth() * 0.85)
        .attr("cy", ({ intensityGco2ePerKwh }) => y(intensityGco2ePerKwh))
        .attr("r", 3.5).attr("fill", colors[index]).attr("fill-opacity", 0.65)
        .attr("stroke", "var(--color-paper)").attr("stroke-width", 0.6)
        .attr("tabindex", 0)
        .attr("aria-label", ({ country, intensityGco2ePerKwh }) => `${country}: ${intensityGco2ePerKwh.toFixed(1)} gCO₂e/kWh`)
        .on("pointerenter focus", function (event, country) {
          select(this).attr("r", 6).attr("fill-opacity", 1);
          setSelected(country);
        })
        .on("pointerleave blur", function () {
          select(this).attr("r", 3.5).attr("fill-opacity", 0.65);
          setSelected(null);
        });
      box.append("line").attr("x1", center - halfBox).attr("x2", center + halfBox)
        .attr("y1", y(median)).attr("y2", y(median)).attr("stroke-width", 3)
        .attr("pointer-events", "none");
    });
    return () => svg.selectAll("*").remove();
  }, [width]);

  return (
    <Chart
      id="electricity-carbon-intensity"
      title="Electricity carbon intensity"
      detailed={detailed}
      class={className}
      heading="How carbon-intensive is electricity around the world?"
      description={`Distribution across ${dataset.countries.length} countries and economies in ${dataset.year}, grouped by continent.`}
      details={
        <>
          <p>Each dot is one country or economy. Boxes show the middle 50%; thick lines mark medians. Whiskers reach the furthest observations within 1.5× the box’s range. All outliers remain visible.</p>
          <p class="text-graphite">Countries have equal weight. Horizontal jitter separates dots. Coverage varies by continent; n is the number of observations. National generation averages do not measure individual data centres.</p>
        </>
      }
      caption={
        <>
          <ChartHint detail={selected && `${selected.country} · ${selected.continent} · ${selected.intensityGco2ePerKwh.toFixed(1)} gCO₂e/kWh (${dataset.year})`}>
            Hover over or focus a dot to inspect a country.
          </ChartHint>
        </>
      }
      source={<> <a href="https://ember-energy.org/data/yearly-electricity-data/">Ember – Yearly Electricity Data</a> </>}
      sourceNote="2024 is the latest year in the downloaded file with broad coverage across continents. Regional aggregates and missing intensity values are excluded."
    >
      <div class="overflow-x-auto" tabIndex={0} role="region" aria-label="Carbon intensity plot; scroll horizontally on small screens">
        <svg ref={plot} class="block w-full min-w-[620px]" height="440" role="img"
          aria-label={`Boxplots and country dots showing the distribution of electricity generation carbon intensity by continent in ${dataset.year}. Higher values mean more emissions per unit of electricity.`} />
      </div>
    </Chart>
  );
}
