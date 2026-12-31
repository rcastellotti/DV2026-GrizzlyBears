import { useEffect, useRef } from "preact/hooks";
import {
  easeCubicInOut,
  geoCentroid,
  geoNaturalEarth1,
  geoPath,
  select,
} from "d3";
import { feature } from "topojson-client";
import worldTopo from "@/data/world-50m-iso3.json";
import { Chart } from "@/components/Chart";
import { usePower } from "@/components/PowerProvider";
import { useChartWidth } from "@/lib/useChartWidth";
import {
  ACCENT_DARK,
  METRIC_TITLE,
  METRIC_WORD,
  NO_DATA_FILL,
  countryByIso,
  escapeHtml,
  fmtBig,
  metricColor,
  metricInterp,
  noDataTooltipHTML,
  scopeLabel,
  scopeRows,
  topCountries,
  yearRowMap,
  prefersReducedMotion,
} from "@/lib/power";

const collection = feature(worldTopo, worldTopo.objects.countries);
const features = collection.features.filter(
  (country) => country.properties.iso3 !== "ATA",
);
const featureByIso = new Map();
for (const country of features) {
  const iso = country.properties.iso3;
  if (iso && !featureByIso.has(iso)) featureByIso.set(iso, country);
}

function placeMapLabels(parent, projection, width, height, rows, metric) {
  parent.selectAll("*").remove();
  const placed = [];
  const pillHeight = 20;
  const top = topCountriesForLabels(rows, metric);

  for (const row of top) {
    const country = featureByIso.get(row.iso3);
    if (!country) continue;
    const [lon, lat] = geoCentroid(country);
    const point = projection([lon, lat]);
    if (!point || !isFinite(point[0]) || !isFinite(point[1])) continue;

    const [px, py] = point;
    const name = row.short;
    const value = fmtBig(row[metric]);
    const pillWidth = Math.ceil(name.length * 5.2 + value.length * 5.2 + 20);
    const candidates = [
      [px - pillWidth / 2, py - pillHeight - 8],
      [px - pillWidth / 2, py + 15],
      [px + 12, py - pillHeight / 2],
      [px - 12 - pillWidth, py - pillHeight / 2],
      [px + 10, py - pillHeight - 6],
      [px - 10 - pillWidth, py - pillHeight - 6],
      [px + 10, py + 15],
      [px - 10 - pillWidth, py + 15],
    ];

    let box = null;
    for (const [rawX, rawY] of candidates) {
      const bx = Math.max(4, Math.min(width - pillWidth - 4, rawX));
      const by = Math.max(4, Math.min(height - pillHeight - 4, rawY));
      const x1 = bx + pillWidth;
      const y1 = by + pillHeight;
      if (px > bx - 4 && px < x1 + 4 && py > by - 4 && py < y1 + 4) continue;
      if (
        placed.some(
          (other) =>
            !(x1 + 3 < other.x0 || bx - 3 > other.x1 || y1 + 3 < other.y0 || by - 3 > other.y1),
        )
      ) {
        continue;
      }
      box = { x0: bx, y0: by, x1, y1 };
      break;
    }
    if (!box) continue;
    placed.push(box);

    const group = parent.append("g").attr("class", "map-label pointer-events-none");
    group
      .append("rect")
      .attr("x", box.x0)
      .attr("y", box.y0)
      .attr("width", pillWidth)
      .attr("height", pillHeight)
      .attr("rx", 3)
      .attr("fill", "var(--color-paper)")
      .attr("stroke", "var(--color-ink)")
      .attr("stroke-width", 0.8);
    const label = group
      .append("text")
      .attr("x", box.x0 + 7)
      .attr("y", box.y0 + 13.6)
      .attr("font-size", 10)
      .attr("font-weight", 600)
      .attr("fill", "var(--color-ink)");
    label.append("tspan").text(name);
    label
      .append("tspan")
      .attr("class", "map-label-val tabular-nums")
      .attr("dx", 5)
      .attr("font-weight", 700)
      .attr("fill", ACCENT_DARK[metric])
      .text(value);
  }
}

function topCountriesForLabels(rows, metric) {
  return [...rows].sort((a, b) => b[metric] - a[metric]).slice(0, 5);
}

const legendTicks = [
  [0.1, "0.1"],
  [1, "1"],
  [10, "10"],
  [100, "100"],
  [1000, "1,000"],
  [10000, "10,000"],
];

