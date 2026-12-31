import { useEffect, useRef } from "preact/hooks";
import {
  axisBottom,
  axisLeft,
  format,
  interpolateRgbBasis,
  scaleLinear,
  scaleLog,
  select,
} from "d3";
import { Chart } from "@/components/Chart";
import { usePower } from "@/components/PowerProvider";
import { useChartWidth } from "@/lib/useChartWidth";

const SOURCE_URL = "https://www.datacenterairpollution.com/";
const SOURCE_DATA_URL = "https://www.datacenterairpollution.com/data/scores.json";
const SOURCE_DATE = "30 December 2026";

/*
 * Climate Power / Cleanview, Data Center Air Pollution Tracker.
 * Snapshot from https://www.datacenterairpollution.com/data/scores.json
 * (generated 30 December 2026; covers planned and operating US data centers).
 *
 * sites       <- factor1_btm.total_sites (tracked data-center sites/projects)
 * btmSites    <- factor1_btm.btm_sites (sites with behind-the-meter gas)
 * avgCo2      <- factor2_grid.avg_co2_lb_per_mwh (average grid CO2, lb/MWh)
 * score       <- final_score (0–100 clean-energy score)
 * btmScore    <- factor1_btm.score
 * gridScore   <- factor2_grid.score
 * btmMw       <- factor1_btm.btm_mw
 * portfolioMw <- factor1_btm.portfolio_mw
 */
export const HYPERSCALERS = [
  { company: "Amazon", sites: 188, btmSites: 3, avgCo2: 711.7, score: 63.9, btmScore: 91.7, gridScore: 36.0, btmMw: 5572.9, portfolioMw: 67314.3 },
  { company: "Microsoft", sites: 91, btmSites: 5, avgCo2: 765.3, score: 58.3, btmScore: 87.3, gridScore: 29.3, btmMw: 3122.6, portfolioMw: 24516.3 },
  { company: "Meta", sites: 50, btmSites: 8, avgCo2: 810.9, score: 56.3, btmScore: 89.0, gridScore: 23.6, btmMw: 3280.0, portfolioMw: 29898.3 },
  { company: "Google", sites: 83, btmSites: 6, avgCo2: 817.9, score: 54.3, btmScore: 85.8, gridScore: 22.8, btmMw: 5192.9, portfolioMw: 36662.1 },
  { company: "OpenAI", sites: 15, btmSites: 3, avgCo2: 804.2, score: 52.8, btmScore: 81.1, gridScore: 24.5, btmMw: 4630.5, portfolioMw: 24464.8 },
  { company: "Anthropic", sites: 18, btmSites: 5, avgCo2: 808.5, score: 50.9, btmScore: 77.8, gridScore: 23.9, btmMw: 3309.0, portfolioMw: 14920.6 },
  { company: "xAI", sites: 5, btmSites: 3, avgCo2: 747.5, score: 50.0, btmScore: 68.4, gridScore: 31.6, btmMw: 3011.8, portfolioMw: 9524.0 },
  { company: "Oracle", sites: 18, btmSites: 6, avgCo2: 766.5, score: 39.5, btmScore: 49.8, gridScore: 29.2, btmMw: 4969.8, portfolioMw: 9900.3 },
];

const MAX_CO2 = Math.max(...HYPERSCALERS.map((row) => row.avgCo2));
const X_TICKS = [5, 10, 20, 50, 100, 200];
const Y_TICKS = [3, 4, 5, 6, 7, 8];
const Y_DOMAIN = [2.4, 9.0];
const fmtInt = format(",");

/* Red (low) → green (high) clean-energy score, 0–100.
   The green stops are weighted toward the middle of the scale so the
   40–64 band occupied by these eight companies still reads red→green. */
const scoreStops = ["#b1322b", "#d9553a", "#e6a25c", "#a9c47c", "#4f9b66", "#2a7449"];
const scoreBasis = interpolateRgbBasis(scoreStops);
const scorePosition = scaleLinear()
  .domain([0, 0.35, 0.5, 0.6, 0.75, 1])
  .range([0, 0.2, 0.4, 0.6, 0.8, 1])
  .clamp(true);
const scoreAt = (t) => scoreBasis(scorePosition(t));
const scoreColor = (t) => scoreAt(Math.max(0, Math.min(1, t)));
const GRADIENT_CSS = `linear-gradient(90deg, ${[0, 0.2, 0.35, 0.5, 0.6, 0.75, 1]
  .map((t) => scoreColor(t))
  .join(", ")})`;

