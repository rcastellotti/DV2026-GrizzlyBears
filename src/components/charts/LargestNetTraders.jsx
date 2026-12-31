import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { hierarchy, pack } from "d3";
import { Chart } from "@/components/Chart";
import { usePower } from "@/components/PowerProvider";
import { useChartWidth } from "@/lib/useChartWidth";
import {
  ACCENT,
  ACCENT_DARK,
  fmtSigned,
  prefersReducedMotion,
  scopeLabel,
  scopeRows,
} from "@/lib/power";

const IDENTITY = { x: 0, y: 0, k: 1 };

// Match the rest of the dashboard: production is blue, demand is amber.
// Exporters are production-led; importers are demand-led.
const GROUP_FILL = { surplus: ACCENT.generation, deficit: ACCENT.demand };
const GROUP_STROKE = { surplus: ACCENT_DARK.generation, deficit: ACCENT_DARK.demand };

function rowInteractionProps(row, { hoverCountry, leaveCountry, moveTooltip }) {
  return {
    role: "listitem",
    tabIndex: 0,
    "aria-label": `${row.short}: ${fmtSigned(row.balance)} TWh net ${
      row.balance > 0 ? "exporter" : "importer"
    }`,
    onPointerEnter: (event) => hoverCountry(row.iso3, event),
    onPointerMove: (event) => moveTooltip(event),
    onPointerLeave: () => leaveCountry(row.iso3),
    onFocus: (event) => {
      const box = event.currentTarget.getBoundingClientRect();
      hoverCountry(row.iso3, {
        clientX: box.left + Math.min(box.width * 0.55, 220),
        clientY: box.top + box.height / 2,
      });
    },
    onBlur: () => leaveCountry(row.iso3),
  };
}

