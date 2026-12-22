import { useEffect, useRef, useState } from "preact/hooks";
import {
  area,
  axisBottom,
  axisLeft,
  bisector,
  extent,
  line,
  pointer,
  scaleLinear,
  scaleUtc,
  select,
  utcFormat,
  utcParse,
} from "d3";
import { Chart } from "@/components/Chart";
import dataset from "@/data/datacenter-development.json";
import { pointTooltip } from "./pointTooltip";

const parseDate = utcParse("%Y-%m-%d");
const formatDate = utcFormat("%b %Y");
const formatAxisDate = utcFormat("%Y");
const formatBillions = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 1,
});
const formatSignedPercent = new Intl.NumberFormat("en-US", {
  signDisplay: "exceptZero",
  maximumFractionDigits: 0,
});

const chatgptDate = parseDate("2022-11-30");
const observations = dataset.observations.map((observation) => ({
  ...observation,
  date: parseDate(observation.date),
}));
const dates = extent(observations, (observation) => observation.date);
const first = observations[0];
const last = observations.at(-1);
const peak = observations.reduce((best, observation) =>
  observation.amountUsdBillions > best.amountUsdBillions ? observation : best,
);
const releaseIndex = Math.max(
  1,
  observations.findIndex((observation) => observation.date > chatgptDate),
);
const beforeRelease = observations.slice(0, releaseIndex);
const fromRelease = observations.slice(releaseIndex - 1);
const preChatgpt = beforeRelease.at(-1) ?? first;
const latestChange = (last.amountUsdBillions / preChatgpt.amountUsdBillions - 1) * 100;
const beforeColor = "var(--color-blue)";
const afterColor = "var(--color-oxide)";
const height = 340;