const TT = {
  head: "tt-head mb-[7px] flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5",
  name: "tt-name min-w-0 font-mono text-[13px] leading-[1.25] font-bold tracking-[-0.01em] text-ink",
  tag: "tt-cont inline-flex flex-none items-center gap-[5px] text-[10px] whitespace-nowrap text-graphite",
  grid: "tt-grid grid grid-cols-2 gap-2 border-y border-ink/15 py-[7px]",
  cellLabel:
    "tt-cell-label mb-0.5 block text-[9px] font-bold tracking-[0.08em] text-graphite uppercase",
  cellVal:
    "tt-cell-val block font-mono text-[13px] leading-[1.2] font-bold whitespace-nowrap tabular-nums",
  unit: "ml-0.5 font-sans text-[9.5px] font-medium text-graphite",
  foot: "tt-foot text-[10.5px] leading-[1.5] text-graphite [&_b]:font-bold [&_b]:text-ink",
};

function bubbleTip(row) {
  const dot = `<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${scoreColor(
    row.score / 100,
  )};border:1px solid rgba(24,24,24,.28)"></span>`;
  return `
    <div class="${TT.head}">
      <span class="${TT.name}">${row.company}</span>
      <span class="${TT.tag}">${dot}Clean-energy score ${row.score.toFixed(1)}/100</span>
    </div>
    <div class="${TT.grid}">
      <div>
        <span class="${TT.cellLabel}">Data centers</span>
        <span class="${TT.cellVal}">${fmtInt(row.sites)}</span>
      </div>
      <div>
        <span class="${TT.cellLabel}">BTM gas installations</span>
        <span class="${TT.cellVal}">${row.btmSites}</span>
      </div>
      <div>
        <span class="${TT.cellLabel}">Avg emissions</span>
        <span class="${TT.cellVal}">${Math.round(row.avgCo2)}<small class="${TT.unit}">lb CO₂/MWh</small></span>
      </div>
      <div>
        <span class="${TT.cellLabel}">BTM gas capacity</span>
        <span class="${TT.cellVal}">${fmtInt(Math.round(row.btmMw))}<small class="${TT.unit}">MW</small></span>
      </div>
    </div>
    <div class="${TT.foot} mt-[7px]">Clean-energy score is the average of <b>BTM ${row.btmScore.toFixed(1)}</b> and <b>grid ${row.gridScore.toFixed(1)}</b>. On-site gas is <b>${fmtInt(Math.round(row.btmMw))} MW</b> of a <b>${fmtInt(Math.round(row.portfolioMw))} MW</b> US data-center portfolio.</div>`;
}

function bubbleAria(row) {
  return `${row.company}: clean-energy score ${row.score.toFixed(1)} out of 100, ${row.sites} data centers, ${row.btmSites} behind-the-meter gas installations, average grid emissions ${Math.round(row.avgCo2)} pounds of CO2 per megawatt-hour.`;
}

const SVG_LABEL = `Bubble scatter plot of eight US hyperscalers: data centers on a logarithmic x-axis, behind-the-meter (BTM) gas installations on the y-axis, bubble area proportional to average grid emissions, and colour showing the clean-energy score from red (low) to green (high). ${HYPERSCALERS.map(
  (row) =>
    `${row.company}: ${row.sites} data centers, ${row.btmSites} BTM gas installations, ${Math.round(row.avgCo2)} pounds CO2 per megawatt-hour average emissions, score ${row.score.toFixed(1)} of 100`,
).join("; ")}.`;

/* Manual label sides keep the eight company names clear of bubbles and each other. */
const LABEL_SIDE = {
  Amazon: "left",
  Microsoft: "below",
  Google: "above",
  Meta: "right",
  OpenAI: "right",
  Anthropic: "right",
  xAI: "above",
  Oracle: "right",
};

const COMPACT_BREAK = 560;
const radiusFor = (value, width) =>
  (width < COMPACT_BREAK ? 13 : 21) * Math.sqrt(value / MAX_CO2);

