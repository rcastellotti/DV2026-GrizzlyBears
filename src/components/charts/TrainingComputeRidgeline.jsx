import { useEffect, useRef, useState } from "preact/hooks";
import { area, axisBottom, extent, max, median, range, scaleLinear, select, utcFormat, utcParse } from "d3";
import dataset from "@/data/ai-training-compute.json";
import { Chart, ChartHint } from "@/components/Chart";
import { pointTooltip } from "./pointTooltip";

const downloadDate = utcFormat("%-d %B %Y")(utcParse("%Y-%m-%d")(dataset.downloaded));
const colors = ["#a35c36", "#9b7428", "#438363", "#376f93", "#586ca0", "#815b98", "#ad5065"];
const periods = range(dataset.startYear, dataset.endYear + 1, 2).map((year) => {
  const models = dataset.models
    .filter((model) => {
      const published = Number(model.date.slice(0, 4));
      return published >= year && published <= year + 1;
    })
    .map((model) => ({ ...model, logCompute: Math.log10(model.computeFlop) }));
  return {
    label: `${year}–${year + 1}`,
    models,
    median: median(models, (model) => model.logCompute),
  };
});
const computeExtent = extent(dataset.models, (model) => Math.log10(model.computeFlop));
// Keep the axis fixed when smoothing changes; include the Gaussian tails.
const domain = [Math.floor(computeExtent[0] - 3.2), Math.ceil(computeExtent[1] + 3.2)];
const samples = [...range(domain[0], domain[1], 0.04), domain[1]];
const bandwidth = 0.35;
const firstBaseline = 90;
const rowHeight = 63;
const lastRowGap = 24;
const axisGap = 60;
const bottom = firstBaseline + (periods.length - 1) * rowHeight + lastRowGap + axisGap;
const height = bottom + 64;
const superscript = (value) =>
  String(value)
    .split("")
    .map((digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(digit)] ?? "⁻")
    .join("");
const formatCompute = (value) => `${value.toExponential(2).replace("e+", " × 10^")} FLOP`;

function estimateDensity(models, bandwidth, value) {
  return (
    models.reduce((sum, model) => {
      const distance = (value - model.logCompute) / bandwidth;
      return sum + Math.exp(-0.5 * distance * distance);
    }, 0) /
    (models.length * bandwidth * Math.sqrt(2 * Math.PI))
  );
}

