import { useEffect, useRef, useState } from "preact/hooks";
import { axisBottom, axisLeft, max, scaleBand, scaleLinear, select, stack } from "d3";
import { Chart, ChartHint } from "@/components/Chart";
import { pointTooltip } from "./pointTooltip";
import dataset from "@/data/bond-issuance.json";

const companies = dataset.companies;
const companyIds = companies.map(({ id }) => id);
const companyById = new Map(companies.map((company) => [company.id, company]));
const quarters = dataset.quarters;
const formatQuarter = (quarter) => quarter.replace("Q", " Q");
const formatBillions = (value) => `$${value.toFixed(2)}B`;
const formatTick = (value) => `$${value.toFixed(0)}B`;

export function BondIssuance({ class: className = "", detailed = false }) {
  const plot = useRef(null);
  const viewport = useRef(null);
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
    const height = 420;
    const left = 54;
    const right = width - 12;
    const top = 26;
    const baseline = height - 72;
    const visibleCompanies = companies.filter(({ id }) => !hidden.has(id));
    const visibleIds = visibleCompanies.map(({ id }) => id);
    const quarterLabels = quarters.map(({ quarter }) => quarter);
    const x = scaleBand(quarterLabels, [left, right]).padding(0.24);
    const visibleMax =
      max(quarters, (record) =>
        visibleIds.reduce((sum, id) => sum + (record.values[id] ?? 0), 0),
      ) ?? 1;
    const y = scaleLinear([0, visibleMax], [baseline, top]).nice(5);
    const layers = stack()
      .keys(visibleIds)
      .value((record, id) => record.values[id] ?? 0)(quarters);

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .ticks(5)
          .tickFormat(formatTick)
          .tickSize(left - right)
          .tickPadding(6),
      )
      .call((axis) => axis.select(".domain").remove())
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.08));

    const visibleTicks =
      width >= 560
        ? quarterLabels
        : quarterLabels.filter((_, index) => index % 2 === 0 || index === quarterLabels.length - 1);
    svg
      .append("g")
      .attr("transform", `translate(0,${baseline})`)
      .call(axisBottom(x).tickValues(visibleTicks).tickSizeOuter(0))
      .call((axis) =>
        axis
          .selectAll(".tick text")
          .attr("font-size", 10)
          .attr("transform", "rotate(-45)")
          .attr("text-anchor", "end")
          .attr("dx", "-0.35em")
          .attr("dy", "0.35em")
          .text((quarter) => formatQuarter(quarter)),
      );

    svg
      .append("text")
      .attr("x", left)
      .attr("y", 14)
      .attr("fill", "currentColor")
      .attr("font-size", 12)
      .text("Gross debt issuance, $bn");

    const releaseQuarter = "2023Q1";
    const releaseX = x(releaseQuarter) - (x.step() - x.bandwidth()) / 2;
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

    const tooltip = pointTooltip(svg, viewport.current, height);
    layers.forEach((layer) => {
      const company = companyById.get(layer.key);
      svg
        .append("g")
        .attr("fill", company.color)
        .selectAll("rect")
        .data(layer)
        .join("rect")
        .attr("x", (segment) => x(segment.data.quarter))
        .attr("width", x.bandwidth())
        .attr("y", (segment) => y(segment[1]))
        .attr("height", (segment) => Math.max(0, y(segment[0]) - y(segment[1])))
        .attr("tabindex", (segment) => (segment.data.values[layer.key] > 0 ? 0 : null))
        .on("pointerenter focus", function (_, segment) {
          if (segment.data.values[layer.key] <= 0) return;
          select(this).attr("stroke", "var(--color-ink)").attr("stroke-width", 1);
          tooltip.show(
            x(segment.data.quarter) + x.bandwidth() / 2,
            (y(segment[0]) + y(segment[1])) / 2,
            [
              `${company.name} · ${formatQuarter(segment.data.quarter)}`,
              formatBillions(segment.data.values[layer.key]),
              `Quarter total: ${formatBillions(segment.data.totalUsdBillions)}`,
            ],
          );
        })
        .on("pointerleave blur", function () {
          select(this).attr("stroke", null).attr("stroke-width", null);
          tooltip.hide();
        });
    });

    return () => svg.selectAll("*").remove();
  }, [width, hidden]);

  function toggle(id) {
    setHidden((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else if (next.size < companyIds.length - 1) next.add(id);
      return next;
    });
  }

  return (
    <Chart
      detailed={detailed}
      id="bond-issuance"
      class={className}
      title={dataset.title}
      description={`Quarterly gross bond issuance by major hyperscalers, ${dataset.startQuarter}–${dataset.endQuarter} (USD billions).`}
      details={
        <>
          <p>
            Free cash flow is no longer enough on its own. Hyperscalers have increasingly tapped
            debt markets to finance data centres, chips and energy contracts.
          </p>
          <p>
            Values come from SEC 10-Q and 10-K XBRL filings and are grouped by the calendar quarter
            containing each period end. Companies report debt proceeds under different XBRL tags;
            missing quarters are treated as zero. The incomplete 2026Q4 period is excluded.
          </p>
        </>
      }
      source={
        <>
          <a href="https://www.sec.gov/search-filings/edgar-application-programming-interfaces">
            SEC EDGAR Company Facts
          </a>
        </>
      }
      sourceNote={
        <>
          Gross debt issuance from 10-Q and 10-K filings. Extracted by{" "}
          <a href={`${__REPO__}/blob/HEAD/extractors/bond_issuance.py`}>
            <code>extractors/bond_issuance.py</code>
          </a>
          . {dataset.note}
        </>
      }
    >
      <div class="@container min-w-0">
        <div class="grid items-start gap-4 @min-[30rem]:grid-cols-[minmax(0,1fr)_8rem]">
          <div ref={viewport} class="min-w-0">
            <svg ref={plot} class="block w-full" height="420" />
          </div>
          <div class="space-y-2 text-xs text-ink-soft">
            <p class="font-bold text-ink">Company</p>
            <ChartHint>Click to hide or show.</ChartHint>
            <div class="flex flex-wrap gap-1 @min-[30rem]:flex-col">
              {companies.map(({ id, name, color }) => (
                <button
                  key={id}
                  type="button"
                  disabled={!hidden.has(id) && hidden.size === companyIds.length - 1}
                  onClick={() => toggle(id)}
                  class={`inline-flex cursor-pointer items-center gap-1.5 border border-ink/25 px-2 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 ${hidden.has(id) ? "opacity-45 line-through" : ""}`}
                >
                  <span class="size-2.5 shrink-0 rounded-xs" style={{ backgroundColor: color }} />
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