export function DatacenterDevelopment({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const viewport = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(plot.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (width <= 80) return;

    const svg = select(plot.current);
    const left = 54;
    const right = width - 12;
    const top = 24;
    const baseline = height - 34;
    const x = scaleUtc(dates, [left, right]);
    const y = scaleLinear([0, peak.amountUsdBillions], [baseline, top]).nice(5);
    svg.attr("viewBox", `0 0 ${width} ${height}`);

    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(5)
          .tickFormat((value) => `$${value}B`)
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
          .ticks(width < 420 ? 3 : 6)
          .tickFormat(formatAxisDate)
          .tickSizeOuter(0),
      )
      .call((axis) => axis.selectAll(".tick text").attr("font-size", 10));

    const xPosition = (observation) => x(observation.date);
    const yPosition = (observation) => y(observation.amountUsdBillions);

    svg
      .append("path")
      .datum(observations)
      .attr(
        "d",
        area()
          .x(xPosition)
          .y0(baseline)
          .y1(yPosition),
      )
      .attr("fill", beforeColor)
      .attr("fill-opacity", 0.1);

    svg
      .append("path")
      .datum(beforeRelease)
      .attr(
        "d",
        line()
          .x(xPosition)
          .y(yPosition),
      )
      .attr("fill", "none")
      .attr("stroke", beforeColor)
      .attr("stroke-width", 1.6);

    svg
      .append("path")
      .datum(fromRelease)
      .attr(
        "d",
        line()
          .x(xPosition)
          .y(yPosition),
      )
      .attr("fill", "none")
      .attr("stroke", afterColor)
      .attr("stroke-width", 2.2);

    const releaseX = x(chatgptDate);
    const releasePrevious = observations[releaseIndex - 1];
    const releaseNext = observations[releaseIndex];
    const releaseProgress =
      (chatgptDate - releasePrevious.date) / (releaseNext.date - releasePrevious.date);
    const releaseValue =
      releasePrevious.amountUsdBillions +
      releaseProgress * (releaseNext.amountUsdBillions - releasePrevious.amountUsdBillions);
    const releaseY = y(releaseValue);
    const releaseGap = 7;
    const releaseMarker = svg.append("g").attr("pointer-events", "none");
    releaseMarker
      .append("line")
      .attr("x1", releaseX)
      .attr("x2", releaseX)
      .attr("y1", top)
      .attr("y2", Math.min(baseline, releaseY - releaseGap))
      .attr("stroke", "var(--color-graphite)")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "3 4");
    releaseMarker
      .append("line")
      .attr("x1", releaseX)
      .attr("x2", releaseX)
      .attr("y1", Math.max(top, releaseY + releaseGap))
      .attr("y2", baseline)
      .attr("stroke", "var(--color-graphite)")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "3 4");
    releaseMarker
      .append("text")
      .attr("transform", `translate(${releaseX - 5},${(top + baseline) / 2}) rotate(-90)`)
      .attr("text-anchor", "middle")
      .attr("font-size", 10)
      .attr("font-weight", 700)
      .attr("fill", "var(--color-ink-soft)")
      .text("ChatGPT first release");

    const highlight = svg.append("g").attr("display", "none").attr("pointer-events", "none");
    highlight
      .append("line")
      .attr("y1", top)
      .attr("y2", baseline)
      .attr("stroke", "var(--color-graphite)")
      .attr("stroke-width", 1);
    highlight
      .append("circle")
      .attr("r", 4)
      .attr("fill", "var(--color-paper)")
      .attr("stroke", "var(--color-ink)")
      .attr("stroke-width", 1.5);

    const tooltip = pointTooltip(svg, viewport.current, height);
    const bisectDate = bisector((observation) => observation.date).left;
    let selectedIndex = observations.length - 1;

    function showObservation(index) {
      selectedIndex = Math.max(0, Math.min(observations.length - 1, index));
      const observation = observations[selectedIndex];
      highlight.attr("display", null);
      highlight.select("line").attr("x1", x(observation.date)).attr("x2", x(observation.date));
      highlight
        .select("circle")
        .attr("cx", x(observation.date))
        .attr("cy", y(observation.amountUsdBillions));
      const status = observation.status ? ` (${observation.status})` : "";
      tooltip.show(x(observation.date), y(observation.amountUsdBillions), [
        formatDate(observation.date),
        `${formatBillions.format(observation.amountUsdBillions)}B annual rate${status}`,
      ]);
      overlay
        .attr("aria-valuenow", selectedIndex)
        .attr(
          "aria-valuetext",
          `${formatDate(observation.date)}: ${formatBillions.format(observation.amountUsdBillions)} billion annual rate`,
        );
    }

    function hideObservation() {
      highlight.attr("display", "none");
      tooltip.hide();
    }

    function handlePointerMove(event) {
      const [pointerX] = pointer(event, svg.node());
      const hoveredDate = x.invert(pointerX);
      const nextIndex = bisectDate(observations, hoveredDate, 1);
      const previousIndex = nextIndex - 1;
      if (nextIndex >= observations.length) {
        showObservation(observations.length - 1);
        return;
      }
      const nearest =
        previousIndex < 0 ||
        hoveredDate - observations[previousIndex].date <=
          observations[nextIndex].date - hoveredDate
          ? previousIndex
          : nextIndex;
      showObservation(Math.max(0, nearest));
    }

    function handleKeyDown(event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showObservation(selectedIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showObservation(selectedIndex + 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        showObservation(0);
      } else if (event.key === "End") {
        event.preventDefault();
        showObservation(observations.length - 1);
      }
    }

    const overlay = svg
      .append("rect")
      .attr("x", left)
      .attr("y", top)
      .attr("width", right - left)
      .attr("height", baseline - top)
      .attr("fill", "transparent")
      .attr("pointer-events", "all")
      .attr("tabindex", 0)
      .attr("role", "slider")
      .attr("aria-label", "Data center construction spending history. Use the arrow keys to inspect months.")
      .attr("aria-valuemin", 0)
      .attr("aria-valuemax", observations.length - 1)
      .attr("aria-valuenow", observations.length - 1)
      .attr(
        "aria-valuetext",
        `${formatDate(last.date)}: ${formatBillions.format(last.amountUsdBillions)} billion annual rate`,
      )
      .on("pointermove", handlePointerMove)
      .on("pointerleave", hideObservation)
      .on("focus", () => showObservation(selectedIndex))
      .on("blur", hideObservation)
      .on("keydown", handleKeyDown);

    return () => svg.selectAll("*").remove();
  }, [width]);

  return (
    <Chart
      detailed={detailed}
      id="datacenter-development"
      class={className}
      title="Data center construction spending"
      description={`US private data center construction spending, ${formatDate(first.date)} – ${formatDate(last.date)} (USD billions, seasonally adjusted annual rate).`}
      details={
        <>
          <p>
            Private data center construction spending measures the value of construction put in
            place for data center buildings. It is reported at a seasonally adjusted annual rate,
            meaning the monthly figure is the pace that would be spent over a year at that month’s
            rate.
          </p>
          <p>
            Spending stood at {formatBillions.format(preChatgpt.amountUsdBillions)}B in{" "}
            {formatDate(preChatgpt.date)}, just before ChatGPT’s first release. It reached{" "}
            {formatBillions.format(last.amountUsdBillions)}B in {formatDate(last.date)}, a change
            of {formatSignedPercent.format(latestChange)}% since then.
          </p>
          <p>
            The dashed line marks ChatGPT’s first release. The latest two revised months and the
            preliminary latest month are marked as such in the tooltip. Values come from the U.S.
            Census Bureau’s Construction Spending release.
          </p>
        </>
      }
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={
        <>
          <span class="inline-flex items-center gap-1.5">
            <span class="size-2.5 rounded-xs" style={{ backgroundColor: beforeColor }} />
            Before ChatGPT release
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="size-2.5 rounded-xs" style={{ backgroundColor: afterColor }} />
            From ChatGPT release
          </span>
        </>
      }
      source={
        <>
          <a href="https://www.census.gov/construction/c30/c30index.html">
            U.S. Census Bureau – Construction Spending
          </a>
        </>
      }
      sourceNote={
        <>
          U.S. Census Bureau, Construction Spending (Value of Construction Put in Place).
          Imported from <code>data/datacenterspending.csv</code> by{" "}
          <a href={`${__REPO__}/blob/HEAD/extractors/datacenterspending.py`}>
            <code>extractors/datacenterspending.py</code>
          </a>
          . {dataset.note}
        </>
      }
    >
      <div ref={viewport} class="min-w-0">
        <svg ref={plot} class="block w-full" height={height} />
      </div>
    </Chart>
  );
}
