import { useEffect, useRef } from "preact/hooks";
import {
  axisBottom,
  axisLeft,
  easeCubicInOut,
  format,
  scaleLinear,
  scaleLog,
  select,
} from "d3";
import { Chart } from "@/components/Chart";
import { usePower } from "@/components/PowerProvider";
import { useChartWidth } from "@/lib/useChartWidth";
import {
  CONTINENT_COLORS,
  CONTINENT_META,
  SCATTER_MIN_TWH,
  pearson,
  prefersReducedMotion,
  scopeLabel,
  scatterRows,
} from "@/lib/power";

const DURATION = 440;
const tickNumber = format(",");

const scaleButtonBase =
  "border px-2 py-0.5 text-[10px] leading-[1.3] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue";
const scaleToggleClass = (active) =>
  `${scaleButtonBase} ${
    active
      ? "border-paper bg-paper text-ink"
      : "border-paper/35 bg-transparent text-paper/75 hover:border-paper/70 hover:text-paper"
  }`;

function labelCandidates(rows, narrow) {
  const picked = [];
  const seen = new Set();
  const add = (row) => {
    if (row && !seen.has(row.iso3)) {
      seen.add(row.iso3);
      picked.push(row);
    }
  };
  const topCount = narrow ? 5 : 8;
  const tradeCount = narrow ? 2 : 3;
  [...rows]
    .sort((a, b) => b.demand - a.demand)
    .slice(0, topCount)
    .forEach(add);
  [...rows]
    .sort((a, b) => b.balance - a.balance)
    .slice(0, tradeCount)
    .forEach(add);
  [...rows]
    .sort((a, b) => a.balance - b.balance)
    .slice(0, tradeCount)
    .forEach(add);
  return picked;
}

function placeLabels(rows, x, y, margin, innerWidth, innerHeight, narrow, annotations = []) {
  const points = rows.map((row) => ({
    x: margin.left + x(row.demand),
    y: margin.top + y(row.generation),
  }));
  const offsets = [
    [9, 4, "start"],
    [-9, 4, "end"],
    [0, -9, "middle"],
    [0, 16, "middle"],
    [8, -8, "start"],
    [-8, -8, "end"],
    [8, 14, "start"],
    [-8, 14, "end"],
  ];
  const placed = [];
  const result = [];

  for (const row of labelCandidates(rows, narrow)) {
    const px = margin.left + x(row.demand);
    const py = margin.top + y(row.generation);
    const text = row.short;
    const width = text.length * 6.1 + 2;
    let hit = null;

    for (const [dx, dy, anchor] of offsets) {
      const x0 = px + dx - (anchor === "end" ? width : anchor === "middle" ? width / 2 : 0);
      const y0 = py + dy - 10;
      const x1 = x0 + width;
      const y1 = y0 + 12;
      if (
        x0 < margin.left + 2 ||
        x1 > margin.left + innerWidth - 2 ||
        y0 < margin.top + 2 ||
        y1 > margin.top + innerHeight - 2
      ) {
        continue;
      }
      if (
        annotations.some(
          (box) =>
            !(x1 + 2 < box.x0 || x0 - 2 > box.x1 || y1 + 2 < box.y0 || y0 - 2 > box.y1),
        )
      ) {
        continue;
      }
      if (
        placed.some(
          (other) =>
            !(x1 + 3 < other.x0 || x0 - 3 > other.x1 || y1 + 2 < other.y0 || y0 - 2 > other.y1),
        )
      ) {
        continue;
      }
      let collides = false;
      for (const point of points) {
        if (Math.abs(point.x - px) < 0.01 && Math.abs(point.y - py) < 0.01) continue;
        if (
          point.x > x0 - 3 &&
          point.x < x1 + 3 &&
          point.y > y0 - 3 &&
          point.y < y1 + 3
        ) {
          collides = true;
          break;
        }
      }
      if (collides) continue;
      hit = { x0, y0, x1, y1 };
      break;
    }
    if (hit) {
      placed.push(hit);
      result.push({ d: row, text, x0: hit.x0, y0: hit.y0 });
    }
  }
  return result;
}