export function TrainingComputeRidgeline({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const [width, setWidth] = useState(0);
  const scrollArea = useRef(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(plot.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;
    const svg = select(plot.current);
    const left = 106;
    const right = width - 18;
    const x = scaleLinear(domain, [left, right]);
    const ridges = periods.map((period) => ({
      ...period,
      density: samples.map((value) => [value, estimateDensity(period.models, bandwidth, value)]),
    }));
    const densityHeight = scaleLinear(
      [0, max(ridges, (ridge) => max(ridge.density, ([, value]) => value))],
      [0, rowHeight * 1.15],
    );
    const ticks = range(Math.ceil(domain[0] / 2) * 2, domain[1] + 1, 2);
    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg
      .append("g")
      .attr("transform", `translate(0,${bottom})`)
      .call(
        axisBottom(x)
          .tickValues(ticks)
          .tickFormat((value) => `10${superscript(value)}`)
          .tickSizeInner(-(bottom - 18))
          .tickSizeOuter(0),
      )
      .call((axis) => {
        const gridlines = axis.selectAll(".tick line");
        gridlines.filter((value) => value === ticks[0] || value === ticks.at(-1)).remove();
        axis.selectAll(".tick line").attr("stroke-opacity", 0.09);
      })
      .call((axis) => axis.selectAll(".tick text").attr("dy", "1.2em"));
    svg
      .append("text")
      .attr("x", right)
      .attr("y", height - 12)
      .attr("text-anchor", "end")
      .attr("font-size", 12)
      .attr("fill", "currentColor")
      .text("Training compute (FLOP)");
    const markers = svg.append("g");

    ridges.forEach(({ label, models, median: middle, density }, index) => {
      const baseline = firstBaseline + index * rowHeight + (index === ridges.length - 1 ? lastRowGap : 0);
      const ridge = svg.append("g");
      ridge
        .append("line")
        .attr("x1", left)
        .attr("x2", right)
        .attr("y1", baseline)
        .attr("y2", baseline)
        .attr("stroke", "currentColor")
        .attr("stroke-opacity", 0.16);
      const labelText = ridge
        .append("text")
        .attr("x", left - 12)
        .attr("y", baseline - 12)
        .attr("text-anchor", "end")
        .attr("fill", "currentColor")
        .attr("font-size", 12);
      labelText.append("tspan").attr("font-weight", 700).text(label);
      labelText
        .append("tspan")
        .attr("x", left - 12)
        .attr("dy", "1.3em")
        .attr("fill", "var(--color-graphite)")
        .text(`n=${models.length}`);
      const shape = area()
        .x(([value]) => x(value))
        .y0(baseline)
        .y1(([, value]) => baseline - densityHeight(value));
      // An opaque paper underlay keeps overlapping ridges legible.
      ridge.append("path").datum(density).attr("d", shape).attr("fill", "var(--color-paper)");
      ridge
        .append("path")
        .datum(density)
        .attr("d", shape)
        .attr("fill", colors[index])
        .attr("fill-opacity", 0.28)
        .attr("stroke", colors[index])
        .attr("stroke-width", 1.7)
        .append("title")
        .text(`${label}: ${models.length} models; median ${formatCompute(10 ** middle)}`);
      markers
        .append("line")
        .attr("x1", x(middle))
        .attr("x2", x(middle))
        .attr("y1", baseline)
        .attr("y2", baseline - Math.max(10, densityHeight(estimateDensity(models, bandwidth, middle))))
        .attr("stroke", colors[index])
        .attr("stroke-width", 2.5)
        .attr("stroke-dasharray", "3,2")
        .append("title")
        .text(`Median: ${formatCompute(10 ** middle)}`);
      markers
        .append("g")
        .selectAll("circle")
        .data(models)
        .join("circle")
        .attr("cx", (model) => x(model.logCompute))
        .attr("cy", baseline + 7)
        .attr("r", 2.7)
        .attr("fill", colors[index])
        .attr("fill-opacity", 0.6)
        .attr("stroke", "transparent")
        .attr("stroke-width", 5)
        .attr("tabindex", 0)
        .on("pointerenter focus", function (_, model) {
          select(this).attr("r", 5).attr("fill-opacity", 1);
          tooltip.show(x(model.logCompute), baseline + 7, [
            model.name,
            `${model.organization} · ${model.date}`,
            formatCompute(model.computeFlop),
            `Epoch confidence: ${model.confidence}`,
          ]);
        })
        .on("pointerleave blur", function () {
          select(this).attr("r", 2.7).attr("fill-opacity", 0.6);
          tooltip.hide();
        });
    });
    markers.raise();
    const tooltip = pointTooltip(svg, scrollArea.current, height);
    return () => svg.selectAll("*").remove();
  }, [width]);

  return (
    <Chart
      id="ai-training-compute"
      detailed={detailed}
      class={className}
      title="How Much Computation Goes Into Training AI?"
      description={`Training-compute distributions for ${dataset.models.length} notable AI models published in ${dataset.startYear}–${dataset.endYear}, grouped into two-year periods. The label n shows how many models are included in each period.`}
      intro="A shift to the right means more computation per model—the workload that chips and data centres must support."
      details={
        <>
          <p>
            Each ridge shows a smoothed distribution; dots show models and dashed markers show medians. FLOP counts
            total floating-point operations.
          </p>
          <p>
            Think of each model dot as the center of a small bell curve. Gaussian smoothing adds those bell curves
            together to show where models cluster. Each ridge has the same total area, so taller peaks show tighter
            clusters within that period.
          </p>
          <p>
            Bandwidth controls how wide each bell curve is. A smaller bandwidth brings out local bumps, while a larger
            one blends nearby clusters. Here the bandwidth is {bandwidth}.
          </p>
          <p>
            This is a selected sample of notable models, not all AI training. {dataset.excludedMissingCompute} models in
            the period lack a usable compute value and are excluded.
          </p>
        </>
      }
      caption={<ChartHint>Hover over or focus a dot to inspect a model’s training compute.</ChartHint>}
      source={
        <>
          <a href="https://epoch.ai/data/ai-models">Epoch AI, ‘Data on AI models’</a>
          {" · "}
          <a href="https://epoch.ai/data/ai-models-documentation/estimation">Compute estimation methodology</a>
          {" · "}
          Licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
        </>
      }
      sourceNote={`Epoch AI, ‘Data on AI models’. Published online at epoch.ai. Retrieved from ‘https://epoch.ai/data/ai-models’ [online resource]. Accessed ${downloadDate}. Publication date determines the period. Only positive, finite training-compute values are included.`}
    >
      <div ref={scrollArea} class="overflow-x-auto" tabIndex={0}>
        <svg ref={plot} class="block w-full min-w-[660px]" height={height} />
      </div>
    </Chart>
  );
}
