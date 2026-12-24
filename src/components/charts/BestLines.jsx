import { useEffect, useRef } from "preact/hooks";
import {
  axisBottom,
  axisLeft,
  curveStepAfter,
  line,
  pointer,
  scaleLinear,
  scaleUtc,
  select,
  utcDay,
  utcFormat,
  utcMonth,
} from "d3";
import dataset from "@/data/eci-models.json";
import { usePlotWidth } from "./access";
import { drawMarks } from "./companies";
import { pointTooltip } from "./pointTooltip";

const formatDate = utcFormat("%-d %b %Y");
const daysPerMonth = 30.44;
const height = 400;
const labelGap = 16;

export const start = new Date(dataset.startDate);
export const end = new Date(dataset.endDate);
export const models = dataset.models.map((model) => ({ ...model, time: new Date(model.date) }));
export const invitation = dataset.invitation;

// Models that scored higher than everything released before them, from the one
// that was the best when the chart starts. `group` is in order of date.
export function bestSoFar(group) {
  let best = -Infinity;
  const records = group.filter(({ eci }) => {
    if (eci <= best) return false;
    best = eci;
    return true;
  });
  return records.slice(
    Math.max(
      0,
      records.findLastIndex(({ time }) => time < start),
    ),
  );
}

// The gap is measured at round scores, so that we do not choose the models.
const scores = [130, 140, 150, 160];

export function gapsBetween(leader, follower) {
  return scores.flatMap((score) => {
    const reached = (group) => group.find(({ eci }) => eci >= score);
    const first = reached(leader);
    const second = reached(follower);
    if (!first || !second || second.time <= first.time) return [];
    const months = Math.round(utcDay.count(first.time, second.time) / daysPerMonth);
    return [{ score, first, second, months }];
  });
}

// What the chart draws a symbol for. A model can be on two lines, such as paid
// and small paid, and gets one symbol.
export function drawnModels(lines, every) {
  const inTime = ({ time }) => time >= start;
  const best = new Set(lines.flatMap(({ best: records }) => records).filter(inTime));
  const others = every
    ? new Set(lines.flatMap(({ group }) => group).filter((m) => inTime(m) && !best.has(m)))
    : new Set();
  return { best: [...best], others: [...others] };
}

// Labels at the end of the lines, pushed apart when lines end close together.
function spread(labels) {
  const sorted = [...labels].sort((a, b) => a.at - b.at);
  for (let pass = 0; pass < sorted.length; pass += 1) {
    sorted.forEach((label, index) => {
      const above = sorted[index - 1];
      const overlap = above ? above.at + labelGap - label.at : 0;
      if (overlap > 0) {
        above.at -= overlap / 2;
        label.at += overlap / 2;
      }
    });
  }
  return sorted;
}

const describe = ({ model, organization, time, eci }) => [
  model,
  `${organization.replace(",", " and ")}, ${formatDate(time)}`,
  `score ${eci.toFixed(1)}`,
];

