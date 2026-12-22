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
import dataset from "@/data/sox-history.json";
import { pointTooltip } from "./pointTooltip";

const parseDate = utcParse("%Y-%m-%d");
const formatDate = utcFormat("%-d %b %Y");
const formatAxisDate = utcFormat("%Y");
const formatValue = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const formatTick = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const formatSigned = new Intl.NumberFormat("en-US", {
  signDisplay: "exceptZero",
  maximumFractionDigits: 2,
});
const formatSignedPercent = new Intl.NumberFormat("en-US", {
  signDisplay: "exceptZero",
  maximumFractionDigits: 1,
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
  observation.indexValue > best.indexValue ? observation : best,
);
const releaseIndex = Math.max(
  0,
  observations.findIndex((observation) => observation.date >= chatgptDate),
);
const beforeRelease = observations.slice(0, releaseIndex + 1);
const fromRelease = observations.slice(releaseIndex);
const preChatgpt = beforeRelease.at(-1) ?? first;
const peakGain = (peak.indexValue / preChatgpt.indexValue - 1) * 100;
const latestGain = (last.indexValue / preChatgpt.indexValue - 1) * 100;
const drawdown = (last.indexValue / peak.indexValue - 1) * 100;
const beforeColor = "var(--color-blue)";
const afterColor = "var(--color-oxide)";
const height = 360;

export function SoxIndex({ class: className = "", detailed = false }) {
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
    const y = scaleLinear([0, peak.indexValue], [baseline, top]).nice(5);
    svg.attr("viewBox", `0 0 ${width} ${height}`);

    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(5)
          .tickFormat((value) => formatTick.format(value))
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

    svg
      .append("text")
      .attr("x", left)
      .attr("y", 13)
      .attr("fill", "currentColor")
      .attr("font-size", 12)
      .text("SOX index value");

    const xPosition = (observation) => x(observation.date);
    const yPosition = (observation) => y(observation.indexValue);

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
    const releaseMarker = svg.append("g").attr("pointer-events", "none");
    releaseMarker
      .append("line")
      .attr("x1", releaseX)
      .attr("x2", releaseX)
      .attr("y1", top)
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
      const previous = observations[selectedIndex - 1];
      highlight.attr("display", null);
      highlight.select("line").attr("x1", x(observation.date)).attr("x2", x(observation.date));
      highlight
        .select("circle")
        .attr("cx", x(observation.date))
        .attr("cy", y(observation.indexValue));

      const lines = [
        formatDate(observation.date),
        `SOX ${formatValue.format(observation.indexValue)}`,
      ];
      if (observation.netChange != null) {
        const percent =
          previous && previous.indexValue > 0
            ? (observation.netChange / previous.indexValue) * 100
            : null;
        lines.push(
          `Net change ${formatSigned.format(observation.netChange)}` +
            (percent == null ? "" : ` (${formatSignedPercent.format(percent)}%)`),
        );
      }
      if (observation.high != null && observation.low != null) {
        lines.push(
          `High ${formatValue.format(observation.high)} · Low ${formatValue.format(observation.low)}`,
        );
      }
      tooltip.show(x(observation.date), y(observation.indexValue), lines);
      overlay
        .attr("aria-valuenow", selectedIndex)
        .attr(
          "aria-valuetext",
          `${formatDate(observation.date)}: SOX ${formatValue.format(observation.indexValue)}`,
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
      .attr("aria-label", "SOX index history. Use the arrow keys to inspect dates.")
      .attr("aria-valuemin", 0)
      .attr("aria-valuemax", observations.length - 1)
      .attr("aria-valuenow", observations.length - 1)
      .attr("aria-valuetext", `${formatDate(last.date)}: SOX ${formatValue.format(last.indexValue)}`)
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
      id="sox-index"
      class={className}
      title="SOX: the semiconductor index"
      description={`Daily values of the PHLX Semiconductor Index (SOX), ${formatDate(first.date)} – ${formatDate(last.date)}.`}
      details={
        <>
          <p>
            The PHLX Semiconductor Index (SOX) tracks US-listed semiconductor designers,
            manufacturers and equipment suppliers — the companies at the centre of the AI chip
            supply chain.
          </p>
          <p>
            The index stood at {formatValue.format(preChatgpt.indexValue)} on{" "}
            {formatDate(preChatgpt.date)}, just before ChatGPT’s first release. It peaked at{" "}
            {formatValue.format(peak.indexValue)} on {formatDate(peak.date)} (
            {formatSignedPercent.format(peakGain)}%) and closed at{" "}
            {formatValue.format(last.indexValue)} on {formatDate(last.date)} (
            {formatSignedPercent.format(latestGain)}% since before the release,{" "}
            {formatSignedPercent.format(drawdown)}% below the peak).
          </p>
          <p>
            The index includes NVIDIA (
            <a href="https://finance.yahoo.com/quote/NVDA/">NVDA</a>), Broadcom (
            <a href="https://finance.yahoo.com/quote/AVGO/">AVGO</a>), TSMC (
            <a href="https://finance.yahoo.com/quote/TSM/">TSM</a>), Micron (
            <a href="https://finance.yahoo.com/quote/MU/">MU</a>), AMD (
            <a href="https://finance.yahoo.com/quote/AMD/">AMD</a>), ASML (
            <a href="https://finance.yahoo.com/quote/ASML/">ASML</a>), Intel (
            <a href="https://finance.yahoo.com/quote/INTC/">INTC</a>), Texas Instruments (
            <a href="https://finance.yahoo.com/quote/TXN/">TXN</a>), Arm (
            <a href="https://finance.yahoo.com/quote/ARM/">ARM</a>) and Qualcomm (
            <a href="https://finance.yahoo.com/quote/QCOM/">QCOM</a>). Each ticker links to the
            company’s Yahoo Finance quote page with its own chart. The{" "}
            <a href="https://finance.yahoo.com/quote/%5ESOX/components/">
              full list of SOX components
            </a>{" "}
            is available on Yahoo Finance.
          </p>
          <p>
            The dashed line marks ChatGPT’s first release. Values are daily index closes. Rows
            without a positive index value are excluded; intraday high and low values are shown
            in the tooltip when available.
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
          <a href="https://www.nasdaq.com/market-activity/index/sox">
            Nasdaq – PHLX Semiconductor Index
          </a>
        </>
      }
      sourceNote={
        <>
          Extracted from <code>data/sox.csv</code> by{" "}
          <a href={`${__REPO__}/blob/HEAD/extractors/sox.py`}>
            <code>extractors/sox.py</code>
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
