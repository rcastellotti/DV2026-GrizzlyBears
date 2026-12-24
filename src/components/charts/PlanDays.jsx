import { useEffect, useRef, useState } from "preact/hooks";
import { hierarchy, select, treemap, treemapBinary, treemapSquarify } from "d3";
import dataset from "@/data/subscription-affordability.json";
import { usePlotWidth } from "./access";
import { CountryTable, findCountries, SearchBox } from "./CountrySearch";
import { Toggle, ToggleRow, useChoices } from "./Filters";
import { pointTooltip } from "./pointTooltip";

export const price = dataset.planUsdPerMonth;
export const formatDollars = (amount) =>
  `$${(amount < 100 ? Math.round(amount) : Math.round(amount / 10) * 10).toLocaleString("en")}`;

// `days` is how many days of the median person's money the plan costs.
export const economies = dataset.economies.map((economy) => ({
  ...economy,
  days: price / (economy.monthly / 30),
}));

const service = { both: "Claude and ChatGPT", one: "ChatGPT only", none: "neither" };
const count = (amount, unit) => `${amount} ${unit}${amount === 1 ? "" : "s"}`;
const formatTime = (days) =>
  days < 1 ? count(Math.round(days * 24), "hour") : count(Math.round(days), "day");

// Each country is counted whole, at the days of its median person.
// From "no problem" to a month of money. Here red is a cost and does not mean China.
const bands = [
  { label: "Less than 1 day", from: 0, to: 1, color: "#ecd8a8" },
  { label: "1 day to 1 week", from: 1, to: 7, color: "#e3a878" },
  { label: "1 to 2 weeks", from: 7, to: 14, color: "#d9774a" },
  { label: "2 to 3 weeks", from: 14, to: 21, color: "#a5402c" },
  { label: "More than 3 weeks", from: 21, to: Infinity, color: "#6d0713" },
];
const peopleIn = (countries) => countries.reduce((sum, { population }) => sum + population, 0);

// Whole numbers that add up to 100: the largest remainder method. The points left
// after rounding down go to the shares that lost the most.
function wholeShares(amounts) {
  const all = amounts.reduce((sum, amount) => sum + amount, 0);
  const exact = amounts.map((amount) => (all ? (amount / all) * 100 : 0));
  const whole = exact.map(Math.floor);
  const left = all ? 100 - whole.reduce((sum, share) => sum + share, 0) : 0;
  exact
    .map((share, index) => ({ index, rest: share - whole[index] }))
    .sort((a, b) => b.rest - a.rest)
    .slice(0, left)
    .forEach(({ index }) => (whole[index] += 1));
  return whole;
}

function groupsOf(countries) {
  const groups = bands.map((band) => ({
    ...band,
    inside: countries
      .filter(({ days }) => days >= band.from && days < band.to)
      .sort((a, b) => b.population - a.population),
  }));
  const shares = wholeShares(groups.map(({ inside }) => peopleIn(inside)));
  return groups.map((group, index) => ({ ...group, count: shares[index] }));
}

export const overAWeek = groupsOf(economies)
  .filter(({ from }) => from >= 7)
  .reduce((sum, { count }) => sum + count, 0);

// The World Bank's regions. Its largest names are shortened.
const regions = [
  ["East Asia & Pacific", "East Asia and Pacific"],
  ["South Asia", "South Asia"],
  ["Sub-Saharan Africa", "Sub-Saharan Africa"],
  ["Europe & Central Asia", "Europe and Central Asia"],
  ["Latin America & Caribbean", "Latin America and Caribbean"],
  ["Middle East, North Africa, Afghanistan & Pakistan", "Middle East and North Africa"],
  ["North America", "North America"],
].map(([id, name]) => ({ id, name }));

const height = 620;
const formatShare = (population, total) => {
  const share = (population / total) * 100;
  return share < 0.1 ? "less than 0.1% of people" : `${share.toFixed(1)}% of people`;
};

// Groups keep their order, from light to red. Countries go from the largest to the smallest.
const tile = (node, ...box) => (node.depth === 0 ? treemapBinary : treemapSquarify)(node, ...box);

// The name shrinks to fit its tile. Under 9 pixels there is no name, only the tooltip.
function fit({ data, x0, x1, y0, y1 }) {
  const [wide, tall] = [x1 - x0 - 8, y1 - y0 - 8];
  // An Iosevka letter is half as wide as the font size.
  const size = Math.min(26, wide / (data.name.length * 0.52), Math.sqrt(wide * tall) / 3.8, tall);
  return { size, name: size >= 9, days: size >= 9 && tall >= size * 1.1 + 13 && wide >= 45 };
}