// Best score so far of each line. A line is `{ id, name, color, dashed, group, best }`:
// `group` has all its models, `best` the records. `every` also draws the models that
// set no record. `gap` joins the day that the `leader` reached a score with the day
// that the `follower` did. `cursor` adds a line that reads all the values of a day.
export function BestLines({ lines, every = false, gap, margin, cursor = false }) {
  const [plot, width] = usePlotWidth();
  const viewport = useRef(null);
  const shown = lines.filter(({ best }) => best.length > 0);

  useEffect(() => {
    if (width <= 80) return;

    const svg = select(plot.current);
    const wide = width >= 620;
    const longest = Math.max(0, ...shown.map(({ name }) => name.length));
    const left = 34;
    const right = width - (wide ? margin : Math.max(24, 16 + longest * 6.8));
    const top = 30;
    const baseline = height - 28;
    const x = scaleUtc([start, end], [left, right]);
    const y = scaleLinear([110, 180], [baseline, top]);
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
      .attr("transform", `translate(0,${baseline})`)
      .call(
        axisBottom(x)
          .ticks(utcMonth.every(wide ? 6 : 12))
          .tickFormat(utcFormat(wide ? "%b %Y" : "%Y"))
          .tickSizeOuter(0),
      );
    const note = (text, atX, atY, anchor) =>
      svg
        .append("text")
        .attr("x", atX)
        .attr("y", atY)
        .attr("text-anchor", anchor)
        .attr("fill", "currentColor")
        .attr("font-size", 12)
        .text(text);
    note("Ability score (many benchmarks combined)", left, 14, "start");
    if (!shown.length) {
      note("Add a line or a company to see it here.", (left + right) / 2, height / 2, "middle");
      return () => svg.selectAll("*").remove();
    }

    const tooltip = pointTooltip(svg, viewport.current, height);
    const drawn = drawnModels(shown, every);
    const marks = {
      at: ({ time, eci }) => [x(time), y(eci)],
      describe,
      tooltip,
      focusable: cursor,
    };

    // The area of the cursor is under the marks, so that both can be pointed at.
    if (cursor) drawCursor();
    drawMarks(svg, drawn.others, { ...marks, r: wide ? 3.5 : 3 }).attr("opacity", 0.55);

    shown.forEach(({ color, dashed, best }) =>
      svg
        .append("path")
        .datum([...best, { ...best.at(-1), time: end }])
        .attr("pointer-events", "none")
        .attr(
          "d",
          line()
            .x(({ time }) => Math.max(left, x(time)))
            .y(({ eci }) => y(eci))
            .curve(curveStepAfter),
        )
        .attr("fill", "none")
        .attr("stroke", color)
        .attr("stroke-dasharray", dashed ? "5 4" : null)
        .attr("stroke-width", 2.5),
    );
    spread(
      shown.map(({ name, best }) => ({ name, last: best.at(-1), at: y(best.at(-1).eci) })),
    ).forEach(({ name, last, at }) => {
      const label = svg
        .append("text")
        .attr("x", right + 12)
        .attr("y", at + 4)
        .attr("fill", "currentColor")
        .attr("font-size", 13);
      label.append("tspan").attr("font-weight", 700).text(name);
      if (wide) {
        label
          .append("tspan")
          .attr("dx", 6)
          .attr("font-size", 11)
          .text(last.model.replace(" Preview", ""));
      }
    });

    drawGaps();
    drawMarks(svg, drawn.best, { ...marks, r: wide ? 5 : 4 });

    function drawGaps() {
      const ahead = shown.find(({ id }) => id === gap?.leader);
      const behind = shown.find(({ id }) => id === gap?.follower);
      if (!ahead || !behind) return;
      gapsBetween(ahead.best, behind.best).forEach(({ score, first, second, months }) => {
        const level = y(score);
        const from = Math.max(left, x(first.time));
        const to = x(second.time);
        const apart = months === 1 ? "1 month" : `${months} months`;
        const text = [
          `Score ${score}: ${apart} apart`,
          `${ahead.name}: ${first.model}, ${formatDate(first.time)}`,
          `${behind.name}: ${second.model}, ${formatDate(second.time)}`,
        ];
        const group = svg.append("g");
        group
          .append("line")
          .attr("x1", from)
          .attr("x2", to)
          .attr("y1", level)
          .attr("y2", level)
          .attr("stroke", behind.color)
          .attr("stroke-width", 2.5)
          .attr("stroke-linecap", "round")
          .attr("stroke-dasharray", "1 5");
        // Near the end of the chart the label moves down, away from the line's name.
        group
          .append("text")
          .attr("x", to + 7)
          .attr("y", level + (to > right - 12 ? 32 : 16))
          .attr("fill", "currentColor")
          .attr("stroke", "var(--color-paper)")
          .attr("stroke-width", 3)
          .attr("paint-order", "stroke")
          .attr("font-size", 12)
          .attr("font-weight", 700)
          .text(apart);
        group
          .append("rect")
          .attr("x", from - 8)
          .attr("y", level - 12)
          .attr("width", to - from + 70)
          .attr("height", 32)
          .attr("fill", "transparent")
          .attr("tabindex", 0)
          .attr("role", "img")
          .attr("aria-label", text.join(", "))
          .on("pointerenter focus", () => tooltip.show((from + to) / 2, level, text))
          .on("pointerleave blur", () => tooltip.hide());
      });
    }

    function drawCursor() {
      const bestOn = ({ best }, date) => best.findLast(({ time }) => time <= date);
      const rule = svg
        .append("line")
        .attr("display", "none")
        .attr("pointer-events", "none")
        .attr("y1", top)
        .attr("y2", baseline)
        .attr("stroke", "var(--color-graphite)");
      let selected = end;
      const hide = () => {
        rule.attr("display", "none");
        tooltip.hide();
      };
      const show = (date) => {
        selected = new Date(Math.min(end, Math.max(start, date)));
        rule.attr("display", null).attr("x1", x(selected)).attr("x2", x(selected));
        const text = [
          formatDate(selected),
          ...shown.map((group) => {
            const model = bestOn(group, selected);
            return `${group.name}: ${model ? `${model.model}, ${model.eci.toFixed(1)}` : "nothing yet"}`;
          }),
        ];
        tooltip.show(x(selected), y(130), wide ? text : text.map((row) => row.split(": ").at(-1)));
        area
          .attr("aria-valuenow", utcMonth.count(start, selected))
          .attr("aria-valuetext", text.join(". "));
      };
      const area = svg
        .append("rect")
        .attr("x", left)
        .attr("y", top)
        .attr("width", right - left)
        .attr("height", baseline - top)
        .attr("fill", "transparent")
        .attr("tabindex", 0)
        .attr("role", "slider")
        .attr("aria-label", "Best model of each line. Use the arrow keys to move by month.")
        .attr("aria-valuemin", 0)
        .attr("aria-valuemax", utcMonth.count(start, end))
        .attr("aria-valuenow", utcMonth.count(start, end))
        .on("pointermove", (event) => show(x.invert(pointer(event, svg.node())[0])))
        .on("pointerleave", hide)
        .on("focus", () => show(selected))
        .on("blur", hide)
        .on("keydown", (event) => {
          const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
          if (!step) return;
          event.preventDefault();
          show(utcMonth.offset(selected, step));
        });
    }

    return () => svg.selectAll("*").remove();
  }, [width, lines, every, gap]);

  return (
    <div ref={viewport} class="min-w-0">
      <svg ref={plot} class="block w-full" height={height} />
    </div>
  );
}
