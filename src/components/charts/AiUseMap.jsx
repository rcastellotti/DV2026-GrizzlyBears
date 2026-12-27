import { useRef, useState } from "preact/hooks";
import { geoAzimuthalEqualArea, geoEqualEarth, geoPath, scaleLinear } from "d3";
import dataset from "@/data/ai-use-world.json";
import europeBorders from "@/data/europe-countries.geo.json";
import worldBorders from "@/data/world-countries.geo.json";
import { Chart, ChartHint } from "@/components/Chart";
import { CountryTable, findCountries, SearchBox } from "./CountrySearch";

// Both maps are drawn in frames of this size, with the same data and colors.
const width = 720;
const height = 430;
const top = 50;
// Neutral, because blue, red and green stand for regions in this chapter.
const gradient = ["#ece8e0", "#8f8474", "#25201a"];
const color = scaleLinear([0, top / 2, top], gradient).clamp(true);
const byIso3 = new Map(dataset.countries.map((country) => [country.iso3, country]));
const percent = (iso3) => Math.round(byIso3.get(iso3).percent);
const aboveTop = dataset.countries.filter((country) => country.percent > top);
const italyRank = dataset.countries.findIndex(({ iso3 }) => iso3 === "ITA") + 1;

function drawMap(projection, borders, labels) {
  const path = geoPath(projection);
  return {
    shapes: borders.features
      .map(({ properties: { iso3, name }, geometry }) => ({
        iso3,
        name,
        record: byIso3.get(iso3),
        d: path(geometry),
      }))
      .filter(({ d }) => d),
    labels: labels.map(([iso3, at, place]) => ({
      iso3,
      atSea: place === "sea",
      point: projection(at),
    })),
  };
}

// The EU's statistical maps use this projection and center (ETRS89-LAEA).
const europe = drawMap(
  geoAzimuthalEqualArea()
    .rotate([-10, -52])
    .scale(660)
    .translate([width * 0.45, height * 0.5])
    .clipExtent([
      [0, 0],
      [width, height],
    ]),
  europeBorders,
  [
    ["ITA", [18.4, 38.3], "sea"],
    ["DEU", [10.2, 51]],
    ["FRA", [2.5, 46.7]],
    ["ESP", [-3.6, 40]],
    ["POL", [19.3, 52]],
    ["NOR", [9, 61]],
    ["GBR", [-1.5, 52.6]],
    ["ROU", [25, 45.8]],
    ["TUR", [33.5, 39]],
    ["UKR", [31.5, 49]],
    ["DZA", [3, 34.2]],
    ["TUN", [9.6, 34.6]],
    ["LBY", [16.5, 30.9]],
  ],
);

const world = drawMap(
  // Turned by 11 degrees so that the edge of the map falls in the Bering Strait.
  // The frame cuts off Hawaii, which has the same value as the rest of the US.
  geoEqualEarth()
    .rotate([-11, 0])
    .fitExtent(
      [
        [-50, -10],
        [width + 14, height + 10],
      ],
      worldBorders,
    ),
  worldBorders,
  [
    ["USA", [-100, 38.5]],
    ["CAN", [-107, 57]],
    ["BRA", [-52, -11]],
    ["NGA", [8, 9]],
    ["ZAF", [23.5, -30]],
    ["IND", [78.5, 21]],
    ["CHN", [103, 34]],
    ["RUS", [98, 61]],
    ["AUS", [134, -26]],
  ],
);

// `found` is the set of countries that match the search. The others fade.
function MapPanel({ title, map, outline, label, found }) {
  const frame = useRef(null);
  const [hover, setHover] = useState(null);
  const show = (event, shape) => {
    const box = frame.current.getBoundingClientRect();
    setHover({ shape, x: event.clientX - box.left, y: event.clientY - box.top, box });
  };
  const hovered = hover?.shape;
  const tooltipOnLeft = hover && hover.x > hover.box.width * 0.6;
  const outlined = map.shapes.find(({ iso3 }) => iso3 === outline);

  return (
    <div class="min-w-0 space-y-2">
      <h4 class="text-sm font-bold text-ink">{title}</h4>
      <div ref={frame} class="relative border border-ink/25" onPointerLeave={() => setHover(null)}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          class="block h-auto w-full"
          role="img"
          aria-label={label}
        >
          {map.shapes.map((shape) => (
            <path
              key={shape.name}
              d={shape.d}
              fill={shape.record ? color(shape.record.percent) : "white"}
              stroke={
                found?.has(shape.iso3)
                  ? "var(--color-ink)"
                  : shape.record
                    ? "var(--color-paper)"
                    : "var(--color-machine)"
              }
              opacity={!found || found.has(shape.iso3) ? 1 : 0.2}
              stroke-width="0.8"
              stroke-linejoin="round"
              onPointerEnter={(event) => show(event, shape)}
              onPointerMove={(event) => show(event, shape)}
            />
          ))}
          {outlined && !found && (
            <path
              d={outlined.d}
              fill="none"
              stroke="var(--color-ink)"
              stroke-width="2"
              stroke-linejoin="round"
              pointer-events="none"
            />
          )}
          {map.labels.map(({ iso3, atSea, point }) => (
            <text
              key={iso3}
              x={point[0]}
              y={point[1]}
              text-anchor="middle"
              dominant-baseline="middle"
              font-weight="700"
              class="text-[34px] sm:text-[22px]"
              fill={
                !atSea && byIso3.get(iso3).percent > 28 ? "var(--color-paper)" : "var(--color-ink)"
              }
              stroke={atSea ? "var(--color-paper)" : color(byIso3.get(iso3).percent)}
              stroke-width="5"
              stroke-linejoin="round"
              paint-order="stroke"
              pointer-events="none"
              opacity={!found || found.has(iso3) ? 1 : 0}
            >
              {percent(iso3)}
            </text>
          ))}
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
            <p class="font-bold">{hovered.record?.name ?? hovered.name}</p>
            <p>{hovered.record ? `${Math.round(hovered.record.percent)} in 100` : "no data"}</p>
          </div>
        )}
      </div>
    </div>
  );
}