export function WhereElectricityIsProduced({ class: className = "", detailed = false }) {
  const { year, metric, continent, hovered, hoverCountry, leaveCountry, moveTooltip, showTooltip, hideTooltip } =
    usePower();
  const frameRef = useRef(null);
  const svgRef = useRef(null);
  const width = useChartWidth(frameRef, 280);
  const previousWidth = useRef(0);
  const hasRendered = useRef(false);

  useEffect(() => {
    if (width <= 80) return;
    const svgNode = svgRef.current;
    const svg = select(svgNode);
    const height = Math.max(280, Math.min(540, Math.round(width * 0.5)));
    const sizeChanged = previousWidth.current !== width || svg.select("path.country").empty();
    const rows = yearRowMap(year);

    const projection = geoNaturalEarth1()
      .rotate([-10, 0])
      .fitExtent(
        [
          [6, 10],
          [width - 6, height - 10],
        ],
        { type: "FeatureCollection", features },
      );
    const path = geoPath(projection);

    svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("width", width)
      .attr("height", height)
      .attr("role", "img")
      .attr(
        "aria-label",
        `${scopeLabel(continent)} map of electricity ${METRIC_WORD[metric]} in ${year}, TWh on a log colour scale`,
      );

    const targetFill = (country) => {
      const row = rows.get(country.properties.iso3);
      return row ? metricColor(metric, row[metric]) : NO_DATA_FILL;
    };
    const targetOpacity = (country) => {
      if (!continent) return 1;
      const meta = countryByIso(country.properties.iso3);
      return meta && meta.continent === continent ? 1 : 0.16;
    };

    if (sizeChanged) {
      svg.selectAll("*").remove();

      svg
        .append("g")
        .attr("class", "map-countries")
        .selectAll("path")
        .data(features)
        .join("path")
        .attr(
          "class",
          "country cursor-pointer outline-none transition-[filter,stroke,stroke-width] duration-150 ease-[ease] [&.is-hover]:opacity-100 [&.is-hover]:stroke-ink [&.is-hover]:[stroke-width:1.4px] [&.is-hover]:[filter:brightness(1.06)_saturate(1.08)_drop-shadow(0_0_2px_rgba(205,169,89,0.95))] [&.is-datumless]:stroke-graphite [&.is-datumless]:[stroke-width:1px] [&.is-datumless]:[filter:brightness(0.96)]",
        )
        .attr("d", path)
        .attr("fill", targetFill)
        .attr("opacity", targetOpacity)
        .attr("stroke", "var(--color-paper)")
        .attr("stroke-width", 0.55)
        .attr("stroke-linejoin", "round")
        .attr("tabindex", -1);

      svg.append("g").attr("class", "map-labels").attr("pointer-events", "none");
    }

    const countries = svg.selectAll("g.map-countries path.country");
    const animate = !sizeChanged && hasRendered.current && !prefersReducedMotion();
    if (!animate) {
      countries.interrupt().attr("fill", targetFill).attr("opacity", targetOpacity);
    } else {
      countries
        .interrupt()
        .transition()
        .duration(480)
        .ease(easeCubicInOut)
        .attr("fill", targetFill)
        .attr("opacity", targetOpacity);
    }

    let datumlessIso = null;
    countries
      .on("pointerenter", function (event, country) {
        const iso = country.properties.iso3;
        const row = rows.get(iso);
        if (!row) {
          datumlessIso = iso;
          select(svgNode).selectAll("path.country.is-datumless").classed("is-datumless", false);
          select(this).classed("is-datumless", true);
          const meta = countryByIso(iso);
          const name = meta ? meta.name : country.properties.name || "This territory";
          showTooltip(noDataTooltipHTML(name, year), event);
          return;
        }
        if (datumlessIso) {
          datumlessIso = null;
          select(svgNode).selectAll("path.country.is-datumless").classed("is-datumless", false);
        }
        hoverCountry(iso, event);
      })
      .on("pointermove", function (event) {
        moveTooltip(event);
      })
      .on("pointerleave", function (event, country) {
        const iso = country.properties.iso3;
        if (datumlessIso === iso) {
          datumlessIso = null;
          select(this).classed("is-datumless", false);
          hideTooltip();
          return;
        }
        leaveCountry(iso);
      });

    const labels = svg.select("g.map-labels");
    placeMapLabels(
      labels,
      projection,
      width,
      height,
      scopeRows(year, continent),
      metric,
    );

    previousWidth.current = width;
    hasRendered.current = true;
  }, [width, year, metric, continent, hoverCountry, leaveCountry, moveTooltip, showTooltip, hideTooltip]);

  useEffect(() => {
    const svg = select(svgRef.current);
    const countries = svg.selectAll("g.map-countries path.country");
    countries.classed("is-hover", (country) => {
      return !!hovered && country.properties.iso3 === hovered;
    });
    if (hovered) {
      countries.filter((country) => country.properties.iso3 === hovered).raise();
      svg.selectAll("path.country.is-datumless").classed("is-datumless", false);
    }
  }, [hovered, width, year, metric, continent]);

  const scope = scopeLabel(continent);
  const rows = scopeRows(year, continent);
  const topThree = topCountries(year, continent, metric, 3);
  const total = rows.reduce((sum, row) => sum + row[metric], 0) || 1;
  const topShare =
    topThree.length === 3
      ? (topThree.reduce((sum, row) => sum + row[metric], 0) / total) * 100
      : null;
  const topNames = topThree.map((row) => row.short).join(", ");
  const word = METRIC_WORD[metric];
  const interp = metricInterp(metric);
  const gradientStops = [0, 0.2, 0.4, 0.6, 0.8, 1]
    .map((stop) => `${interp(stop)} ${(stop * 100).toFixed(0)}%`)
    .join(", ");

  const title = `Where electricity is ${METRIC_TITLE[metric]}`;
  const description = `Each country is coloured by its electricity ${word} in terawatt-hours (TWh) in ${year}${
    continent ? `, within ${continent}` : ""
  }, on a log colour scale. Antarctica is omitted.`;

  return (
    <Chart
      id="where-electricity-is-produced"
      detailed={detailed}
      class={className}
      title={title}
      description={description}
      details={
        <>
          <p>
            This is a choropleth map: the fill colour of each country encodes its electricity{" "}
            {word} in {year}. The scale is logarithmic, so each colour step is a multiplicative
            change rather than a fixed number of terawatt-hours.
          </p>
          <p>
            Hovering a country highlights it on the other charts and opens a tooltip with demand,
            production, net balance, production as a share of demand, and world ranks. Countries
            outside the selected continent stay visible but dim to 16% opacity as context.
          </p>
          <p>
            The dashed boundaries are Natural Earth 1:50m country geometry in a Natural Earth
            projection. Antarctica is left out of the projection fit. Small territories that have
            no geometry at this resolution still appear in the ranking, scatter and trade views.
          </p>
          <p>
            Ember reports national electricity demand and total generation. It does not provide an
            AI or data-centre breakdown, so the map cannot isolate AI-driven consumption.
          </p>
        </>
      }
      captionClass="mt-4 space-y-2.5"
      caption={
        <>
          <p class="text-xs leading-relaxed text-ink-soft">
            <b>
              {scope} · {year}
            </b>{" "}
            — Colour encodes electricity {word} in TWh on a log scale.
            {topShare != null && (
              <>
                {" "}
                The top three ({escapeHtml(topNames)}) account for{" "}
                <b>{topShare.toFixed(0)}%</b> of {scope === "World" ? "world" : scope} {word}.
              </>
            )}
          </p>
          <div>
            <div class="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span class="text-[10px] font-bold tracking-[0.08em] text-ink-soft uppercase">
                {metric === "demand" ? "Demand" : "Production"}
              </span>
              <span class="text-[10px] text-graphite">TWh · log colour scale</span>
            </div>
            <div
              class="h-2.5 w-full border border-ink/30"
              style={{ background: `linear-gradient(90deg, ${gradientStops})` }}
              role="img"
              aria-label={`${metric === "demand" ? "Demand" : "Production"} colour scale from 0.1 to 10,000 TWh`}
            />
            <div class="relative mt-1 h-3.5 text-[9px] text-graphite">
              {legendTicks.map(([value, label], index) => {
                const pct =
                  ((Math.log10(value) - Math.log10(0.1)) /
                    (Math.log10(10000) - Math.log10(0.1))) *
                  100;
                return (
                  <span
                    key={label}
                    class="absolute top-0 whitespace-nowrap"
                    style={{
                      left: `${pct}%`,
                      transform:
                        index === 0
                          ? "none"
                          : index === legendTicks.length - 1
                            ? "translateX(-100%)"
                            : "translateX(-50%)",
                    }}
                  >
                    {label}
                  </span>
                );
              })}
            </div>
            <div class="mt-1 flex items-center gap-1.5 text-[10px] text-graphite">
              <span
                class="inline-block h-2.5 w-4 border border-ink/30"
                style={{ backgroundColor: NO_DATA_FILL }}
              />
              No data
            </div>
          </div>
        </>
      }
      source={
        <>
          {" "}
          <a
            href="https://ember-energy.org/data/yearly-electricity-data/"
            target="_blank"
            rel="noreferrer"
          >
            Ember – Yearly Electricity Data
          </a>
          {" · borders: "}
          <a href="https://github.com/topojson/world-atlas" target="_blank" rel="noreferrer">
            world-atlas
          </a>{" "}
          (Natural Earth, 1:50m, public domain)
        </>
      }
      sourceNote="2018–2025 window from Ember's yearly electricity data; 2025 reporting is partial (95 countries vs 194 in 2024). Values in TWh. Ember compiles national sources and multi-country datasets. The dataset has no AI or data-centre breakdown."
    >
      <div ref={frameRef} class="min-w-0">
        <svg ref={svgRef} class="power-chart map-svg block h-auto w-full overflow-visible" />
      </div>
    </Chart>
  );
}
