import { useEffect, useRef } from "preact/hooks";
import { axisBottom, axisLeft, line, scaleLinear, scaleUtc, select, utcFormat, utcParse } from "d3";
import { Chart } from "@/components/Chart";
import dataset from "@/data/claude-progress.json";
import { usePlotWidth } from "./access";
import { CompanyMark, drawMarks } from "./companies";
import { Toggle, useChoices } from "./Filters";
import { pointTooltip } from "./pointTooltip";

const parseDate = utcParse("%Y-%m-%d");
const formatDate = utcFormat("%-d %b %Y");
const { models, before, after } = dataset;
const outside = dataset.public;
const toPoint = ({ date, eci }) => ({ date: parseDate(date), eci });
const [first, bend, last] = dataset.line.map(toPoint);
const oldPace = dataset.oldPace.map(toPoint);
const gap = Math.round(last.eci - oldPace[1].eci);
const claudeModels = models.map((model) => ({ ...model, organization: "Anthropic" }));
const height = 320;

const describe = ({ model, date, eci, released }) => [
  model,
  released ? "released" : "never released",
  `in use inside from ${formatDate(parseDate(date))}`,
  `score ${eci.toFixed(1)}`,
];

function Plot() {
  const chosen = useChoices(["released", "never", "trend"]);
  const [released, never, trend] = ["released", "never", "trend"].map(chosen.has);
  const [plot, width] = usePlotWidth();
  const viewport = useRef(null);

  useEffect(() => {
    if (width <= 80) return;

    const svg = select(plot.current);
    const left = 34;
    const right = width - 12;
    const top = 28;
    const bottom = height - 26;
    const x = scaleUtc([parseDate("2024-01-15"), parseDate("2027-01-15")], [left, right]);
    const y = scaleLinear([120, 190], [bottom, top]);
    const path = line()
      .x(({ date }) => x(date))
      .y(({ eci }) => y(eci));

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(7)
          .tickSize(left - right)
          .tickPadding(6),
      )
      .call((axis) => axis.select(".domain").remove())
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.08));
    svg
      .append("g")
      .attr("transform", `translate(0,${bottom})`)
      .call(
        axisBottom(x)
          .ticks(width < 500 ? 3 : 6)
          .tickSizeOuter(0),
      );
    svg
      .append("text")
      .attr("x", left)
      .attr("y", 14)
      .attr("fill", "currentColor")
      .attr("font-size", 12)
      .text("Ability score, Anthropic's own version");

    const tooltip = pointTooltip(svg, viewport.current, height);
    const drawLine = (points) =>
      svg
        .append("path")
        .datum(points)
        .attr("d", path)
        .attr("fill", "none")
        .attr("stroke", "var(--color-graphite)")
        .attr("stroke-width", 2);
    if (trend) drawLine([first, bend, last]);
    if (trend) drawLine(oldPace).attr("stroke-dasharray", "2 5").attr("stroke-linecap", "round");

    const shown = claudeModels.filter((model) => (model.released ? released : never));
    drawMarks(svg, shown, {
      at: ({ date, eci }) => [x(parseDate(date)), y(eci)],
      r: 5,
      describe,
      tooltip,
      focusable: true,
      hollow: ({ released }) => !released,
    });

    const label = (at, dy, lines) => {
      const text = svg
        .append("text")
        .attr("y", y(at.eci) + dy)
        .attr("text-anchor", "end")
        .attr("fill", "currentColor")
        .attr("font-size", 12);
      lines.forEach((words, index) =>
        text
          .append("tspan")
          .attr("x", at.x)
          .attr("dy", index ? 15 : 0)
          .attr("font-weight", index ? 400 : 700)
          .text(words),
      );
    };
    const newest = toPoint(models.at(-1));
    if (never) label({ x: x(newest.date) - 10, eci: newest.eci }, 2, [models.at(-1).model]);
    if (trend)
      label({ x: right, eci: oldPace[1].eci }, width < 480 ? 74 : 22, [
        "At the old pace",
        `${gap} points lower`,
      ]);

    return () => svg.selectAll("*").remove();
  }, [width, released, never, trend]);

  return (
    <div ref={viewport} class="min-w-0">
      <svg ref={plot} class="block w-full" height={height} />
      <div class="mt-3 flex flex-wrap justify-center gap-1.5 text-xs">
        <Toggle on={released} onToggle={() => chosen.toggle("released")}>
          <CompanyMark organization="Anthropic" />
          Released, to everyone or by invitation
        </Toggle>
        <Toggle on={never} onToggle={() => chosen.toggle("never")}>
          <CompanyMark organization="Anthropic" hollow />
          Never released
        </Toggle>
        <Toggle on={trend} onToggle={() => chosen.toggle("trend")}>
          <span class="w-5 border-t-2 border-graphite" />
          Trend lines
        </Toggle>
      </div>
    </div>
  );
}

export function ClaudeProgress({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="claude-progress"
      class={className}
      title="Claude models have improved about twice as fast since October 2025"
      description="Each circle is a Claude model, placed on the day Anthropic's staff could start using it. The dotted line shows where the pace of 2024 and 2025 would have led."
      details={
        <>
          <p>
            The ability score here is Anthropic's own version of the{" "}
            <a href="https://epoch.ai/benchmarks/eci">Epoch Capabilities Index</a>, which combines
            many tests into one number.
          </p>
          <p>
            The plot shows the score of each Claude model on the day Anthropic's staff could start
            using it. The line is fitted to the models that beat all the earlier ones, and it may
            bend once, in October 2025 (
            <a href="https://en.wikipedia.org/wiki/Segmented_regression">segmented regression</a>,
            by <a href="https://en.wikipedia.org/wiki/Least_squares">least squares</a>).
          </p>
          <p>
            The line rises {before} points a year before the bend and {after} after it. Anthropic
            reports 15 and 32.6, or 2.2 times as fast (95% interval 1.7 to 2.7). METR measured 1.9
            times (1.5 to 2.8) in October. It guesses that about 80% of the current acceleration
            comes from using AI, "with substantial uncertainty", and that other causes played a
            large part in late 2025. It ruled out one: the computing power used for training did not
            start growing faster.
          </p>
          <p>
            Anthropic made this index and measured these scores itself. As an outside check, we
            repeated the fit on Epoch's own scores, which cover only the models on sale. The pace
            goes from {outside.before} to {outside.after} points a year, {outside.ratio} times as
            fast (95%{" "}
            <a href="https://en.wikipedia.org/wiki/Bootstrapping_(statistics)">bootstrap</a>{" "}
            interval {outside.low} to {outside.high}). The two scales cannot be mixed.
          </p>
          <p>
            We read the points off the figure in Anthropic's report of 10 December 2026. Models 1
            and 8 are not in that figure. Two of the empty circles are early versions, of Mythos
            Preview and of Model 2. The newest scores are the least certain: the 95% range of Model
            7 goes from about 179 to 206.
          </p>
        </>
      }
      source={{
        items: [
          {
            name: "Anthropic, risk update of 10 December 2026",
            href: "https://www.anthropic.com/dec-2026-aird-risk-update",
            use: "figure 2.1.1.A",
          },
        ],
        terms: "The lines are our own calculation.",
      }}
      sourceNote={
        <>
          Extracted from <code>data/access</code> by <code>extractors/access.py</code>.
        </>
      }
    >
      <Plot />
    </Chart>
  );
}