export function LargestNetTraders({ class: className = "", detailed = false }) {
  const { year, continent, hovered, hoverCountry, leaveCountry, moveTooltip } = usePower();
  const scope = scopeLabel(continent);
  const rows = scopeRows(year, continent);

  const exporters = rows
    .filter((row) => row.balance > 0.05)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 5);
  const importers = rows
    .filter((row) => row.balance < -0.05)
    .sort((a, b) => a.balance - b.balance)
    .slice(0, 5);

  const leadExp = [...rows]
    .filter((row) => row.balance > 0.05)
    .sort((a, b) => b.balance - a.balance)[0];
  const leadImp = [...rows]
    .filter((row) => row.balance < -0.05)
    .sort((a, b) => a.balance - b.balance)[0];

  const frameRef = useRef(null);
  const width = useChartWidth(frameRef, 280);
  const [zoom, setZoom] = useState(IDENTITY);
  const zoomKeyRef = useRef(null);
  const reduced = prefersReducedMotion();

  const layout = useMemo(() => {
    if (width <= 0 || (!exporters.length && !importers.length)) return null;
    const groups = [];
    if (exporters.length) {
      groups.push({
        name: "Net exporters",
        kind: "surplus",
        children: exporters.map((row) => ({
          name: row.short,
          row,
          kind: "surplus",
          value: Math.abs(row.balance),
        })),
      });
    }
    if (importers.length) {
      groups.push({
        name: "Net importers",
        kind: "deficit",
        children: importers.map((row) => ({
          name: row.short,
          row,
          kind: "deficit",
          value: Math.abs(row.balance),
        })),
      });
    }
    const root = hierarchy({ name: "Largest net traders", children: groups }).sum(
      (datum) => datum.value || 0,
    );
    const packed = pack().size([width, width]).padding(3)(root);
    const packedGroups = packed.children || [];
    const pad = 5;
    const minY = Math.min(...packedGroups.map((group) => group.y - group.r)) - pad;
    const maxY = Math.max(...packedGroups.map((group) => group.y + group.r)) + pad;
    return {
      groups: packedGroups,
      leaves: packed.leaves(),
      viewY: minY,
      viewHeight: maxY - minY,
    };
  }, [width, year, continent]);

  useEffect(() => {
    zoomKeyRef.current = null;
    setZoom(IDENTITY);
  }, [layout]);

  const handlers = { hoverCountry, leaveCountry, moveTooltip };
  const handlersForRow = handlers;
  const zoomed = zoom.k > 1.01;
  const hasLeafHover = !!layout && layout.leaves.some((node) => node.data.row.iso3 === hovered);
  const exportTotal = exporters.reduce((sum, row) => sum + row.balance, 0);
  const importTotal = importers.reduce((sum, row) => sum + Math.abs(row.balance), 0);

  const resetZoom = () => {
    zoomKeyRef.current = null;
    setZoom(IDENTITY);
  };

  const zoomTo = (node, key) => {
    if (zoomKeyRef.current === key) {
      resetZoom();
      return;
    }
    const minDim = Math.min(width, layout.viewHeight);
    const k = Math.min(5.5, Math.max(1.3, (minDim * 0.42) / Math.max(1, node.r)));
    zoomKeyRef.current = key;
    setZoom({
      k,
      x: width / 2 - k * node.x,
      y: layout.viewY + layout.viewHeight / 2 - k * node.y,
    });
  };

  const transition = reduced ? "none" : "transform 620ms cubic-bezier(0.65, 0, 0.35, 1)";

  return (
    <Chart
      id="largest-net-traders"
      detailed={detailed}
      class={className}
      title="Largest net traders"
      description={`The five largest net exporters and five largest net importers of electricity in ${scope}, ${year}, shown as a zoomable circle packing. Blue circles are net exporters (production exceeds demand); yellow circles are net importers (demand exceeds production). Only magnitudes above 0.05 TWh are considered as trade.`}
      details={
        <>
          <p>
            Net trade balance is a country's electricity production minus its demand. A positive
            balance means the country generated more than it consumed and was a net exporter; a
            negative balance means it consumed more than it generated and relied on net imports.
          </p>
          <p>
            Ember's yearly dataset reports national demand and total generation rather than
            bilateral flows. The balance is therefore the net result of all cross-border trade,
            not a measure of how much electricity a country exported to any particular neighbour.
          </p>
          <p>
            The circle-packing view groups the five largest net exporters and five largest net
            importers. Blue marks net exporters, where production exceeds demand, and amber marks
            net importers, where demand exceeds production — the same production and demand colours
            used throughout the dashboard. Each leaf circle's area is proportional to its absolute
            net balance; click any circle or group to zoom in, click the background or Reset zoom
            to return, or press Esc while focused in the chart. The trade view responds to the
            selected year and continent, but never to the map's Demand/Production toggle. Rows use
            the short country name; the full name and exact demand, production and balance appear
            in the shared tooltip.
          </p>
        </>
      }
      captionClass="mt-3"
      caption={
        <p class="trade-footnote mt-3.5 border-t border-dashed border-steel pt-[11px] text-[11.5px] leading-[1.6] text-graphite [&_b]:font-bold">
          {leadExp && leadImp ? (
            <>
              In <b class="text-ink">{year}</b>,{" "}
              <b class="text-blue-dark">{leadExp.short}</b> was the largest net exporter (
              {fmtSigned(leadExp.balance)} TWh) and <b class="text-amber-dark">{leadImp.short}</b>{" "}
              the largest net importer ({fmtSigned(leadImp.balance)} TWh).{" "}
            </>
          ) : leadExp ? (
            <>
              In <b class="text-ink">{year}</b>,{" "}
              <b class="text-blue-dark">{leadExp.short}</b> was the largest net exporter (
              {fmtSigned(leadExp.balance)} TWh); no country in this selection was a net importer.{" "}
            </>
          ) : leadImp ? (
            <>
              In <b class="text-ink">{year}</b>,{" "}
              <b class="text-amber-dark">{leadImp.short}</b> was the largest net importer (
              {fmtSigned(leadImp.balance)} TWh); no country in this selection was a net exporter.{" "}
            </>
          ) : (
            <>
              In <b class="text-ink">{year}</b>, no country in this selection reports a net trade
              balance above 0.05 TWh in magnitude.{" "}
            </>
          )}
          Demand differs from production only through net imports and exports — that is why the
          scatter points hug the diagonal.
        </p>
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
      sourceNote="2018–2025 window; 2025 reporting is partial (95 countries vs 194 in 2024). Balance = Ember Total generation − Ember Demand, in TWh. Net balances are derived from national demand and generation rather than bilateral trade statistics."
    >
      <div ref={frameRef} class="mx-auto min-w-0 w-full max-w-[680px]">
        {!layout ? (
          width > 0 ? (
            <p class="pt-2.5 pb-1 text-[11.5px] text-graphite">
              No net exporters or importers above 0.05 TWh in this selection.
            </p>
          ) : null
        ) : (
          <>
            <div class="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] text-graphite">
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  class="inline-flex items-center gap-1.5"
                  title="Net exporters: production exceeds demand"
                >
                  <span class="inline-block size-2 rounded-full bg-blue" aria-hidden="true" />
                  Exporters{" "}
                  <span class="hidden text-graphite sm:inline">· production &gt; demand</span>{" "}
                  <b class="font-mono font-bold text-blue-dark">
                    {fmtSigned(exportTotal)} TWh
                  </b>
                </span>
                <span
                  class="inline-flex items-center gap-1.5"
                  title="Net importers: demand exceeds production"
                >
                  <span class="inline-block size-2 rounded-full bg-amber" aria-hidden="true" />
                  Importers{" "}
                  <span class="hidden text-graphite sm:inline">· demand &gt; production</span>{" "}
                  <b class="font-mono font-bold text-amber-dark">
                    {fmtSigned(-importTotal)} TWh
                  </b>
                </span>
              </div>
              <span class="inline-flex items-center gap-2">
                <span>Click to zoom</span>
                <button
                  type="button"
                  onClick={resetZoom}
                  disabled={!zoomed}
                  class={`border px-2 py-0.5 text-[10px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                    zoomed
                      ? "border-ink bg-paper text-ink hover:bg-desk"
                      : "cursor-default border-ink/25 text-graphite/50"
                  }`}
                >
                  Reset zoom
                </button>
              </span>
            </div>

            <svg
              width={width}
              height={Math.ceil(layout.viewHeight)}
              viewBox={`0 ${layout.viewY} ${width} ${layout.viewHeight}`}
              class={`power-chart trade-packing block h-auto w-full overflow-hidden [&.has-hover_.pack-leaf:not(.is-hover)]:opacity-35 ${
                hasLeafHover ? "has-hover" : ""
              }`}
              role="group"
              aria-label={`Zoomable circle packing of the largest net electricity traders in ${scope}, ${year}`}
              onKeyDown={(event) => {
                if (event.key === "Escape" && zoomed) {
                  event.stopPropagation();
                  resetZoom();
                }
              }}
            >
              <rect
                class={`pack-bg ${zoomed ? "cursor-zoom-out" : "cursor-default"}`}
                x="0"
                y={layout.viewY}
                width={width}
                height={layout.viewHeight}
                fill="var(--color-paper)"
                onClick={resetZoom}
              />

              <g
                class="pack-zoom-layer"
                style={{
                  transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.k})`,
                  transformOrigin: "0px 0px",
                  transition,
                }}
              >
                {layout.groups.map((group) => {
                  const fill = GROUP_FILL[group.data.kind];
                  const stroke = GROUP_STROKE[group.data.kind];
                  const key = `group-${group.data.kind}`;
                  const total = group.data.kind === "surplus" ? group.value : -group.value;
                  return (
                    <g
                      key={key}
                      class="pack-group cursor-pointer outline-none focus-visible:[&_.pack-group-circle]:stroke-ink focus-visible:[&_.pack-group-circle]:[stroke-width:2.4] focus-visible:[&_.pack-group-circle]:[stroke-dasharray:none]"
                      role="button"
                      tabIndex={0}
                      aria-label={`Zoom into ${group.data.name}: ${group.data.children.length} countries, ${fmtSigned(total)} TWh`}
                      onClick={(event) => {
                        event.stopPropagation();
                        zoomTo(group, key);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          zoomTo(group, key);
                        }
                      }}
                    >
                      <circle
                        cx={group.x}
                        cy={group.y}
                        r={group.r}
                        fill={fill}
                        fill-opacity="0.15"
                        stroke={stroke}
                        stroke-opacity="0.7"
                        stroke-width="1.4"
                        stroke-dasharray="4 3"
                        class="pack-group-circle"
                      />
                    </g>
                  );
                })}

                {layout.leaves.map((node) => {
                  const row = node.data.row;
                  const active = hovered === row.iso3;
                  const fill = GROUP_FILL[node.data.kind];
                  const screenRadius = node.r * zoom.k;
                  const showName = screenRadius >= row.short.length * 2.55 + 4;
                  const showValue = screenRadius >= 17;
                  const inv = 1 / zoom.k;
                  return (
                    <g
                      key={row.iso3}
                      class={`trade-row pack-leaf cursor-pointer outline-none ${
                        active ? "is-hover" : ""
                      }`}
                      {...rowInteractionProps(row, handlersForRow)}
                      onClick={(event) => {
                        event.stopPropagation();
                        zoomTo(node, row.iso3);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          zoomTo(node, row.iso3);
                        }
                      }}
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={node.r}
                        fill={fill}
                        fill-opacity={active ? 1 : 0.9}
                        stroke={active ? "var(--color-ink)" : "var(--color-paper)"}
                        stroke-width={(active ? 2.2 : 1.3) * inv}
                        class="pack-leaf-circle"
                      />
                      <text
                        x={node.x}
                        y={node.y - (showValue ? 2 : -3) * inv}
                        text-anchor="middle"
                        class="trade-name pack-leaf-name pointer-events-none select-none"
                        fill="var(--color-ink)"
                        font-size={10.5 * inv}
                        font-weight="700"
                        opacity={showName ? 1 : 0}
                      >
                        {row.short}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + 10 * inv}
                        text-anchor="middle"
                        class="trade-val pack-leaf-val pointer-events-none select-none"
                        fill="var(--color-ink)"
                        fill-opacity="0.86"
                        font-size={9 * inv}
                        font-weight="700"
                        opacity={showValue ? 1 : 0}
                      >
                        {fmtSigned(row.balance)}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </>
        )}
      </div>
    </Chart>
  );
}