function CountryMap() {
  const chosenBands = useChoices(bands.map(({ label }) => label));
  const chosenRegions = useChoices(regions.map(({ id }) => id));
  const countries = economies.filter(({ region }) => chosenRegions.has(region));
  const groups = groupsOf(countries);
  const shown = groups.filter(({ label, inside }) => inside.length && chosenBands.has(label));
  const total = peopleIn(countries);
  const all = countries.length === economies.length;
  const [plot, width] = usePlotWidth();
  const viewport = useRef(null);

  useEffect(() => {
    if (width <= 80) return;

    const svg = select(plot.current).attr("viewBox", `0 0 ${width} ${height}`);
    if (!shown.length) {
      svg
        .append("text")
        .attr("x", width / 2)
        .attr("y", height / 2)
        .attr("text-anchor", "middle")
        .attr("fill", "currentColor")
        .attr("font-size", 13)
        .text("Add a color or a part of the world to see its countries.");
      return () => svg.selectAll("*").remove();
    }
    const root = treemap().size([width, height]).tile(tile)(
      hierarchy({ inside: shown }, ({ inside }) => inside).sum(({ population }) => population ?? 0),
    );
    const tooltip = pointTooltip(svg, viewport.current, height);
    const tiles = svg
      .append("g")
      .selectAll("g")
      .data(root.leaves().map((leaf) => ({ ...leaf, group: leaf.parent.data, ...fit(leaf) })))
      .join("g")
      .attr("fill", ({ group }) => (group.from >= 14 ? "var(--color-paper)" : "var(--color-ink)"))
      .on("pointerenter", (_, { x0, x1, y0, y1, data }) =>
        tooltip.show((x0 + x1) / 2, (y0 + y1) / 2, [
          data.name,
          `The plan costs ${formatTime(data.days)} of money`,
          `${formatShare(data.population, total)}${all ? "" : " in the parts of the world you chose"}`,
        ]),
      )
      .on("pointerleave", () => tooltip.hide());
    // Gaps are drawn over the tiles, so that the areas stay exact.
    tiles
      .append("rect")
      .attr("x", ({ x0 }) => x0)
      .attr("y", ({ y0 }) => y0)
      .attr("width", ({ x0, x1 }) => x1 - x0)
      .attr("height", ({ y0, y1 }) => y1 - y0)
      .attr("fill", ({ group }) => group.color)
      .attr("stroke", "var(--color-paper)")
      .attr("stroke-width", ({ x0, x1, y0, y1 }) => (Math.min(x1 - x0, y1 - y0) < 6 ? 0.5 : 1));
    const middle = ({ x0, x1 }) => (x0 + x1) / 2;
    const center = ({ y0, y1 }) => (y0 + y1) / 2;
    tiles
      .filter(({ name }) => name)
      .append("text")
      .attr("pointer-events", "none")
      .attr("text-anchor", "middle")
      .attr("x", middle)
      .attr("y", (leaf) => center(leaf) + (leaf.days ? -leaf.size * 0.1 : leaf.size * 0.35))
      .attr("font-size", ({ size }) => size)
      .attr("font-weight", 700)
      .text(({ data }) => data.name);
    tiles
      .filter(({ days }) => days)
      .append("text")
      .attr("pointer-events", "none")
      .attr("text-anchor", "middle")
      .attr("x", middle)
      .attr("y", (leaf) => center(leaf) + Math.max(10, leaf.size * 0.65) + leaf.size * 0.12)
      .attr("font-size", ({ size }) => Math.max(10, size * 0.65))
      .text(({ data }) => formatTime(data.days));
    svg
      .append("g")
      .attr("pointer-events", "none")
      .selectAll("rect")
      .data(root.children)
      .join("rect")
      .attr("x", ({ x0 }) => x0)
      .attr("y", ({ y0 }) => y0)
      .attr("width", ({ x0, x1 }) => x1 - x0)
      .attr("height", ({ y0, y1 }) => y1 - y0)
      .attr("fill", "none")
      .attr("stroke", "var(--color-paper)")
      .attr("stroke-width", 5);

    return () => svg.selectAll("*").remove();
  }, [width, shown]);

  return (
    <div class="space-y-3 py-2">
      <div class="grid grid-cols-5 gap-x-2 sm:gap-x-4" role="group" aria-label="Days of money">
        {groups.map(({ label, color, count, inside }) => {
          const on = chosenBands.has(label);
          return (
            <button
              key={label}
              type="button"
              aria-pressed={on}
              onClick={() => chosenBands.toggle(label)}
              class="flex cursor-pointer flex-col items-start border-t-8 pt-1 text-left text-xs leading-tight hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 aria-[pressed=false]:border-dashed aria-[pressed=false]:opacity-50"
              style={{ borderColor: color }}
            >
              <span class="block text-xl leading-tight font-bold text-ink">
                {!on && "+ "}
                {inside.length && !count ? "<1" : count}%
              </span>
              {label}
            </button>
          );
        })}
      </div>
      <div ref={viewport} class="min-w-0">
        <svg
          ref={plot}
          class="block w-full"
          height={height}
          role="img"
          aria-label="Map of tiles, one per country. The table below has the same countries and days."
        />
      </div>
      <ToggleRow title="Regions">
        {regions.map(({ id, name }) => (
          <Toggle key={id} on={chosenRegions.has(id)} onToggle={() => chosenRegions.toggle(id)}>
            {name}
          </Toggle>
        ))}
      </ToggleRow>
      <p class="text-xs text-ink-soft">
        Press a color or a part of the world to remove it or add it. The percentages are shares of
        the people in the parts of the world that are on.
      </p>
    </div>
  );
}

const columns = [
  { label: "Country", cell: ({ name }) => name },
  {
    label: "Median per month",
    cell: ({ measure, monthly }) =>
      `${measure === "consumption" ? "*" : ""}${formatDollars(monthly)}`,
    number: true,
  },
  { label: "The plan costs", cell: ({ days }) => formatTime(days), number: true, strong: true },
  { label: "Official access to", cell: ({ served }) => service[served], wide: true },
];

function Countries() {
  const [query, setQuery] = useState("");

  return (
    <div class="mt-4 space-y-3 border-t border-ink/25 pt-4">
      <SearchBox query={query} onQuery={setQuery} />
      <CountryTable
        rows={findCountries(economies, query)}
        columns={columns}
        label="Cost of the plan in every country"
      />
      <p class="text-xs text-ink-soft">* What people spend. The others are what people earn.</p>
    </div>
  );
}

export function PlanDays() {
  return (
    <>
      <CountryMap />
      <Countries />
    </>
  );
}
