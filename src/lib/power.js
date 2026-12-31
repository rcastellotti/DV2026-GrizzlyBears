import { format, interpolateRgbBasis, scaleLog } from "d3";
import energy from "@/data/energy.json";

/* ───────────────────────────── Constants ───────────────────────────── */

const meta = energy.meta;
const countries = energy.countries;

export const YEARS = meta.years;
export const Y_MIN = meta.yearMin;
export const Y_MAX = meta.yearMax;
export const Y_DEFAULT = meta.defaultYear;
export const UNIT = meta.unit;
export const AI_ERA_START = 2023; // ChatGPT launched in Nov 2022; 2023 onward is the AI-era window
export const JUMP_MIN_YEAR = 2022; // start the annual-change view in 2022 to leave out 2019–2021 COVID swings and rebound
export const JUMP_METRIC = "demand"; // the AI-era lens always stays on demand
export const SCATTER_MIN_TWH = 100; // scatter includes demand OR production above this

export const METRIC_WORD = { demand: "demand", generation: "production" };
export const METRIC_TITLE = { demand: "demanded", generation: "produced" };
export const METRIC_LABEL = { demand: "Demand", generation: "Production" };

export const CONTINENT_META = [
  { name: "Africa", color: "#a35c36" },
  { name: "Asia", color: "#376f93" },
  { name: "Europe", color: "#438363" },
  { name: "North America", color: "#815b98" },
  { name: "Oceania", color: "#9b7428" },
  { name: "South America", color: "#ad5065" },
];
export const CONTINENT_COLORS = Object.fromEntries(
  CONTINENT_META.map(({ name, color }) => [name, color]),
);

export const ACCENT = { demand: "#cda959", generation: "#6a95ad" };
export const ACCENT_DARK = { demand: "#8a6522", generation: "#416d86" };
export const NEGATIVE = "#ba746b";
export const NEGATIVE_DARK = "#9a5049";
export const NO_DATA_FILL = "#d8d8d0";

const SHORT_NAMES = {
  "Taiwan (China)": "Taiwan",
  "Hong Kong (SAR of China)": "Hong Kong",
  "Macao (SAR of China)": "Macao",
  "Palestine (State of)": "Palestine",
  "Congo (DRC)": "DR Congo",
  "Tanzania (the United Republic of)": "Tanzania",
  "Cook Islands (the)": "Cook Islands",
  "Falkland Islands (Malvinas)": "Falkland Is.",
  "Bosnia Herzegovina": "Bosnia & Herz.",
  "Trinidad and Tobago": "Trinidad & Tobago",
  "United Arab Emirates": "UAE",
};

/* ───────────────────────────── Formatting ───────────────────────────── */

export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
  );

export const shortName = (name) => SHORT_NAMES[name] || name;

export function fmtTWh(value) {
  const abs = Math.abs(value);
  if (abs >= 10) return format(",.1f")(value);
  if (abs >= 1) return format(",.2f")(value);
  return format(",.3f")(value);
}

export function fmtBig(value) {
  return Math.abs(value) >= 1000 ? format(",.0f")(value) : fmtTWh(value);
}

export function fmtSigned(value) {
  if (Math.abs(value) < 0.05) return `±${fmtTWh(0)}`;
  return (value > 0 ? "+" : "−") + fmtTWh(Math.abs(value));
}

export function fmtSignedBig(value) {
  if (Math.abs(value) < 0.05) return `±${fmtTWh(0)}`;
  return (value > 0 ? "+" : "−") + fmtBig(Math.abs(value));
}

export const fmtPct = (value) => `${format(".1f")(value)}%`;
export const fmtSignedPct = (value) =>
  `${value >= 0 ? "+" : "−"}${Math.abs(value).toFixed(1)}%`;
export const scopeLabel = (continent) => continent || "World";

/* ───────────────────────────── Data model ───────────────────────────── */

const byIso = new Map(countries.map((country) => [country.iso3, country]));
export const countryByIso = (iso3) => byIso.get(iso3);
export const allCountries = countries;

export const yearIndex = (year) => year - Y_MIN;

const rowsCache = new Map();
const rowMapCache = new Map();

export function yearRows(year) {
  if (rowsCache.has(year)) return rowsCache.get(year);
  const index = yearIndex(year);
  const rows = [];
  for (const country of countries) {
    const demand = country.demand[index];
    const generation = country.generation[index];
    if (demand == null || generation == null || demand <= 0 || generation <= 0) continue;
    rows.push({
      iso3: country.iso3,
      name: country.name,
      short: shortName(country.name),
      continent: country.continent,
      demand,
      generation,
      balance: generation - demand,
      ratio: generation / demand,
    });
  }
  [...rows]
    .sort((a, b) => b.demand - a.demand)
    .forEach((row, position) => {
      row.rankDemand = position + 1;
    });
  [...rows]
    .sort((a, b) => b.generation - a.generation)
    .forEach((row, position) => {
      row.rankGen = position + 1;
    });
  rowsCache.set(year, rows);
  return rows;
}

