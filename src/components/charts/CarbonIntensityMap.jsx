import { useMemo, useRef, useState } from "preact/hooks";
import { geoEqualEarth, geoPath, scaleThreshold } from "d3";
import dataset from "@/data/electricity-carbon-intensity.json";
import world from "@/data/world-countries.geo.json";
import { Chart, ChartHint } from "@/components/Chart";

const width = 960;
const height = 500;

// Class limits in gCO₂e/kWh. They split the 194 countries into bins of 24 to 57 each.
const limits = [100, 250, 400, 550, 700];
const colors = ["#f3ecd4", "#e3cd8f", "#cda959", "#ba746b", "#8c4a44", "#4a2a28"];
const color = scaleThreshold(limits, colors);
const classes = colors.map((fill, index) => ({
  fill,
  label:
    index === 0
      ? `under ${limits[0]}`
      : index === limits.length
        ? `${limits[index - 1]} or more`
        : `${limits[index - 1]} to ${limits[index]}`,
}));

const byIso3 = new Map(dataset.countries.map((country) => [country.iso3, country]));

// The projection is fitted once: the SVG viewBox scales it to the container.
const projection = geoEqualEarth().fitExtent(
  [
    [4, 4],
    [width - 4, height - 4],
  ],
  { type: "Sphere" },
);
const path = geoPath(projection);
const outline = path({ type: "Sphere" });
const shapes = world.features.map((feature) => ({
  iso3: feature.properties.iso3,
  name: feature.properties.name,
  record: byIso3.get(feature.properties.iso3),
  d: path(feature),
}));
const drawn = shapes.filter((shape) => shape.record).length;
const undrawn = dataset.countries.length - drawn;

export function CarbonIntensityMap({ class: className = "", detailed = false }) {
  const frame = useRef(null);
  const [hover, setHover] = useState(null);

  const show = (event, shape) => {
    const box = frame.current.getBoundingClientRect();
    setHover({ shape, x: event.clientX - box.left, y: event.clientY - box.top, box });
  };
  const hovered = hover?.shape;
  const tooltipOnLeft = hover && hover.x > hover.box.width * 0.6;

  const mapped = useMemo(() => shapes.filter((shape) => shape.d), []);

  return (
    <Chart
      id="electricity-carbon-map"
      detailed={detailed}
      draft
      class={className}
      title="Where does electricity emit the most carbon?"
      description={
        <>
          Carbon intensity of electricity generation in {dataset.year}, in grams of CO₂ equivalent
          per kilowatt-hour.
          <br />
          {drawn} of the {dataset.countries.length} countries and economies in the dataset are large
          enough to appear at this resolution.
        </>
      }
      details={
        <>
          <p>
            This is a choropleth map: each country is filled with a colour that stands for its
            value, here one of six classes of carbon intensity. The darker the fill, the more CO₂
            equivalent the country’s power plants emit for each kilowatt-hour they generate. The
            class limits (100, 250, 400, 550, 700) are chosen so that every class holds a similar
            number of countries.{" "}
            <a href="https://en.wikipedia.org/wiki/Choropleth_map">
              More information around choropleth maps on Wikipedia
            </a>
            .
          </p>
          <p>
            The projection is Equal Earth. It keeps areas in true proportion to each other, which
            matters in a choropleth because the eye reads the size of a coloured patch as its
            importance. The popular Web Mercator would make Russia and Canada look several times
            larger than India or Brazil. Equal Earth gives up exact shapes and angles to achieve
            this, so high latitudes look slightly squeezed.{" "}
            <a href="https://en.wikipedia.org/wiki/Equal_Earth_projection">
              More information around the Equal Earth projection on Wikipedia
            </a>
            .
          </p>
          <p>
            Countries are filled by their national average, which is not the carbon intensity of any
            single data centre. Countries with no value in the file are grey. {undrawn} countries and
            territories in the data are too small to appear at this map resolution (Singapore,
            Malta, Bahrain, Hong Kong and several island states, among others). They are in the
            boxplot in this chapter, not on the map. The scale tops out well above the rest at
            Turkmenistan, with {Math.round(byIso3.get("TKM").intensityGco2ePerKwh)} gCO₂e/kWh.
          </p>
        </>
      }
      caption={
        <div class="space-y-2">
          <ul class="flex flex-wrap items-center gap-x-4 gap-y-1" aria-label="Colour legend">
            {classes.map(({ fill, label }) => (
              <li key={label} class="flex items-center gap-1.5">
                <span
                  class="inline-block h-3 w-5 border border-ink/40"
                  style={{ background: fill }}
                />
                {label}
              </li>
            ))}
            <li class="flex items-center gap-1.5">
              <span class="inline-block h-3 w-5 border border-ink/40 bg-silver" />
              no data
            </li>
            <li class="text-graphite">gCO₂e/kWh</li>
          </ul>
          <ChartHint>Hover over or touch a country to read its value.</ChartHint>
        </div>
      }
      source={
        <>
          {" "}
          <a href="https://ember-energy.org/data/yearly-electricity-data/">
            Ember – Yearly Electricity Data
          </a>
          {" · borders: "}
          <a href="https://github.com/topojson/world-atlas">world-atlas</a> (Natural Earth, 1:110m,
          public domain)
        </>
      }
      sourceNote="Same 2024 Ember values as the boxplot in this chapter. Antarctica is left out."
    >
      <div ref={frame} class="relative" onPointerLeave={() => setHover(null)}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          class="block h-auto w-full"
          role="img"
          aria-label="World map of the carbon intensity of electricity by country"
        >
          <path d={outline} fill="var(--color-paper)" stroke="var(--color-ink)" stroke-width="1" />
          {mapped.map((shape) => (
            <path
              key={shape.name}
              d={shape.d}
              fill={shape.record ? color(shape.record.intensityGco2ePerKwh) : "var(--color-silver)"}
              stroke="var(--color-paper)"
              stroke-width="0.5"
              stroke-linejoin="round"
              onPointerEnter={(event) => show(event, shape)}
              onPointerMove={(event) => show(event, shape)}
            >
              <title>
                {shape.record
                  ? `${shape.record.country}: ${shape.record.intensityGco2ePerKwh.toFixed(0)} gCO₂e/kWh`
                  : `${shape.name}: no data`}
              </title>
            </path>
          ))}
          {hovered?.d && (
            <path
              d={hovered.d}
              fill="none"
              stroke="var(--color-ink)"
              stroke-width="1.5"
              stroke-linejoin="round"
              pointer-events="none"
            />
          )}
        </svg>
        {hover && (
          <div
            class="pointer-events-none absolute z-10 border border-ink bg-paper px-2 py-1 text-xs whitespace-nowrap"
            style={{
              top: `${Math.max(0, hover.y - 44)}px`,
              left: tooltipOnLeft ? undefined : `${hover.x + 12}px`,
              right: tooltipOnLeft ? `${hover.box.width - hover.x + 12}px` : undefined,
            }}
          >
            <p class="font-bold">{hovered.record?.country ?? hovered.name}</p>
            <p>
              {hovered.record
                ? `${hovered.record.intensityGco2ePerKwh.toFixed(1)} gCO₂e/kWh`
                : "no data"}
            </p>
          </div>
        )}
      </div>
    </Chart>
  );
}
