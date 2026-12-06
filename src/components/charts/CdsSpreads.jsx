import { useEffect, useRef, useState } from "preact/hooks";
import {
  axisBottom, axisLeft, extent, line, max, scaleLinear, scaleOrdinal,
  scaleUtc, schemeTableau10, select, utcFormat, utcParse,
} from "d3";
import series from "@/data/hyperscaler-cds-1y.json";
import { Chart, ChartHint } from "@/components/Chart";

const parseDate = utcParse("%Y-%m-%d");
const formatDate = utcFormat("%d %b %Y");
const data = series.map((item) => ({
  ...item,
  values: item.values.map((point) => ({ ...point, date: parseDate(point.date) })),
}));
const colors = scaleOrdinal(data.map(({ id }) => id), [...schemeTableau10, "#70548c", "#333333"]);
const dates = extent(data.flatMap(({ values }) => values.map(({ date }) => date)));

export function CdsSpreads({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const [width, setWidth] = useState(0);
  const [hidden, setHidden] = useState(() => new Set());

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(plot.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (width <= 80) return;
    const svg = select(plot.current);
    const height = 400;
    const left = 57;
    const right = width - 12;
    const baseline = height - 35;
    const visible = data.filter(({ id }) => !hidden.has(id));
    const x = scaleUtc(dates, [left, right]);
    const y = scaleLinear([0, max(visible, ({ values }) => max(values,
      (point) => Math.max(point.spreadBp ?? 0, point.smoothedSpreadBp ?? 0))) || 1],
    [baseline, 25]).nice(5);

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg.append("g")
      .attr("transform", `translate(${left},0)`)
      .call(axisLeft(y).ticks(5).tickSize(left - right).tickPadding(6))
      .call((axis) => axis.select(".domain").remove())
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.1));
    svg.append("g")
      .attr("transform", `translate(0,${baseline})`)
      .call(axisBottom(x).ticks(width < 500 ? 3 : 6, "%b %Y").tickSizeOuter(0));
    svg.append("text").attr("x", left).attr("y", 13)
      .attr("fill", "currentColor").attr("font-size", 12).text("Spread (bp)");

    const drawLine = line()
      .defined(({ smoothedSpreadBp }) => smoothedSpreadBp != null)
      .x(({ date }) => x(date))
      .y(({ smoothedSpreadBp }) => y(smoothedSpreadBp));
    for (const { id, name, values } of visible) {
      const group = svg.append("g");
      group.append("path").datum(values).attr("d", drawLine)
        .attr("fill", "none").attr("stroke", colors(id)).attr("stroke-width", 1.8)
        .append("title").text(name);
      group.selectAll("circle")
        .data(values.filter(({ spreadBp }) => spreadBp != null))
        .join("circle")
        .attr("cx", ({ date }) => x(date)).attr("cy", ({ spreadBp }) => y(spreadBp))
        .attr("r", 2.5).attr("fill", colors(id)).attr("fill-opacity", 0.35)
        .append("title")
        .text(({ date, spreadBp }) => `${name} · ${formatDate(date)} · ${spreadBp.toFixed(1)} bp`);
    }
    return () => svg.selectAll("*").remove();
  }, [width, hidden]);

  function toggle(id) {
    setHidden((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else if (next.size < data.length - 1) next.add(id);
      return next;
    });
  }

  return (
    <Chart
      id="cds-spreads"
      title="CDS spreads"
      detailed={detailed}
      class={className}
      heading="Hyperscaler and AI-chain credit risk"
      description={`Five-year single-name CDS spreads · ${formatDate(dates[0])}–${formatDate(dates[1])}.`}
      captionClass="space-y-3"
      details={
        <>
          <p>Higher spreads indicate a higher cost of credit protection.</p>
          <p>Dots: observed spreads. Lines: interpolation between observations, smoothed with a centered five-session average. Missing values are excluded.</p>
        </>
      }
      caption={
        <>
          <ChartHint>Click a company to hide or show it.</ChartHint>
          <div class="flex flex-wrap gap-2" role="group" aria-label="Visible CDS series">
            {data.map(({ id, name }) => (
              <button key={id} type="button" aria-pressed={!hidden.has(id)}
                disabled={!hidden.has(id) && hidden.size === data.length - 1}
                onClick={() => toggle(id)} class={`inline-flex cursor-pointer items-center gap-1.5 border border-ink/25 px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 ${hidden.has(id) ? "opacity-45 line-through" : ""}`}>
                <span aria-hidden="true" class="size-2.5 rounded-xs" style={{ backgroundColor: colors(id) }} />
                {name}
              </button>
            ))}
          </div>
        </>
      }
      source={<> <a href="https://irates.today/capex.html">irates.today – AI capex/CDS</a> </>}
      sourceNote={<>Derived from the <a class="underline underline-offset-2" href="https://pddata.dtcc.com/">SEC security-based swap public dissemination tape</a>. Downloaded 1 December 2026.</>}
    >
      <svg ref={plot} class="block w-full" height="400" role="img"
        aria-label="Five-year CDS spreads for twelve hyperscaler and AI-chain companies in basis points. Lines show smoothed spreads; dots show observations." />
    </Chart>
  );
}