export function yearRowMap(year) {
  if (rowMapCache.has(year)) return rowMapCache.get(year);
  const map = new Map(yearRows(year).map((row) => [row.iso3, row]));
  rowMapCache.set(year, map);
  return map;
}

const scopeCache = new Map();

export function scopeRows(year, continent) {
  const key = `${year}|${continent || "all"}`;
  if (scopeCache.has(key)) return scopeCache.get(key);
  const rows = yearRows(year);
  const scoped = continent ? rows.filter((row) => row.continent === continent) : rows;
  scopeCache.set(key, scoped);
  return scoped;
}

// Scatter subset: countries whose demand OR production reaches 100 TWh.
export function scatterRows(year, continent) {
  return scopeRows(year, continent).filter(
    (row) => row.demand >= SCATTER_MIN_TWH || row.generation >= SCATTER_MIN_TWH,
  );
}

export function topCountries(year, continent, metric, count) {
  return [...scopeRows(year, continent)]
    .sort((a, b) => b[metric] - a[metric])
    .slice(0, count);
}

export function computeJumpData(continent) {
  const allChanges = [];
  for (let index = 1; index < YEARS.length; index++) {
    // Compare the same set of countries in both years so partial reporting
    // (notably 2025, with 95 countries versus 194 in 2024) cannot masquerade
    // as a year-over-year change.
    let prev = 0;
    let cur = 0;
    for (const country of countries) {
      if (continent && country.continent !== continent) continue;
      const prevValue = country[JUMP_METRIC][index - 1];
      const curValue = country[JUMP_METRIC][index];
      if (prevValue == null || curValue == null || prevValue <= 0 || curValue <= 0) continue;
      prev += prevValue;
      cur += curValue;
    }
    if (!prev || !cur) continue;
    allChanges.push({
      year: YEARS[index],
      prev,
      cur,
      twh: cur - prev,
      pct: (cur / prev - 1) * 100,
    });
  }
  // Leave out the 2019–2021 COVID swing and rebound so the chart focuses on 2022 onward.
  const changes = allChanges.filter((change) => change.year >= JUMP_MIN_YEAR);
  const best = changes.reduce((a, b) => (b.twh > a.twh ? b : a), changes[0]);
  const bestPct = changes.reduce((a, b) => (b.pct > a.pct ? b : a), changes[0]);
  const aiChanges = changes.filter((change) => change.year >= AI_ERA_START);
  const aiBest = aiChanges.reduce((a, b) => (b.twh > a.twh ? b : a), aiChanges[0] || best);
  const aiTotal = aiChanges.reduce((sum, change) => sum + change.twh, 0);
  return { changes, best, bestPct, aiBest, aiTotal };
}

export function pearson(xs, ys) {
  const n = xs.length;
  if (n < 3) return null;
  let meanX = 0;
  let meanY = 0;
  for (let index = 0; index < n; index++) {
    meanX += xs[index];
    meanY += ys[index];
  }
  meanX /= n;
  meanY /= n;
  let sumXY = 0;
  let sumXX = 0;
  let sumYY = 0;
  for (let index = 0; index < n; index++) {
    const dx = xs[index] - meanX;
    const dy = ys[index] - meanY;
    sumXY += dx * dy;
    sumXX += dx * dx;
    sumYY += dy * dy;
  }
  return sumXX > 0 && sumYY > 0 ? sumXY / Math.sqrt(sumXX * sumYY) : null;
}

/* ───────────────────────────── Colour scales ───────────────────────────── */

const DEMAND_STOPS = ["#f5ecd9", "#e8d4a4", "#d9b56d", "#c99643", "#aa6d30", "#7d4428", "#4b2a22"];
const GENERATION_STOPS = [
  "#e6eff3",
  "#c3d9e5",
  "#93bbcf",
  "#6a95ad",
  "#497891",
  "#305a72",
  "#1f3d51",
];
export const DEMAND_RAMP = DEMAND_STOPS;
export const GENERATION_RAMP = GENERATION_STOPS;

const demandInterp = interpolateRgbBasis(DEMAND_STOPS);
const generationInterp = interpolateRgbBasis(GENERATION_STOPS);
export const metricInterp = (metric) =>
  metric === "demand" ? demandInterp : generationInterp;

const mapLog = scaleLog().domain([0.1, 10500]).range([0, 1]).clamp(true);

export function metricColor(metric, value) {
  if (value == null || !isFinite(value) || value <= 0) return NO_DATA_FILL;
  return metricInterp(metric)(mapLog(value));
}

/* ───────────────────────────── Tooltip HTML ───────────────────────────── */

