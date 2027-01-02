import { useMemo, useState } from "preact/hooks";
import { forceCollide, forceSimulation, forceX, forceY, geoEqualEarth, geoPath } from "d3";
import { ChartHint } from "@/components/Chart";
import world from "@/data/world-countries.geo.json";

const width = 960;
const height = 500;
const radius = 6;

const iso3ByCountry = {
  Austria: "AUT",
  Belgium: "BEL",
  China: "CHN",
  France: "FRA",
  Germany: "DEU",
  Japan: "JPN",
  Malaysia: "MYS",
  Netherlands: "NLD",
  Norway: "NOR",
  "South Korea": "KOR",
  Taiwan: "TWN",
  "United Kingdom": "GBR",
  USA: "USA",
  "Czech Republic": "CZE",
};

const projection = geoEqualEarth().fitExtent(
  [
    [4, 4],
    [width - 4, height - 4],
  ],
  { type: "Sphere" },
);
const path = geoPath(projection);
const outline = path({ type: "Sphere" });
const shapes = world.features
  .map((feature) => ({
    iso3: feature.properties.iso3,
    name: feature.properties.name,
    d: path(feature),
  }))
  .filter((shape) => shape.d);

// Places each dot at its coordinates, then pushes overlapping dots apart.
function layout(companies) {
  const nodes = companies.map((company) => {
    const [x, y] = projection([company.lon, company.lat]);
    return { company, x, y, targetX: x, targetY: y };
  });

  forceSimulation(nodes)
    .force("x", forceX((node) => node.targetX).strength(0.3))
    .force("y", forceY((node) => node.targetY).strength(0.3))
    .force("collide", forceCollide(radius + 1).iterations(3))
    .stop()
    .tick(200);

  return nodes;
}

export function WorldMap({ companies, groupColors }) {
  const [active, setActive] = useState(null);
  const [hidden, setHidden] = useState(() => new Set());
  // Laid out with every company, so dots do not move when a group is hidden.
  const nodes = useMemo(() => layout(companies), [companies]);

  const groups = Object.keys(groupColors);
  const visible = nodes.filter((node) => !hidden.has(node.company.group));
  const highlighted = new Set(visible.map((node) => iso3ByCountry[node.company.country]));
  const hovered = visible.find((node) => node.company.name === active);
  const onLeftHalf = hovered && hovered.x < width * 0.6;

  function toggle(group) {
    setActive(null);
    setHidden((previous) => {
      const next = new Set(previous);
      if (next.has(group)) next.delete(group);
      else if (next.size < groups.length - 1) next.add(group);
      return next;
    });
  }

  return (
    <div class="@container min-w-0">
      <div class="grid items-start gap-4 @min-[30rem]:grid-cols-[minmax(0,1fr)_10rem]">
        <div class="relative min-w-0" onPointerLeave={() => setActive(null)}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            class="block h-auto w-full"
            role="group"
            aria-label="World map of companies"
          >
            <path d={outline} fill="var(--color-paper)" stroke="var(--color-ink)" stroke-width="1" />
            {shapes.map((shape) => (
              <path
                key={shape.name}
                d={shape.d}
                fill={highlighted.has(shape.iso3) ? "#8f8f8f" : "var(--color-silver)"}
                stroke="var(--color-paper)"
                stroke-width="0.5"
                stroke-linejoin="round"
              />
            ))}
            {visible.map(({ company, x, y }) => (
              <circle
                key={company.name}
                cx={x}
                cy={y}
                r={active === company.name ? radius + 2 : radius}
                fill={groupColors[company.group]}
                stroke="var(--color-ink)"
                stroke-width="1"
                class="cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label={`${company.name}, ${company.city}, ${company.country}, ${company.group}`}
                onPointerEnter={() => setActive(company.name)}
                onClick={() => setActive(company.name)}
                onFocus={() => setActive(company.name)}
                onBlur={() => setActive(null)}
              />
            ))}
          </svg>

          {hovered && (
            <div
              class="pointer-events-none absolute z-10 border border-ink bg-paper px-2 py-1 text-xs whitespace-nowrap text-ink"
              style={{
                top: `${(hovered.y / height) * 100}%`,
                left: onLeftHalf ? `${(hovered.x / width) * 100}%` : undefined,
                right: onLeftHalf ? undefined : `${100 - (hovered.x / width) * 100}%`,
                transform: "translateY(calc(-100% - 10px))",
              }}
            >
              <p class="font-bold">{hovered.company.name}</p>
              <p>
                {hovered.company.city}, {hovered.company.country}
              </p>
              <p>{hovered.company.group}</p>
            </div>
          )}
        </div>

        <div class="space-y-2 text-xs text-ink-soft">
          <p class="font-bold text-ink">Stage</p>
          <ChartHint>Click to hide or show.</ChartHint>
          <div class="flex flex-wrap gap-1 @min-[30rem]:flex-col">
            {Object.entries(groupColors).map(([group, color]) => (
              <button
                key={group}
                type="button"
                aria-pressed={!hidden.has(group)}
                disabled={!hidden.has(group) && hidden.size === groups.length - 1}
                onClick={() => toggle(group)}
                class={`inline-flex cursor-pointer items-center gap-1.5 border border-ink/25 px-2 py-0.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${hidden.has(group) ? "opacity-45 line-through" : ""}`}
              >
                <span class="size-2.5 shrink-0 rounded-xs" style={{ backgroundColor: color }} />
                {group} ({companies.filter((company) => company.group === group).length})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}