import { useEffect, useRef } from "preact/hooks";
import { scaleLinear, select } from "d3";
import { Chart } from "@/components/Chart";
import { usePower } from "@/components/PowerProvider";
import { useChartWidth } from "@/lib/useChartWidth";

const IEA_REPORT = "https://www.iea.org/reports/energy-and-ai";
const IEA_DEMAND = "https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai";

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

function statTip({ title, tag, l1, v1, l2, v2, body, tone = "text-amber-dark" }) {
  return `
    <div class="${TT.head}">
      <span class="${TT.name}">${title}</span>
      <span class="${TT.tag}">${tag}</span>
    </div>
    <div class="${TT.grid}">
      <div>
        <span class="${TT.cellLabel}">${l1}</span>
        <span class="${TT.cellVal} ${tone}">${v1}</span>
      </div>
      <div>
        <span class="${TT.cellLabel}">${l2}</span>
        <span class="${TT.cellVal}">${v2}</span>
      </div>
    </div>
    <div class="${TT.foot} mt-[7px]">${body}</div>`;
}

const DEMAND_ROWS = [
  {
    year: "2024",
    value: 415,
    shareFull: "≈1.5% of global electricity",
    shareShort: "≈1.5% of global electricity",
    aria: "2024: 415 terawatt-hours, about 1.5% of global electricity",
    tip: statTip({
      title: "Data-centre electricity demand",
      tag: "2024 estimate",
      l1: "Electricity use",
      v1: '415<small class="ml-0.5 font-sans text-[9.5px] font-medium text-graphite">TWh</small>',
      l2: "Share of world electricity",
      v2: "≈1.5%",
      body: "Data centres consumed around <b>415 TWh</b> in 2024 — about <b>1.5%</b> of global electricity consumption. Demand grew about 12% per year over the previous five years.",
    }),
  },
  {
    year: "2030",
    subtag: "Base Case",
    value: 945,
    shareFull: "just under 3% of global electricity",
    shareShort: "≈3% of global electricity",
    aria: "2030 IEA Base Case: 945 terawatt-hours, just under 3% of global electricity",
    tip: statTip({
      title: "Data-centre electricity demand",
      tag: "2030 Base Case",
      l1: "Projected use",
      v1: '945<small class="ml-0.5 font-sans text-[9.5px] font-medium text-graphite">TWh</small>',
      l2: "Share of world electricity",
      v2: "just under 3%",
      body: "The IEA Base Case projects data-centre demand to <b>more than double</b> to around <b>945 TWh</b> by 2030, growing about <b>15% per year</b> — more than four times faster than all other electricity consumption. This is a projection, not an observed value.",
    }),
  },
];

