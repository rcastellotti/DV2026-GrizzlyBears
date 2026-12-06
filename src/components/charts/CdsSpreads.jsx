import { useEffect, useRef, useState } from "preact/hooks";
import {
  axisBottom,
  axisLeft,
  extent,
  line,
  max,
  scaleLinear,
  scaleOrdinal,
  scaleUtc,
  schemeTableau10,
  select,
  utcFormat,
  utcParse,
} from "d3";
import series from "@/data/hyperscaler-cds-1y.json";
import { Chart, ChartHint } from "@/components/Chart";

const parseDate = utcParse("%Y-%m-%d");
const formatDate = utcFormat("%d %b %Y");
const data = series.map((item) => ({
  ...item,
  values: item.values.map((point) => ({ ...point, date: parseDate(point.date) })),
}));
const colors = scaleOrdinal(
  data.map(({ id }) => id),
  [...schemeTableau10, "#70548c", "#333333"],
);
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
    const y = scaleLinear(
      [
        0,
        max(visible, ({ values }) =>
          max(values, (point) => Math.max(point.spreadBp ?? 0, point.smoothedSpreadBp ?? 0)),
        ) || 1,
      ],
      [baseline, 25],
    ).nice(5);

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(5)
          .tickSize(left - right)
          .tickPadding(6),
      )
      .call((axis) => axis.select(".domain").remove())
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.1));
    svg
      .append("g")
      .attr("transform", `translate(0,${baseline})`)
      .call(
        axisBottom(x)
          .ticks(width < 500 ? 3 : 6, "%b %Y")
          .tickSizeOuter(0),
      );
    svg
      .append("text")
      .attr("x", left)
      .attr("y", 13)
      .attr("fill", "currentColor")
      .attr("font-size", 12)
      .text("Spread (bp)");

    const drawLine = line()
      .defined(({ smoothedSpreadBp }) => smoothedSpreadBp != null)
      .x(({ date }) => x(date))
      .y(({ smoothedSpreadBp }) => y(smoothedSpreadBp));
    for (const { id, name, values } of visible) {
      const group = svg.append("g");
      group
        .append("path")
        .datum(values)
        .attr("d", drawLine)
        .attr("fill", "none")
        .attr("stroke", colors(id))
        .attr("stroke-width", 1.8)
        .append("title")
        .text(name);
      group
        .selectAll("circle")
        .data(values.filter(({ spreadBp }) => spreadBp != null))
        .join("circle")
        .attr("cx", ({ date }) => x(date))
        .attr("cy", ({ spreadBp }) => y(spreadBp))
        .attr("r", 2.5)
        .attr("fill", colors(id))
        .attr("fill-opacity", 0.35)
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
      detailed={detailed}
      class={className}
      title="Credit Default Swaps for Hyperscalers and AI-adjacent companies"
      description={`Five-year single-name CDS spreads · ${formatDate(dates[0])} – ${formatDate(dates[1])}.`}
      details={
        <>
          <p>
            A credit default swap (CDS) is a financial derivative that allows an investor to swap or
            offset their credit risk with that of another investor. A protection buyer buys a CDS
            from a protection seller, who agrees to reimburse them if the borrower defaults (
            <a
              class="underline underline-offset-2"
              href="https://www.investopedia.com/terms/c/creditdefaultswap.asp"
            >
              Investopedia
            </a>
            ).
          </p>
          <p>As any other financial product they follow supply and demand:</p>
          <ul class="list-disc space-y-1 pl-5">
            <li>
              protection buyers might be willing to pay more because they perceive higher credit
              risk
            </li>
            <li>protection sellers may demand higher compensation for the very same reason</li>
          </ul>
          <p>Furthermore, as is standard, if liquidity detoriates, the price skyrockets</p>
          <p>
            The plot shows spreads (in basis points, 1bp=0.01%) for protection for specific
            companies against a default in the next 5 years.{" "}
          </p>
          <p>
            Spreads are going up, this means investors are getting more and more wary about certain
            companies, especially Oracle (
            <a class="underline underline-offset-2" href="https://finance.yahoo.com/quote/ORCL/">
              $ORCL
            </a>
            ) and CoreWeave (
            <a class="underline underline-offset-2" href="https://finance.yahoo.com/quote/CRWV/">
              $CRWV
            </a>
            ). The trend is clear, a lot of money is being invested in the field, and as such more
            and more investors want to "hedge" underlying risks, or speculate on defaults.
          </p>
          <p>
            Dots: observed spreads. Lines: interpolation between observations, smoothed with a
            centered five-session average. Missing values are excluded.
          </p>
        </>
      }
      source={
        <>
          {" "}
          <a href="https://irates.today/capex.html">irates.today – AI capex/CDS</a>{" "}
        </>
      }
      sourceNote={
        <>
          Derived from the{" "}
          <a class="underline underline-offset-2" href="https://pddata.dtcc.com/">
            SEC security-based swap public dissemination tape
          </a>
          . Downloaded 1 December 2026.
        </>
      }
    >
      <div class="@container min-w-0">
        <div class="grid items-start gap-4 @min-[30rem]:grid-cols-[minmax(0,1fr)_8rem]">
          <svg ref={plot} class="block w-full" height="400" />
          <div class="space-y-2 text-xs text-ink-soft">
            <ChartHint>Click to hide or show.</ChartHint>
            <div class="flex flex-wrap gap-1 @min-[30rem]:flex-col">
              {data.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  disabled={!hidden.has(id) && hidden.size === data.length - 1}
                  onClick={() => toggle(id)}
                  class={`inline-flex cursor-pointer items-center gap-1.5 border border-ink/25 px-2 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 ${hidden.has(id) ? "opacity-45 line-through" : ""}`}
                >
                  <span class="size-2.5 rounded-xs" style={{ backgroundColor: colors(id) }} />
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Chart>
  );
}