const marks = [
  { value: 0, label: "0" },
  { value: dataset.world, label: `World ${Math.round(dataset.world)}` },
  { value: byIso3.get("ITA").percent, label: `Italy ${percent("ITA")}` },
  { value: top, label: `${top}+` },
];

function Legend() {
  return (
    <div class="mt-5 mb-2 flex flex-wrap items-start justify-center gap-x-8 gap-y-2 text-xs text-ink">
      <div class="w-full max-w-md px-3">
        <div
          class="h-4 border border-ink/40"
          style={{ background: `linear-gradient(to right, ${gradient.join(", ")})` }}
        />
        <div class="relative h-7">
          {marks.map(({ value, label }) => (
            <span
              key={label}
              class="absolute top-0 flex -translate-x-1/2 flex-col items-center whitespace-nowrap"
              style={{ left: `${(value / top) * 100}%` }}
            >
              <span class="h-1.5 w-px bg-ink" />
              {label}
            </span>
          ))}
        </div>
      </div>
      <span class="flex items-center gap-1.5">
        <span class="h-4 w-6 border border-ink/40 bg-white" />
        no data
      </span>
    </div>
  );
}

const columns = [
  { label: "Country", cell: ({ name }) => name },
  {
    label: "People who use AI",
    cell: ({ percent: value }) => `${Math.round(value)} in 100`,
    number: true,
    strong: true,
  },
  {
    label: `Place out of ${dataset.countries.length}`,
    cell: ({ percent: value }) =>
      dataset.countries.filter((country) => country.percent > value).length + 1,
    number: true,
  },
];

function Maps({ found }) {
  return (
    <>
      <div class="grid gap-6 lg:grid-cols-2">
        <MapPanel
          title="In Europe"
          map={europe}
          outline="ITA"
          found={found}
          label={`Map of Europe and its neighbors. France ${percent("FRA")}, Italy ${percent("ITA")}, Romania ${percent("ROU")}, Tunisia ${percent("TUN")} in 100.`}
        />
        <MapPanel
          title="In the world"
          map={world}
          found={found}
          label={`World map. United States ${percent("USA")}, China ${percent("CHN")}, India ${percent("IND")}, Nigeria ${percent("NGA")} in 100. World average ${Math.round(dataset.world)}.`}
        />
      </div>
      <Legend />
    </>
  );
}

function SearchableMaps() {
  const [query, setQuery] = useState("");
  const rows = findCountries(dataset.countries, query);
  const found = query.trim() && rows.length ? new Set(rows.map(({ iso3 }) => iso3)) : null;

  return (
    <div class="space-y-4">
      <Maps found={found} />
      <SearchBox query={query} onQuery={setQuery} />
      <CountryTable rows={rows} columns={columns} label="AI use in every country" />
    </div>
  );
}

export function AiUseMap({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="ai-use-map"
      class={className}
      title="Who uses AI in Europe? And in the world?"
      description="People who use tools like ChatGPT, out of every 100 aged 15 to 64. January to March 2026."
      details={
        <>
          <p>
            A person counts as a user if they opened an AI site or app at least once between January
            and March 2026. These are estimates by Microsoft. It sees which ones are opened on
            Windows computers that share data with it, then scales that up to the whole population
            aged 15 to 64, phones included.
          </p>
          <p>
            Both plots are{" "}
            <a href="https://en.wikipedia.org/wiki/Choropleth_map">choropleth maps</a>, where the
            color of a country stands for its value: the darker, the more people use AI. The
            projections,{" "}
            <a href="https://en.wikipedia.org/wiki/Lambert_azimuthal_equal-area_projection">
              Lambert azimuthal equal-area
            </a>{" "}
            and <a href="https://en.wikipedia.org/wiki/Equal_Earth_projection">Equal Earth</a>, keep
            the areas of countries in proportion.
          </p>
          <p>
            Italy is number {italyRank} of {dataset.countries.length} economies. The color scale
            stops at {top} so that the differences among the others stay visible. Only the{" "}
            {aboveTop
              .map(({ name, percent: value }) => `${name} (${Math.round(value)})`)
              .join(" and ")}{" "}
            are above it, and Singapore is too small to see on this map.
          </p>
          <p>
            Where Microsoft has too little data, it gives a country the average of its region.
            Twelve countries in West Africa have the same number, {byIso3.get("NGA").percent}, for
            this reason.
          </p>
          <p>
            Surveys that ask people directly usually find more users: Eurostat's gives{" "}
            <a href="https://ec.europa.eu/eurostat/databrowser/view/isoc_ai_iaiu/default/table">
              48 in 100 for the European Union
            </a>{" "}
            and ranks some countries differently, but it does not cover the rest of the world. There
            France is at 55, above the average but 16th out of 27.
          </p>
        </>
      }
      source={{
        items: [
          {
            name: "Microsoft (2026), via Our World in Data",
            href: "https://ourworldindata.org/grapher/estimated-share-people-generative-ai",
            use: "people who use AI",
          },
          {
            name: "Natural Earth, via world-atlas",
            href: "https://github.com/topojson/world-atlas",
            use: "borders (public domain)",
          },
        ],
      }}
      sourceNote={
        <>
          Extracted from <code>data/access</code> by <code>extractors/access.py</code>.
        </>
      }
    >
      {detailed ? <SearchableMaps /> : <Maps />}
      <ChartHint>Hover over or touch a country to read its value.</ChartHint>
    </Chart>
  );
}
