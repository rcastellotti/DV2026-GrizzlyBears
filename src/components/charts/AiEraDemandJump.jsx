import { useEffect, useRef } from "preact/hooks";
import {  axisBottom, axisLeft, easeCubicOut, format, scaleBand, scaleLinear, select,} from "d3";
import { Chart } from "@/components/Chart";
import { usePower } from "@/components/PowerProvider";
import { useChartWidth } from "@/lib/useChartWidth";
import { ACCENT, ACCENT_DARK, AI_ERA_START, JUMP_MIN_YEAR, NEGATIVE, NEGATIVE_DARK, Y_MAX, computeJumpData, fmtBig, fmtSigned, fmtSignedPct, jumpYearTooltipHTML, prefersReducedMotion, scopeLabel, } from "@/lib/power";

const HEIGHT = 352;
const DURATION = 480;
const formatYear = format("d");

export function AiEraDemandJump({ class: className = "", detailed = false }) {
  const {
    year,
    continent,
    stopPlayback,
    clearHover,
    setYear,
    showTooltip,
    moveTooltip,
    hideTooltip,
  } = usePower();
  const frameRef = useRef(null);
  const svgRef = useRef(null);
  const width = useChartWidth(frameRef, 250);
  const previousWidth = useRef(0);
  const hasRendered = useRef(false);

  useEffect(() => {
    if (width <= 80) return;
    const svgNode = svgRef.current;
    const svg = select(svgNode);
    const jumpData = computeJumpData(continent);
    const { changes, best, bestPct, aiBest } = jumpData;
    const scopeName = scopeLabel(continent);
    const animate =
      hasRendered.current && previousWidth.current === width && !prefersReducedMotion();

    const w1 = width;
    const h1 = HEIGHT;
    const m1 = { top: 44, right: 12, bottom: 28, left: 44 };
    const iw1 = w1 - m1.left - m1.right;
    const ih1 = h1 - m1.top - m1.bottom;
    const narrow1 = w1 < 460;

    svg.selectAll("*").remove();
    svg
      .attr("viewBox", `0 0 ${w1} ${h1}`)
      .attr("width", w1)
      .attr("height", h1)
      .attr("role", "img")
      .attr(
        "aria-label",
        `${scopeName} year-over-year electricity demand change, ${JUMP_MIN_YEAR}–${Y_MAX}, with the AI boom era shaded`,
      );

    const x1 = scaleBand()
      .domain(changes.map((change) => change.year))
      .range([0, iw1])
      .paddingInner(0.34)
      .paddingOuter(0.08);
    const minPct = Math.min(0, ...changes.map((change) => change.pct));
    const maxPct = Math.max(0, ...changes.map((change) => change.pct));
    const y1 = scaleLinear()
      .domain([minPct * 1.2, maxPct * 1.35])
      .nice(4)
      .range([ih1, 0]);
    const zeroY = y1(0);

    const g1 = svg.append("g").attr("transform", `translate(${m1.left},${m1.top})`);

    /* ── AI boom era overlay: shade 2023 onward and mark ChatGPT's launch (Nov 2022) ── */
    const aiYears = changes
      .filter((change) => change.year >= AI_ERA_START)
      .map((change) => change.year);
    if (aiYears.length) {
      const gapHalf = (x1.step() - x1.bandwidth()) / 2;
      const firstAi = aiYears[0];
      const lastAi = aiYears[aiYears.length - 1];
      const bandX0 = x1(firstAi) - gapHalf + 2;
      const bandX1 = x1(lastAi) + x1.bandwidth() + gapHalf - 2;
      const bandY0 = -28;
      const prevYear = changes.find((change) => change.year === firstAi - 1);
      const boundary = prevYear
        ? (x1(prevYear.year) + x1.bandwidth() + x1(firstAi)) / 2
        : bandX0;

      g1
        .append("rect")
        .attr(
          "class",
          "ai-band pointer-events-none [fill:rgba(205,169,89,0.12)] [stroke:rgba(138,101,34,0.5)] [stroke-width:1] [stroke-dasharray:3_4]",
        )
        .attr("x", bandX0)
        .attr("y", bandY0)
        .attr("width", Math.max(20, bandX1 - bandX0))
        .attr("height", ih1 - bandY0 + 4)
        .attr("rx", 4);
      g1
        .append("line")
        .attr(
          "class",
          "ai-marker pointer-events-none [stroke:var(--color-graphite)] [stroke-width:1] [stroke-dasharray:3_4]",
        )
        .attr("x1", boundary)
        .attr("x2", boundary)
        .attr("y1", bandY0 - 2)
        .attr("y2", ih1 + 4);
      g1
        .append("text")
        .attr(
          "class",
          "ai-marker-label pointer-events-none font-sans text-[9.5px] font-semibold fill-ink-soft",
        )
        .attr("x", boundary - 6)
        .attr("y", bandY0 + 16)
        .attr("text-anchor", "end")
        .text(narrow1 ? "ChatGPT · Nov ’22" : "ChatGPT launches · Nov 2022");
      g1
        .append("text")
        .attr(
          "class",
          "ai-band-label pointer-events-none font-sans text-[9px] font-bold tracking-[0.1em] fill-amber-dark uppercase",
        )
        .attr("x", (bandX0 + bandX1) / 2)
        .attr("y", bandY0 + 16)
        .attr("text-anchor", "middle")
        .text(bandX1 - bandX0 < 95 ? "AI era" : "AI boom era");
    }

    /* ── Horizontal grid and visible zero baseline ── */
    const yTicks = Array.from(new Set([...y1.ticks(4), 0])).sort((a, b) => a - b);
    g1
      .append("g")
      .attr(
        "class",
        "jump-grid-lines [&_line]:stroke-silver [&_line]:[stroke-width:1] [&_line]:[shape-rendering:crispEdges]",
      )
      .selectAll("line")
      .data(yTicks)
      .join("line")
      .attr("x1", 0)
      .attr("x2", iw1)
      .attr("y1", (tick) => y1(tick))
      .attr("y2", (tick) => y1(tick));
    g1
      .append("line")
      .attr(
        "class",
        "jump-zero stroke-graphite opacity-60 [stroke-width:1] [shape-rendering:crispEdges]",
      )
      .attr("x1", 0)
      .attr("x2", iw1)
      .attr("y1", zeroY)
      .attr("y2", zeroY);

    /* ── Single-series demand-change bars ── */
    const shapes = changes.map((change) => ({
      ...change,
      isBest: change.year === best.year,
      isAiBest: change.year === aiBest.year,
      isBestPct:
        change.year === bestPct.year &&
        bestPct.year !== best.year &&
        bestPct.year !== aiBest.year,
      isSelected: change.year === year,
    }));
    const barFinalY = (change) => (change.pct >= 0 ? y1(change.pct) : zeroY);
    const barFinalHeight = (change) => Math.max(1.5, Math.abs(y1(change.pct) - zeroY));

    const bars = g1
      .append("g")
      .attr("class", "jump-bars")
      .selectAll("rect.jump-year-bar")
      .data(shapes, (change) => change.year)
      .join("rect")
      .attr(
        "class",
        "jump-year-bar cursor-pointer outline-none transition-[filter] duration-150 ease-[ease] hover:[filter:brightness(1.08)_saturate(1.05)] focus-visible:stroke-ink focus-visible:[stroke-width:1.5px]",
      )
      .attr("x", (change) => x1(change.year))
      .attr("width", x1.bandwidth())
      .attr("rx", Math.min(3, x1.bandwidth() / 3))
      .attr("stroke", (change) => (change.isSelected ? "var(--color-ink)" : "none"))
      .attr("stroke-width", (change) => (change.isSelected ? 1.4 : 0))
      .attr(
        "fill",
        (change) =>
          (change.isBest || change.isAiBest) && change.pct >= 0
            ? ACCENT.demand
            : change.pct < 0
              ? NEGATIVE
              : ACCENT.demand,
      )
      .attr("fill-opacity", (change) => {
        if (change.isBest || change.isAiBest) return 1;
        if (change.pct < 0) return 0.9;
        if (change.isBestPct) return 0.74;
        return 0.3;
      })
      .attr("y", animate ? zeroY : barFinalY)
      .attr("height", animate ? 0 : barFinalHeight)
      .attr("tabindex", 0)
      .attr(
        "aria-label",
        (change) =>
          `${change.year}: ${fmtSignedPct(change.pct)} year-over-year, ${fmtSigned(change.twh)} TWh`,
      );

    if (animate) {
      bars
        .transition()
        .duration(DURATION)
        .ease(easeCubicOut)
        .attr("y", barFinalY)
        .attr("height", barFinalHeight);
    }

    /* ── Annotations: biggest overall, biggest AI-era and a distinct best % year ── */
    const annotations = [];
    for (const change of shapes) {
      if (change.isBest || change.isAiBest) {
        annotations.push({
          change,
          text: fmtSignedPct(change.pct),
          fill: change.pct >= 0 ? ACCENT_DARK.demand : NEGATIVE_DARK,
        });
      } else if (change.isBestPct) {
        annotations.push({
          change,
          text: fmtSignedPct(change.pct),
          fill: "var(--color-graphite)",
        });
      }
    }
    g1
      .append("g")
      .attr("class", "jump-annotations")
      .selectAll("text.jump-annot")
      .data(annotations)
      .join("text")
      .attr(
        "class",
        "jump-annot pointer-events-none font-sans text-[10.5px] font-bold tabular-nums",
      )
      .attr("x", (annotation) => x1(annotation.change.year) + x1.bandwidth() / 2)
      .attr("y", (annotation) =>
        annotation.change.pct >= 0
          ? y1(annotation.change.pct) - 8
          : y1(annotation.change.pct) + 16,
      )
      .attr("text-anchor", "middle")
      .attr("fill", (annotation) => annotation.fill)
      .text((annotation) => annotation.text);

    /* ── Axes ── */
    const tickYears = changes.map((change) => change.year);
    g1
      .append("g")
      .attr(
        "class",
        "axis jump-x-axis [&_text]:font-sans [&_text]:text-[10px] [&_text]:fill-graphite [&_text]:tabular-nums [&_path]:hidden [&_line]:hidden",
      )
      .attr("transform", `translate(0,${ih1})`)
      .call(
        axisBottom(x1)
          .tickValues(tickYears)
          .tickFormat(formatYear)
          .tickSize(0)
          .tickPadding(9),
      );
    g1
      .append("g")
      .attr(
        "class",
        "axis jump-y-axis [&_text]:font-sans [&_text]:text-[10px] [&_text]:fill-graphite [&_text]:tabular-nums [&_path]:hidden [&_line]:hidden",
      )
      .call(
        axisLeft(y1)
          .tickValues(yTicks)
          .tickFormat(
            (value) =>
              `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value).toFixed(0)}%`,
          )
          .tickSize(0)
          .tickPadding(8),
      );

    /* ── Hover tooltip and click-to-load year ── */
    const showBar = (change, event) => {
      showTooltip(jumpYearTooltipHTML(change, scopeName, year), event);
    };
    const loadBarYear = (change) => {
      stopPlayback();
      clearHover();
      hideTooltip();
      setYear(change.year);
    };

    bars
      .on("pointerenter", function (event, change) {
        showBar(change, event);
      })
      .on("pointermove", function (event) {
        moveTooltip(event);
      })
      .on("pointerleave", function () {
        hideTooltip();
      })
      .on("focus", function (event, change) {
        const box = this.getBoundingClientRect();
        showBar(change, {
          clientX: box.left + box.width / 2,
          clientY: box.top + Math.min(box.height / 2, 80),
        });
      })
      .on("blur", function () {
        hideTooltip();
      })
      .on("click", function (event, change) {
        loadBarYear(change);
      })
      .on("keydown", function (event, change) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          loadBarYear(change);
        }
      });

    previousWidth.current = width;
    hasRendered.current = true;
  }, [
    width,
    year,
    continent,
    stopPlayback,
    clearHover,
    setYear,
    showTooltip,
    moveTooltip,
    hideTooltip,
  ]);

  /* Always demand-only: this card never reads the map metric, accent or bars. */
  const scope = scopeLabel(continent);
  const jumpData = computeJumpData(continent);
  const { best, aiBest, aiTotal } = jumpData;
  const title = `${scope}'s AI-era electricity demand jump: ${aiBest.year}`;

  return (
    <Chart
      id="ai-era-demand-jump"
      detailed={detailed}
      class={`jump-card border-amber-dark/60! ${className}`}
      title={title}
      description={`Year-over-year change in electricity demand for ${scope}, ${JUMP_MIN_YEAR}–${Y_MAX}. Bars show percentage change; the shaded AI boom era covers ${AI_ERA_START}–${Y_MAX}, the years after ChatGPT launched in November 2022.`}
      details={
        <>
          <p>
            This card is always about electricity demand. It ignores the map and ranking
            Demand/Production toggle: its title, figures, accent colour, bars and tooltip stay on
            demand so the annual-change story is comparable across every view and continent.
          </p>
          <p>
            Each bar is the percentage change in demand from the previous year, computed from the
            summed demand of whichever countries reported in both years. The chart starts in{" "}
            {JUMP_MIN_YEAR}, leaving out the COVID-affected 2019–2021 window (including the 2021
            rebound). Full-strength accent bars
            mark the largest annual increase overall and the largest increase inside the AI era;
            oxide bars mark year-over-year declines; light accent bars mark every other year. The
            current year is outlined.
          </p>
          <p>
            The shaded AI boom era begins in 2023, the first full year after ChatGPT's launch in
            November 2022. It is a descriptive window, not an AI-specific measurement. Click any
            bar to load that year across every chart in the dashboard.
          </p>
        </>
      }
      captionClass="mt-2"
      caption={
        <>
          <p class="text-xs leading-relaxed text-ink-soft">
            <b>
              {scope} · {JUMP_MIN_YEAR}–{Y_MAX}.
            </b>{" "}
            Biggest annual jump: <b>{best.year}</b> ({fmtSignedPct(best.pct)},{" "}
            {fmtSigned(best.twh)} TWh).{" "}
            {aiBest.year !== best.year && (
              <>
                AI-era high: <b>{aiBest.year}</b> ({fmtSignedPct(aiBest.pct)},{" "}
                {fmtSigned(aiBest.twh)} TWh).{" "}
              </>
            )}
            {String(AI_ERA_START).slice(-2)}–{String(Y_MAX).slice(-2)} added{" "}
            <b>{fmtSigned(aiTotal)} TWh</b>. Click a bar to load its year.
          </p>
          <p class="ai-caveat mt-3 border-t border-dashed border-steel pt-2.5 text-[11.5px] leading-[1.55] text-graphite [&_b]:font-bold [&_b]:text-ink">
            <span class="ai-caveat-tag mr-[5px] inline-block border border-amber-dark/45 bg-amber/16 px-[5px] pb-px align-[1px] text-[9px] font-bold tracking-[0.08em] text-amber-dark uppercase">
              Context
            </span>
            Ember’s data has no AI or data-centre breakdown. The shaded <b>AI boom era</b> marks the
            years after ChatGPT’s launch (Nov 2022); the bars before it are the pre-AI baseline.
            Read the demand acceleration as context, not proof of cause.
          </p>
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
      sourceNote="2022–2025 changes shown; 2019–2021 omitted to avoid COVID-19 distortions. 2025 reporting is partial (95 countries vs 194 in 2024). Demand is Ember's Demand in TWh. Annual changes sum the demand of countries reporting in both consecutive years; the AI boom era is a contextual window of 2023–2025, not an AI-specific attribution."
    >
      <div class="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 class="text-sm font-bold">{scope} electricity demand change by year</h3>
        <span class="text-[10px] font-bold tracking-[0.08em] text-graphite uppercase">
          YoY % · click a bar to load the year
        </span>
      </div>
      <div ref={frameRef} class="min-w-0">
        <svg ref={svgRef} class="power-chart jump-svg block h-auto w-full overflow-visible" />
      </div>
    </Chart>
  );
}