const TT = {
  head: "tt-head mb-[7px] flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5",
  name: "tt-name min-w-0 font-mono text-[13px] leading-[1.25] font-bold tracking-[-0.01em] text-ink wrap-anywhere",
  cont: "tt-cont inline-flex flex-none items-center gap-[5px] text-[10px] whitespace-nowrap text-graphite",
  grid: "tt-grid grid grid-cols-2 gap-2 border-y border-ink/15 py-[7px]",
  cellLabel:
    "tt-cell-label mb-0.5 block text-[9px] font-bold tracking-[0.08em] text-graphite uppercase",
  cellVal:
    "tt-cell-val block font-mono text-[13px] leading-[1.2] font-bold whitespace-nowrap tabular-nums",
  unit: "ml-0.5 font-sans text-[9.5px] font-medium text-graphite",
  balance:
    "tt-balance mt-[7px] flex items-center justify-between gap-2.5 px-[7px] py-[5px] text-[11px] font-semibold",
  balanceStrong: "font-mono text-[11.5px] font-bold whitespace-nowrap tabular-nums",
  foot: "tt-foot text-[10.5px] leading-[1.5] text-graphite [&_b]:font-bold [&_b]:text-ink",
};

const VALUE_TONE = {
  demand: "text-amber-dark",
  generation: "text-blue-dark",
  surplus: "text-surplus",
  deficit: "text-deficit",
};

const BALANCE_TONE = {
  surplus: "bg-[rgba(67,131,99,0.12)] text-surplus",
  deficit: "bg-[rgba(186,116,107,0.15)] text-deficit-dark",
  balanced: "bg-[rgba(24,24,24,0.06)] text-graphite",
};

export function countryTooltipHTML(row) {
  const col = CONTINENT_COLORS[row.continent] || "#858580";
  const balanced = Math.abs(row.balance) < 0.05;
  const cls = balanced ? "balanced" : row.balance > 0 ? "surplus" : "deficit";
  const word = balanced ? "Balanced" : row.balance > 0 ? "Net exporter" : "Net importer";
  const arrow = balanced ? "•" : row.balance > 0 ? "▲" : "▼";
  const cover =
    row.ratio >= 1
      ? `Produces <b>${(row.ratio * 100).toFixed(1)}%</b> of the electricity it uses`
      : `Own production covers <b>${(row.ratio * 100).toFixed(1)}%</b> of demand`;
  return `
    <div class="${TT.head}">
      <span class="${TT.name}">${escapeHtml(row.name)}</span>
      <span class="${TT.cont}"><i class="inline-block size-[7px] rounded-full" style="background:${col}"></i>${escapeHtml(row.continent)}</span>
    </div>
    <div class="${TT.grid}">
      <div>
        <span class="${TT.cellLabel}">Demand</span>
        <span class="${TT.cellVal} ${VALUE_TONE.demand}">${fmtTWh(row.demand)}<small class="${TT.unit}">TWh</small></span>
      </div>
      <div>
        <span class="${TT.cellLabel}">Production</span>
        <span class="${TT.cellVal} ${VALUE_TONE.generation}">${fmtTWh(row.generation)}<small class="${TT.unit}">TWh</small></span>
      </div>
    </div>
    <div class="${TT.balance} ${BALANCE_TONE[cls]}">
      <span>${arrow} ${word}</span>
      <b class="${TT.balanceStrong}">${fmtSigned(row.balance)} TWh</b>
    </div>
    <div class="${TT.foot} mt-[7px]">
      ${cover} · ranked <b>#${row.rankDemand}</b> in demand, <b>#${row.rankGen}</b> in production
    </div>`;
}

export function noDataTooltipHTML(name, year) {
  return `
    <div class="${TT.head}">
      <span class="${TT.name}">${escapeHtml(name)}</span>
    </div>
    <div class="${TT.foot} mt-0.5">
      No demand or production data reported for <b>${year}</b>.
    </div>`;
}

export function jumpYearTooltipHTML(change, scope, selectedYear) {
  const cls = change.pct >= 0 ? "demand" : "deficit";
  const era = change.year >= AI_ERA_START ? " · AI era" : "";
  return `
    <div class="${TT.head}">
      <span class="${TT.name}">${change.year}</span>
      <span class="${TT.cont}">${escapeHtml(scope)} · demand${era}</span>
    </div>
    <div class="${TT.grid}">
      <div>
        <span class="${TT.cellLabel}">YoY change</span>
        <span class="${TT.cellVal} ${VALUE_TONE[cls]}">${fmtSignedPct(change.pct)}</span>
      </div>
      <div>
        <span class="${TT.cellLabel}">${change.twh >= 0 ? "Added" : "Lost"}</span>
        <span class="${TT.cellVal} ${VALUE_TONE[cls]}">${fmtSigned(change.twh)}<small class="${TT.unit}">TWh</small></span>
      </div>
    </div>
    <div class="${TT.foot} mt-[7px]">
      Demand among countries reporting in both years moved from
      <b>${fmtBig(change.prev)}</b> TWh in ${change.year - 1} to
      <b>${fmtBig(change.cur)}</b> TWh in ${change.year}.
      ${
        change.year === selectedYear
          ? `${change.year} is currently loaded.`
          : `Click to load ${change.year} in the dashboard.`
      }
    </div>`;
}

/* ───────────────────────────── Motion ───────────────────────────── */

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function animateSelection(selection, animate, duration, ease) {
  return animate ? selection.transition().duration(duration).ease(ease) : selection;
}