export function HyperscalerAirPollution({ class: className = "", detailed = false }) {
  const { showTooltip, moveTooltip, hideTooltip } = usePower();
  const frameRef = useRef(null);
  const svgRef = useRef(null);
  const width = useChartWidth(frameRef, 250);

  useEffect(() => {
    if (width <= 80) return;
    const svg = select(svgRef.current);
    const compact = width < COMPACT_BREAK;
    const height = compact ? 416 : 468;
    const margin = compact
      ? { top: 20, right: 16, bottom: 62, left: 48 }
      : { top: 28, right: 30, bottom: 72, left: 68 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const x = scaleLog().domain([3, 300]).range([0, innerW]);
    const y = scaleLinear().domain(Y_DOMAIN).range([innerH, 0]);

    svg.selectAll("*").remove();
    svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("width", width)
      .attr("height", height)
      .attr("role", "group")
      .attr("aria-label", SVG_LABEL);

    /* Clean white plot sheet */
    svg
      .append("rect")
      .attr("data-hyper-bg", "true")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", width)
      .attr("height", height)
      .attr("fill", "#ffffff");

    const plot = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    /* Subtle gridlines */
    plot
      .append("g")
      .attr("data-hyper-grid", "y")
      .selectAll("line")
      .data(Y_TICKS)
      .join("line")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", (d) => y(d))
      .attr("y2", (d) => y(d))
      .attr("stroke", "#e9e8e3")
      .attr("stroke-width", 0.8);
    plot
      .append("g")
      .attr("data-hyper-grid", "x")
      .selectAll("line")
      .data(X_TICKS)
      .join("line")
      .attr("x1", (d) => x(d))
      .attr("x2", (d) => x(d))
      .attr("y1", 0)
      .attr("y2", innerH)
      .attr("stroke", "#eeece7")
      .attr("stroke-width", 0.8);

    /* Axes */
    const tickSize = compact ? 9.5 : 10.5;
    plot
      .append("g")
      .attr("data-hyper-axis", "x")
      .attr("transform", `translate(0,${innerH})`)
      .call(axisBottom(x).tickValues(X_TICKS).tickFormat(format("d")).tickSize(0).tickPadding(8))
      .call((g) => {
        g.select(".domain")
          .attr("stroke", "var(--color-graphite)")
          .attr("stroke-opacity", 0.55)
          .attr("stroke-width", 1);
        g.selectAll(".tick line").remove();
        g.selectAll(".tick text")
          .attr("fill", "var(--color-graphite)")
          .attr("font-size", tickSize)
          .attr("font-weight", 500);
      });
    plot
      .append("g")
      .attr("data-hyper-axis", "y")
      .call(axisLeft(y).tickValues(Y_TICKS).tickFormat(format("d")).tickSize(0).tickPadding(8))
      .call((g) => {
        g.select(".domain")
          .attr("stroke", "var(--color-graphite)")
          .attr("stroke-opacity", 0.55)
          .attr("stroke-width", 1);
        g.selectAll(".tick line").remove();
        g.selectAll(".tick text")
          .attr("fill", "var(--color-graphite)")
          .attr("font-size", tickSize)
          .attr("font-weight", 500);
      });

    /* Axis titles */
    plot
      .append("text")
      .attr("data-hyper-axis-title", "x")
      .attr("x", innerW / 2)
      .attr("y", innerH + (compact ? 40 : 46))
      .attr("text-anchor", "middle")
      .attr("font-size", compact ? 10 : 10.5)
      .attr("font-weight", 600)
      .attr("fill", "var(--color-ink-soft)")
      .text(compact ? "Data centers (log scale)" : "Number of data centers (log scale)");
    plot
      .append("text")
      .attr("data-hyper-axis-title", "y")
      .attr("transform", `translate(${compact ? -34 : -48},${innerH / 2}) rotate(-90)`)
      .attr("text-anchor", "middle")
      .attr("font-size", compact ? 10 : 10.5)
      .attr("font-weight", 600)
      .attr("fill", "var(--color-ink-soft)")
      .text("Behind-the-meter (BTM) gas installations");

    /* Bubbles: area ∝ average grid emissions, colour = clean-energy score */
    const bubbles = plot
      .append("g")
      .attr("data-hyper-bubbles", "true")
      .selectAll("circle")
      .data(HYPERSCALERS)
      .join("circle")
      .attr("data-bubble", (d) => d.company)
      .attr("data-sites", (d) => d.sites)
      .attr("data-btm", (d) => d.btmSites)
      .attr("data-avg-co2", (d) => d.avgCo2)
      .attr("data-score", (d) => d.score)
      .attr("cx", (d) => x(d.sites))
      .attr("cy", (d) => y(d.btmSites))
      .attr("r", (d) => radiusFor(d.avgCo2, width))
      .attr("fill", (d) => scoreColor(d.score / 100))
      .attr("fill-opacity", 0.92)
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 2.2)
      .attr(
        "class",
        "hyper-bubble cursor-pointer outline-none transition-[stroke-width] duration-150 hover:stroke-ink hover:[stroke-width:2.4px] focus-visible:stroke-ink focus-visible:[stroke-width:2.4px]",
      )
      .attr("tabindex", 0)
      .attr("role", "img")
      .attr("aria-label", (d) => bubbleAria(d))
      .on("pointerenter", function (event, d) {
        showTooltip(bubbleTip(d), event);
      })
      .on("pointermove", function (event) {
        moveTooltip(event);
      })
      .on("pointerleave", function () {
        hideTooltip();
      })
      .on("focus", function (event, d) {
        const box = this.getBoundingClientRect();
        showTooltip(bubbleTip(d), {
          clientX: box.left + box.width / 2,
          clientY: box.top + box.height / 2,
        });
      })
      .on("blur", function () {
        hideTooltip();
      });

    bubbles.order();

    /* Direct company labels */
    const labels = plot
      .append("g")
      .attr("data-hyper-labels", "true")
      .attr("pointer-events", "none")
      .selectAll("text")
      .data(HYPERSCALERS)
      .join("text")
      .attr("data-bubble-label", (d) => d.company)
      .attr("font-size", compact ? 10 : 11)
      .attr("font-weight", 700)
      .attr("fill", "var(--color-ink)")
      .attr("paint-order", "stroke")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 3)
      .attr("stroke-linejoin", "round")
      .attr("pointer-events", "none")
      .text((d) => d.company);

    labels.each(function (d) {
      const cx = x(d.sites);
      const cy = y(d.btmSites);
      const r = radiusFor(d.avgCo2, width);
      let side = LABEL_SIDE[d.company];
      if (compact) {
        if (d.company === "Anthropic" || d.company === "Oracle") side = "left";
        if (d.company === "Amazon") side = "below";
      }
      let lx = cx;
      let ly = cy + 4;
      let anchor = "start";
      if (side === "left") {
        lx = cx - r - 8;
        anchor = "end";
      } else if (side === "right") {
        lx = cx + r + 8;
      } else if (side === "above") {
        ly = cy - r - 9;
        anchor = "middle";
      } else if (side === "below") {
        ly = cy + r + 14;
        anchor = "middle";
      }
      select(this).attr("x", lx).attr("y", ly).attr("text-anchor", anchor);
    });

    return () => hideTooltip();
  }, [width, showTooltip, moveTooltip, hideTooltip]);

  return (
    <Chart
      id="hyperscaler-air-pollution"
      detailed={detailed}
      class={className}
      title="US hyperscalers: clean power vs on-site gas"
      description="Eight US hyperscalers compared: data centers on the x-axis, behind-the-meter (BTM) gas installations on the y-axis, bubble area proportional to average grid emissions, and colour for the 0–100 clean-energy score (red = low, green = high). Data from Climate Power’s Data Center Air Pollution Tracker, accessed 30 December 2026."
      details={
        <>
          <p>
            <b>How to read it.</b> Each bubble is one of the eight hyperscaler companies with
            tracked US data centers. Left to right is the number of US data centers, planned and
            operating, on a logarithmic axis so the smaller portfolios stay readable beside
            Amazon’s 188. Bottom to top is the number of behind-the-meter (BTM) gas installations.
            Bubble area is proportional to average grid emissions (lbs CO₂ per MWh across
            grid-connected projects), and colour is the clean-energy score from 0 (red) to 100
            (green). Hover or focus any bubble for exact values.
          </p>
          <p>
            <b>What the score means.</b> The clean-energy score is the simple average of two
            equally weighted factors. The BTM factor falls as a larger share of a company’s US
            data-center power capacity is on-site gas (0% BTM = 100; 100% = 0). The grid factor
            scales average grid carbon intensity from 200 lb CO₂/MWh (score 100) to 1,000 lb
            CO₂/MWh (score 0). The y-axis counts BTM installations; the BTM factor weights their
            capacity, so a company with fewer installations can still have a lower BTM factor.
          </p>
          <p>
            <b>Scope and caveats.</b> The tracker covers all planned and operating US data centers
            tracked by Cleanview, with grid pollution data from EPA eGrid. It is US-only and a
            snapshot (accessed 30 December 2026), so it does not describe global operations or
            trends over time. Stargate projects are attributed to both OpenAI and Oracle, and
            Anthropic’s portfolio includes facilities where Anthropic is a known tenant. “Data
            centers” here means tracked sites/projects, not individual buildings; average
            emissions cover grid-connected projects and are not lifecycle emissions. This chart
            ignores the dashboard’s year, metric and continent filters.
          </p>
        </>
      }
      captionClass="mt-3"
      caption={
        <>
          <p class="text-xs leading-relaxed text-ink-soft">
            Amazon has by far the most US data centers (<b>188</b>) and the lowest average grid
            emissions (<b>712 lb CO₂/MWh</b>), while Meta has the most behind-the-meter gas
            installations (<b>8</b>). Oracle scores lowest on clean energy (<b>40/100</b>). The
            x-axis is logarithmic so smaller portfolios stay readable.
          </p>
          <p class="mt-2 border-t border-dashed border-steel pt-2 text-[11px] leading-relaxed text-graphite">
            Planned and operating US data centers tracked by Cleanview, with grid emissions from
            EPA eGrid. Bubble area ∝ average grid CO₂ intensity across grid-connected projects;
            colour = clean-energy score (0–100), a simple average of the BTM and grid factors. US
            snapshot accessed 30 December 2026.
          </p>
        </>
      }
      source={
        <>
          Climate Power,{" "}
          <a href={SOURCE_URL} target="_blank" rel="noreferrer">
            Data Center Air Pollution Tracker
          </a>{" "}
          (underlying data from Cleanview and EPA eGrid), accessed {SOURCE_DATE}
        </>
      }
      sourceNote={`Climate Power, Data Center Air Pollution Tracker, ${SOURCE_URL}, scores from ${SOURCE_DATA_URL} (generated and accessed 30 December 2026). Covers all planned and operating US data centers tracked by Cleanview, with grid pollution data from EPA's eGrid database. Data centers on the x axis = factor1_btm.total_sites (tracked sites/projects, not buildings); BTM gas installations on the y axis = factor1_btm.btm_sites. Bubble area is proportional to factor2_grid.avg_co2_lb_per_mwh, the average grid CO₂ intensity in lb CO₂/MWh across grid-connected projects; colour = final_score. Clean-energy score = simple average of factor1_btm.score (share of power capacity that is on-site BTM gas) and factor2_grid.score (linear from 200 lb CO₂/MWh = 100 to 1,000 lb CO₂/MWh = 0). Stargate projects are attributed to both OpenAI and Oracle; Anthropic projects include facilities where Anthropic is a known tenant. US scope only; the snapshot ignores the dashboard's year, metric and continent filters.`}
    >
      <div class="mx-auto w-full max-w-[840px]">
        <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 class="text-sm font-bold">Data centers, on-site gas and clean-energy score</h3>
          <span class="text-[10px] font-bold tracking-[0.08em] text-graphite uppercase">
            US data centers · hover bubbles
          </span>
        </div>

        <div class="mb-2.5 flex flex-col gap-1.5 text-[10px] leading-snug text-graphite sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
          <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span class="font-bold tracking-[0.08em] uppercase">Clean-energy score</span>
            <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span>0 low</span>
              <span
                class="inline-block h-2 w-24 border border-ink/10"
                style={{ background: GRADIENT_CSS }}
                aria-hidden="true"
              />
              <span>100 high</span>
            </span>
          </div>
          <div class="flex min-w-0 items-center gap-2">
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              class="shrink-0"
              aria-hidden="true"
            >
              <circle cx="9" cy="9" r="7" fill="#ebb85f" fill-opacity="0.9" stroke="#555550" stroke-width="1" />
            </svg>
            <span class="min-w-0">
              <b class="font-bold text-ink-soft">Bubble area</b> = average grid emissions
              (712–818 lb CO₂/MWh)
            </span>
          </div>
        </div>

        <div class="min-w-0 border border-ink/10 bg-white">
          <div ref={frameRef} class="min-w-0">
            <svg
              ref={svgRef}
              class="power-chart hyperscaler-svg block h-auto w-full overflow-visible"
            />
          </div>
        </div>
      </div>
    </Chart>
  );
}