export function DataCentreElectricity({ class: className = "", detailed = false }) {
  const { showTooltip, moveTooltip, hideTooltip } = usePower();
  const frameRef = useRef(null);
  const svgRef = useRef(null);
  const width = useChartWidth(frameRef, 250);

  useEffect(() => {
    if (width <= 80) return;
    const svg = select(svgRef.current);
    const compact = width < 380;
    const panelW = width;
    const height = 212;

    svg.selectAll("*").remove();
    svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("width", width)
      .attr("height", height)
      .attr("role", "group")
      .attr(
        "aria-label",
        "Data-centre electricity demand: 415 terawatt-hours in 2024, about 1.5% of global electricity, rising to 945 terawatt-hours in the 2030 IEA Base Case, just under 3% of global electricity.",
      );

    const attachTip = (
      selection,
      html,
      ariaLabel,
      {
        focusable = true,
        focusClass = "focus-visible:stroke-ink",
        cursorClass = "cursor-pointer",
        onFocus,
        onBlur,
      } = {},
    ) => {
      const focusStyles = focusable
        ? `${cursorClass} outline-none ${focusClass} focus-visible:[stroke-width:1.5px] focus-visible:[stroke-opacity:1]`
        : cursorClass;
      selection
        .attr("class", focusStyles)
        .attr("tabindex", focusable ? 0 : null)
        .attr("aria-label", focusable ? ariaLabel : null)
        .on("pointerenter", function (event) {
          showTooltip(html, event);
        })
        .on("pointermove", function (event) {
          moveTooltip(event);
        })
        .on("pointerleave", function () {
          hideTooltip();
        });
      if (focusable) {
        selection
          .on("focus", function () {
            if (onFocus) onFocus();
            const box = this.getBoundingClientRect();
            showTooltip(html, {
              clientX: box.left + box.width / 2,
              clientY: box.top + box.height / 2,
            });
          })
          .on("blur", function () {
            if (onBlur) onBlur();
            hideTooltip();
          });
      }
      return selection;
    };

    const addTitle = (g, title, subtitle) => {
      g.append("text")
        .attr("x", 0)
        .attr("y", 10)
        .attr("font-size", 11)
        .attr("font-weight", 700)
        .attr("letter-spacing", "0.035em")
        .attr("fill", "var(--color-ink)")
        .text(title);
      g.append("text")
        .attr("x", 0)
        .attr("y", 25)
        .attr("font-size", 10)
        .attr("fill", "var(--color-graphite)")
        .text(subtitle);
    };

    const addXAxis = (g, x, x0, y, ticks, fmt, anchorEnd = false) => {
      g.append("line")
        .attr("x1", x0)
        .attr("x2", x0 + x.range()[1])
        .attr("y1", y)
        .attr("y2", y)
        .attr("stroke", "var(--color-graphite)")
        .attr("stroke-opacity", 0.55);
      g.selectAll("line.axis-tick")
        .data(ticks)
        .join("line")
        .attr("class", "axis-tick")
        .attr("x1", (d) => x0 + x(d))
        .attr("x2", (d) => x0 + x(d))
        .attr("y1", y)
        .attr("y2", y + 4)
        .attr("stroke", "var(--color-graphite)")
        .attr("stroke-opacity", 0.55);
      g.selectAll("text.axis-label")
        .data(ticks)
        .join("text")
        .attr("class", "axis-label")
        .attr("x", (d) => x0 + x(d))
        .attr("y", y + 15)
        .attr("text-anchor", (d, i) =>
          anchorEnd && i === ticks.length - 1 ? "end" : i === 0 ? "start" : "middle",
        )
        .attr("font-size", 9.5)
        .attr("fill", "var(--color-graphite)")
        .text((d) => fmt(d));
    };

    /* Total data-centre demand: 2024 vs 2030 Base Case, as battery-style segmented gauges */
    const g1 = svg.append("g");

    const SCALE_MAX = 1000;
    const SEGMENTS = 20;
    const batteryH = 34;
    const padX = 4;
    const padY = 4;
    const nubW = compact ? 5 : 6;
    const nubGap = compact ? 2 : 3;
    const nubH = 16;
    const labelW = compact ? 31 : 35;
    const labelGap = compact ? 6 : 8;
    const batteryX = labelW + labelGap;
    const bodyW = panelW - batteryX - nubW - nubGap;
    const innerX = batteryX + padX;
    const innerW = bodyW - padX * 2;
    const innerH = batteryH - padY * 2;
    const segGap = compact ? 1.4 : 2;
    const segStep = innerW / SEGMENTS;
    const segW = segStep - segGap;
    const segRx = Math.min(1.8, segW / 2);
    const x1 = scaleLinear().domain([0, SCALE_MAX]).range([0, innerW]);

    DEMAND_ROWS.forEach((row, index) => {
      const batteryKey = index === 0 ? "2024" : "2030";
      const headerY = index === 0 ? 44 : 94;
      const rowY = index === 0 ? 48 : 98;
      const header = g1
        .append("text")
        .attr("x", batteryX)
        .attr("y", headerY)
        .attr("font-size", 10)
        .attr("fill", "var(--color-graphite)");
      if (row.subtag) {
        header
          .append("tspan")
          .attr("font-weight", 700)
          .attr("fill", "var(--color-ink)")
          .text(row.subtag);
        header.append("tspan").text(" · ");
      }
      header.append("tspan").text(compact ? row.shareShort : row.shareFull);

      g1.append("text")
        .attr("data-battery-year", row.year)
        .attr("x", labelW)
        .attr("y", rowY + batteryH / 2)
        .attr("dy", "0.35em")
        .attr("text-anchor", "end")
        .attr("font-size", compact ? 12 : 13)
        .attr("font-weight", 700)
        .attr("fill", "var(--color-ink)")
        .text(row.year);

      /* Battery casing and terminal nub */
      g1.append("rect")
        .attr("data-battery-shell", batteryKey)
        .attr("x", batteryX)
        .attr("y", rowY)
        .attr("width", bodyW)
        .attr("height", batteryH)
        .attr("rx", 6)
        .attr("fill", "var(--color-paper)")
        .attr("stroke", "var(--color-ink)")
        .attr("stroke-opacity", 0.85)
        .attr("stroke-width", 1.4)
        .attr("stroke-dasharray", row.subtag ? "5 3" : null);
      g1.append("rect")
        .attr("data-battery-terminal", batteryKey)
        .attr("x", batteryX + bodyW + nubGap)
        .attr("y", rowY + (batteryH - nubH) / 2)
        .attr("width", nubW)
        .attr("height", nubH)
        .attr("rx", 1.5)
        .attr("fill", "var(--color-ink)")
        .attr("fill-opacity", 0.85);

      /* 20 cells = 50 TWh each; 415 TWh lights 8.3 cells, 945 TWh lights 18.9 */
      const charged = (row.value / SCALE_MAX) * SEGMENTS;
      for (let i = 0; i < SEGMENTS; i += 1) {
        const sx = innerX + i * segStep;
        const sy = rowY + padY;
        g1.append("rect")
          .attr("data-battery-cell", batteryKey)
          .attr("x", sx)
          .attr("y", sy)
          .attr("width", segW)
          .attr("height", innerH)
          .attr("rx", segRx)
          .attr("fill", "var(--color-desk)")
          .attr("stroke", "rgba(24,24,24,0.10)")
          .attr("stroke-width", 0.6);
        const frac = Math.max(0, Math.min(1, charged - i));
        if (frac > 0) {
          const fillW = segW * frac;
          g1.append("rect")
            .attr("data-battery-fill", batteryKey)
            .attr("x", sx)
            .attr("y", sy)
            .attr("width", fillW)
            .attr("height", innerH)
            .attr("rx", Math.min(segRx, fillW / 2))
            .attr("fill", "var(--color-amber)");
        }
      }

      const hit = g1
        .append("rect")
        .attr("data-battery", batteryKey)
        .attr("x", batteryX)
        .attr("y", rowY)
        .attr("width", panelW - batteryX)
        .attr("height", batteryH)
        .attr("rx", 6)
        .attr("fill", "rgba(0,0,0,0)")
        .attr("pointer-events", "all");
      attachTip(hit, row.tip, row.aria);

      g1.append("text")
        .attr("x", innerX + 7)
        .attr("y", rowY + batteryH / 2)
        .attr("dy", "0.35em")
        .attr("font-size", 12)
        .attr("font-weight", 700)
        .attr("fill", "var(--color-ink)")
        .attr("pointer-events", "none")
        .text(`${row.value} TWh`);
    });
    const axisTicks = innerW < 230 ? [0, 500, 1000] : [0, 250, 500, 750, 1000];
    addXAxis(g1, x1, innerX, 144, axisTicks, (d) =>
      d === 1000 ? "1,000 TWh" : d.toLocaleString("en-US"),
    true);
    g1.append("text")
      .attr("x", 0)
      .attr("y", 176)
      .attr("font-size", 10.5)
      .attr("font-weight", 700)
      .attr("fill", "var(--color-amber-dark)")
      .text("More than doubles by 2030: +530 TWh");
    return () => hideTooltip();
  }, [width, showTooltip, moveTooltip, hideTooltip]);

  return (
    <Chart
      id="data-centres-and-ai"
      detailed={detailed}
      class={`border-amber-dark/60! ${className}`}
      title="Data centres & AI: electricity demand"
      description="IEA says that the electricity demand in 2024 was about 415 TWh. While in 2030 forecast are going to be 945 TWh."
      details={
        <>
          <p>
            <b>How much electricity?</b> Data centres consumed around <b>415 TWh</b> in 2024 —
            about <b>1.5%</b> of global electricity consumption. The IEA Base Case projects this to
            more than double to around <b>945 TWh</b> by 2030, just under <b>3%</b> of global
            electricity consumption, growing about 15% per year — more than four times faster than
            all other electricity consumption. Even so, data-centre demand growth accounts for
            less than <b>10%</b> of total global electricity demand growth between 2024 and 2030.
          </p>
          <p>
            The IEA’s 2035 sensitivity cases span roughly <b>700–1,700 TWh</b>: Headwinds around
            700 TWh, High Efficiency around 970 TWh, and Lift-Off above 1,700 TWh. These are
            scenarios, not forecasts, and depend heavily on AI adoption, efficiency gains and grid
            constraints. This context chart is separate from Ember’s country dataset and ignores
            the dashboard’s year, metric and continent filters. The separate{" "}
            <b>scale of demand</b> chart shows 2025 values at one shared area scale: world
            electricity demand of about <b>31,985 TWh</b> (Ember) and data-centre demand of{" "}
            <b>485 TWh</b> (IEA 2026).
          </p>
        </>
      }
      captionClass="mt-3"
      source={
        <>
          IEA (2025),{" "}
          <a href={IEA_REPORT} target="_blank" rel="noreferrer">
            <i>Energy and AI</i>
          </a>{" "}
          —{" "}
          <a href={IEA_DEMAND} target="_blank" rel="noreferrer">
            “Energy demand from AI”
          </a>{" "}
          (CC BY 4.0)
        </>
      }
      sourceNote={`IEA (2025), Energy and AI, IEA, Paris, ${IEA_REPORT}: 2024 demand estimates, the 2030 Base Case and the 2035 sensitivity range (~700–1,700 TWh) come from “Energy demand from AI” and the report's Executive Summary. Data-centre electricity consumption covers IT equipment plus cooling and other infrastructure. 2024 values are IEA estimates; 2030 and 2035 values are IEA projections and are uncertain. Shares are rounded. Context chart only — it ignores the dashboard's year, metric and continent filters. The separate scale-of-demand chart uses IEA (2026) Key questions on energy and AI and Ember's 2025 world total.`}
      >
      <div ref={frameRef} class="min-w-0">
        <svg ref={svgRef} class="power-chart data-centre-svg block h-auto w-full overflow-visible" />
      </div>
    </Chart>
  );
}