export function ProductionDemandScatter({ class: className = "", detailed = false }) {
  const {
    year,
    continent,
    scale,
    setScale,
    hovered,
    hoverCountry,
    leaveCountry,
    moveTooltip,
  } = usePower();
  const frameRef = useRef(null);
  const svgRef = useRef(null);
  const width = useChartWidth(frameRef, 280);
  const previousWidth = useRef(0);
  const hasRendered = useRef(false);

  useEffect(() => {
    if (width <= 80) return;
    const svg = select(svgRef.current);
    const height = Math.max(400, Math.min(580, Math.round(width * 0.72)));
    const sizeChanged =
      previousWidth.current !== width || svg.select("g.scatter-dots-layer").empty();
    const animate = !sizeChanged && hasRendered.current && !prefersReducedMotion();
    const rows = scatterRows(year, continent);

    if (sizeChanged) {
      svg.selectAll("*").remove();
      svg.append("g").attr("class", "scatter-grid-layer");
      svg.append("g").attr("class", "scatter-dots-layer");
      svg.append("g").attr("class", "scatter-labels-layer");
      svg.append("g").attr("class", "scatter-axes-layer");
    }

    svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("width", width)
      .attr("height", height)
      .attr("role", "img")
      .attr(
        "aria-label",
        `Scatter plot of electricity production against demand for ${rows.length} countries in ${scopeLabel(continent)}, ${year}, ${scale} scale`,
      );

    const margin = {
      top: 18,
      right: 20,
      bottom: 50,
      left: width < 480 ? 68 : 64,
    };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const maxValue = rows.length
      ? Math.max(...rows.map((row) => Math.max(row.demand, row.generation)))
      : 100;
    const minValue = rows.length
      ? Math.min(...rows.map((row) => Math.min(row.demand, row.generation)))
      : 1;
    let x;
    let y;
    let ticks;

    if (scale === "log") {
      const lo = Math.max(0.008, minValue * 0.5);
      const hi = Math.max(1.2, maxValue * 1.9);
      x = scaleLog().domain([lo, hi]).range([0, innerWidth]);
      y = scaleLog().domain([lo, hi]).range([innerHeight, 0]);
      const baseTicks = [0.01, 0.1, 1, 10, 100, 1000, 10000];
      ticks = baseTicks.filter((tick) => tick >= lo * 1.2 && tick <= hi / 1.5);
      if (ticks.length < 3) ticks = baseTicks.filter((tick) => tick >= lo && tick <= hi);
      if (!ticks.length) ticks = [100];
    } else {
      const linear = scaleLinear().domain([0, maxValue * 1.05]).nice(5);
      x = linear.copy().range([0, innerWidth]);
      y = linear.copy().range([innerHeight, 0]);
      ticks = x.ticks(5);
    }

    /* ── Grid, reference line, zone labels and legend ── */
    const gridLayer = svg.select("g.scatter-grid-layer");
    gridLayer.selectAll("*").remove();
    const grid = gridLayer.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    grid
      .append("g")
      .selectAll("line.v")
      .data(ticks)
      .join("line")
      .attr(
        "class",
        "v stroke-silver [stroke-width:1] [shape-rendering:crispEdges]",
      )
      .attr("x1", (tick) => x(tick))
      .attr("x2", (tick) => x(tick))
      .attr("y1", 0)
      .attr("y2", innerHeight);
    grid
      .append("g")
      .selectAll("line.h")
      .data(ticks)
      .join("line")
      .attr(
        "class",
        "h stroke-silver [stroke-width:1] [shape-rendering:crispEdges]",
      )
      .attr("x1", 0)
      .attr("x2", innerWidth)
      .attr("y1", (tick) => y(tick))
      .attr("y2", (tick) => y(tick));
    grid
      .append("line")
      .attr(
        "class",
        "ref-line stroke-graphite [stroke-width:1.2] [stroke-dasharray:5_5]",
      )
      .attr("x1", 0)
      .attr("y1", innerHeight)
      .attr("x2", innerWidth)
      .attr("y2", 0);
    grid
      .append("line")
      .attr(
        "class",
        "ref-line stroke-graphite [stroke-width:1.2] [stroke-dasharray:5_5]",
      )
      .attr("x1", 12)
      .attr("x2", 32)
      .attr("y1", 32)
      .attr("y2", 32);
    grid
      .append("text")
      .attr("class", "ref-label fill-ink-soft font-sans text-[10.5px] font-medium")
      .attr("x", 38)
      .attr("y", 36)
      .text("Production = demand");
    grid
      .append("text")
      .attr(
        "class",
        "zone-label zone-surplus fill-blue-dark font-sans text-[9.5px] font-bold tracking-[0.1em]",
      )
      .attr("x", 12)
      .attr("y", 16)
      .text("PRODUCTION > DEMAND");
    grid
      .append("text")
      .attr(
        "class",
        "zone-label zone-deficit fill-amber-dark font-sans text-[9.5px] font-bold tracking-[0.1em]",
      )
      .attr("x", innerWidth - 12)
      .attr("y", innerHeight - 10)
      .attr("text-anchor", "end")
      .text("DEMAND > PRODUCTION");

    /* ── Axes ── */
    const axesLayer = svg.select("g.scatter-axes-layer");
    axesLayer.selectAll("*").remove();
    const tickFormat = (value) => tickNumber(value);
    axesLayer
      .append("g")
      .attr(
        "class",
        "axis axis-x [&_text]:font-sans [&_text]:text-[10.5px] [&_text]:fill-graphite [&_text]:tabular-nums [&_path]:hidden [&_line]:hidden",
      )
      .attr("transform", `translate(${margin.left},${margin.top + innerHeight})`)
      .call(axisBottom(x).tickValues(ticks).tickFormat(tickFormat).tickSize(0).tickPadding(9));
    axesLayer
      .append("g")
      .attr(
        "class",
        "axis axis-y [&_text]:font-sans [&_text]:text-[10.5px] [&_text]:fill-graphite [&_text]:tabular-nums [&_path]:hidden [&_line]:hidden",
      )
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .call(axisLeft(y).tickValues(ticks).tickFormat(tickFormat).tickSize(0).tickPadding(9));
    axesLayer
      .append("text")
      .attr("class", "axis-title fill-ink-soft font-sans text-[11px] font-medium")
      .attr("x", margin.left + innerWidth / 2)
      .attr("y", height - 10)
      .attr("text-anchor", "middle")
      .text("Electricity demand (TWh)");
    axesLayer
      .append("text")
      .attr("class", "axis-title fill-ink-soft font-sans text-[11px] font-medium")
      .attr("transform", `translate(16,${margin.top + innerHeight / 2}) rotate(-90)`)
      .attr("text-anchor", "middle")
      .text("Electricity production (TWh)");

    /* ── Dots (keyed by iso3 so years morph smoothly) ── */
    const dotsLayer = svg.select("g.scatter-dots-layer");
    const pointX = (row) => margin.left + x(row.demand);
    const pointY = (row) => margin.top + y(row.generation);
    const dotSelection = dotsLayer.selectAll("circle.dot-point").data(rows, (row) => row.iso3);
    const dotExit = dotSelection.exit();
    if (animate) {
      dotExit
        .transition()
        .duration(DURATION)
        .ease(easeCubicInOut)
        .attr("r", 0)
        .attr("opacity", 0)
        .remove();
    } else {
      dotExit.remove();
    }

    const dotEnter = dotSelection
      .enter()
      .append("circle")
      .attr(
        "class",
        "dot-point cursor-pointer transition-[stroke,stroke-width] duration-150 ease-[ease] [&.is-hover]:opacity-100 [&.is-hover]:stroke-ink [&.is-hover]:[stroke-width:1.6px]",
      )
      .attr("cx", pointX)
      .attr("cy", pointY)
      .attr("r", animate ? 0 : 4.3)
      .attr("fill", (row) => CONTINENT_COLORS[row.continent] || "#858580")
      .attr("opacity", animate ? 0 : 0.84)
      .attr("stroke", "var(--color-paper)")
      .attr("stroke-width", 0.8);
    const dots = dotEnter.merge(dotSelection);
    dots
      .attr("fill", (row) => CONTINENT_COLORS[row.continent] || "#858580")
      .attr("stroke", "var(--color-paper)")
      .attr("stroke-width", 0.8);

    if (animate) {
      dots
        .interrupt()
        .transition()
        .duration(DURATION)
        .ease(easeCubicInOut)
        .attr("cx", pointX)
        .attr("cy", pointY)
        .attr("r", 4.3)
        .attr("opacity", 0.84);
    } else {
      dots
        .interrupt()
        .attr("cx", pointX)
        .attr("cy", pointY)
        .attr("r", 4.3)
        .attr("opacity", 0.84);
    }

    dots
      .on("pointerenter", function (event, row) {
        hoverCountry(row.iso3, event);
      })
      .on("pointermove", function (event) {
        moveTooltip(event);
      })
      .on("pointerleave", function (event, row) {
        leaveCountry(row.iso3);
      });

    /* ── Collision-free labels ── */
    const labelsLayer = svg.select("g.scatter-labels-layer");
    labelsLayer.selectAll("*").remove();
    const annotationBoxes = gridLayer
      .selectAll("text.ref-label, text.zone-label")
      .nodes()
      .map((node) => {
        const box = node.getBBox();
        return {
          x0: box.x + margin.left,
          y0: box.y + margin.top,
          x1: box.x + box.width + margin.left,
          y1: box.y + box.height + margin.top,
        };
      });
    const labels = placeLabels(
      rows,
      x,
      y,
      margin,
      innerWidth,
      innerHeight,
      width < 520,
      annotationBoxes,
    );
    labelsLayer
      .selectAll("text.scatter-label")
      .data(labels, (label) => label.d.iso3)
      .join("text")
      .attr(
        "class",
        "scatter-label pointer-events-none font-sans text-[11px] font-medium fill-ink-soft stroke-paper [paint-order:stroke] [stroke-width:3px] [stroke-linejoin:round] [&.is-hover]:fill-ink [&.is-hover]:font-bold",
      )
      .attr("x", (label) => label.x0)
      .attr("y", (label) => label.y0 + 9.5)
      .text((label) => label.text);

    previousWidth.current = width;
    hasRendered.current = true;
  }, [width, year, continent, scale, hoverCountry, leaveCountry, moveTooltip]);

  useEffect(() => {
    const svg = select(svgRef.current);
    const dots = svg.selectAll("circle.dot-point");
    const labels = svg.selectAll("text.scatter-label");
    const hasDot = !!hovered && !dots.filter((row) => row.iso3 === hovered).empty();
    svg.classed("has-hover", hasDot);
    dots.classed("is-hover", (row) => hasDot && row.iso3 === hovered);
    labels.classed("is-hover", (label) => hasDot && label.d && label.d.iso3 === hovered);
    if (hasDot) {
      dots.filter((row) => row.iso3 === hovered).raise();
      labels.filter((label) => label.d && label.d.iso3 === hovered).raise();
    }
  }, [hovered, width, year, continent, scale]);

  const rows = scatterRows(year, continent);
  const scope = scopeLabel(continent);
  const rLog = pearson(
    rows.map((row) => Math.log10(row.demand)),
    rows.map((row) => Math.log10(row.generation)),
  );
  const rLin = pearson(
    rows.map((row) => row.demand),
    rows.map((row) => row.generation),
  );
  const nLabel = `${rows.length} ${rows.length === 1 ? "country" : "countries"}`;

  const headerExtra = (
    <div class="inline-flex items-center gap-1.5">
      <span class="text-[10px] font-bold tracking-[0.12em] text-paper/70 uppercase">
        Scale
      </span>
      <div id={detailed ? undefined : "scale-toggle"} class="inline-flex" role="group" aria-label="Scatter scale">
        <button
          type="button"
          data-scale="log"
          aria-pressed={scale === "log"}
          onClick={() => setScale("log")}
          class={`${scaleToggleClass(scale === "log")} -mr-px`}
        >
          Log
        </button>
        <button
          type="button"
          data-scale="linear"
          aria-pressed={scale === "linear"}
          onClick={() => setScale("linear")}
          class={scaleToggleClass(scale === "linear")}
        >
          Linear
        </button>
      </div>
    </div>
  );

  return (
    <Chart
      id="production-vs-demand"
      detailed={detailed}
      class={className}
      headerExtra={headerExtra}
      title="Production vs. demand per country"
      description={`Each dot is a country with electricity demand OR production of at least ${SCATTER_MIN_TWH} TWh in ${scope}, ${year}. Both axes use the same ${scale} scale; the dashed line marks where production equals demand. Points above the dashed line produce more electricity than they use; points below rely on net imports.`}
      details={
        <>
          <p>
            This scatter plot compares each country's electricity demand (horizontal axis) with its
            production (vertical axis). To keep the chart readable, it only plots countries whose
            demand <b>or</b> production is at least {SCATTER_MIN_TWH} TWh in the selected year.
            Every other chart keeps all reporting countries; the filter applies only here.
          </p>
          <p>
            Points above the dashed line produce more electricity than they use and are net
            exporters. Points below the line consume more than they produce and rely on net
            imports. Deviations from the diagonal are therefore a measure of electricity trade.
          </p>
          <p>
            In log view both axes use the same logarithmic domain, so the reference line stays a
            diagonal. In linear view the axes share a zero-based range; the same relationship is
            compressed near the origin.
          </p>
          <p>
            The Pearson r in the note is computed on the plotted (filtered) countries only. The
            correlation card above the charts uses all reporting countries in the current scope,
            which is why the two values differ slightly.
          </p>
        </>
      }
      captionClass="mt-3 space-y-2"
      caption={
        <>
          <p class="text-xs leading-relaxed text-ink-soft">
            <b>
              {scope} · {year}
            </b>{" "}
            — n = {nLabel} with demand or production ≥ {SCATTER_MIN_TWH} TWh.
            {continent
              ? " Click the active continent chip again to reset."
              : " Use the continent chips to filter every chart."}
          </p>
          <ul class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-graphite">
            {CONTINENT_META.map(({ name, color }) => (
              <li key={name} class="inline-flex items-center gap-1">
                <span
                  class="inline-block size-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {name}
              </li>
            ))}
          </ul>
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
        </>
      }
      sourceNote="2018–2025 window; 2025 reporting is partial (95 countries vs 194 in 2024). Production is Ember's Total generation and demand is Ember's Demand, both in TWh. Hovering a country that is not plotted leaves the scatter undimmed."
    >
      <div ref={frameRef} class="min-w-0">
        <svg
          ref={svgRef}
          class="power-chart scatter-svg block h-auto w-full overflow-visible [&.has-hover_.dot-point:not(.is-hover)]:opacity-[0.16] [&.has-hover_.scatter-label:not(.is-hover)]:opacity-30"
        />
      </div>
    </Chart>
  );
}
