import { scaleUtc, utcFormat, utcMonth, utcMonths } from "d3";
import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/invitation-head-start.json";
import { usePlotWidth } from "./access";
import { companyOf } from "./companies";

const rows = dataset.rows
  .filter(({ headStartDays }) => headStartDays > 0)
  .map((row) => ({
    ...row,
    from: new Date(row.date),
    to: new Date(row.public.date),
    color: companyOf(row.organization).color,
  }));
const start = utcMonth.floor(rows[0].from);
const end = new Date(dataset.cutoff);
const monthName = utcFormat("%b");

const rowHeight = 52;
const barHeight = 18;
const fontSize = 12;
const labelGap = 7;

function Calendar() {
  const [plot, width] = usePlotWidth();
  const x = scaleUtc([start, end], [0, width]);
  const bottom = rows.length * rowHeight;

  return (
    <svg
      ref={plot}
      class="block w-full"
      height={bottom + 24}
      role="img"
      aria-label={rows
        .map(({ model, headStartDays }) => `${model}: ${headStartDays} days ahead`)
        .join(", ")}
      font-size={fontSize}
      fill="currentColor"
    >
      {width > 80 &&
        utcMonths(start, end).map((month) => (
          <g key={month} transform={`translate(${x(month)},0)`}>
            <line y2={bottom + 6} stroke="currentColor" stroke-opacity="0.15" />
            {x(month) + 24 < width && (
              <text x="3" y={bottom + 18}>
                {monthName(month)}
              </text>
            )}
          </g>
        ))}
      {width > 80 &&
        rows.map(({ model, from, to, color, headStartDays, public: match }, index) => {
          const left = x(from);
          const right = Math.max(left + 2, x(to));
          const onLeft = left > width * 0.6;
          const text = `${headStartDays} days${width < 560 ? "" : `, then ${match.model}`}`;
          // An Iosevka letter is half as wide as the font size. Without room after the
          // bar, the text goes inside it.
          const inside = !onLeft && right + labelGap + text.length * fontSize * 0.52 > width;

          return (
            <g key={model} transform={`translate(0,${index * rowHeight})`}>
              <text
                x={onLeft ? right : left}
                y="14"
                font-size="13"
                font-weight="700"
                text-anchor={onLeft ? "end" : "start"}
              >
                {model}
              </text>
              <rect x={left} y="20" width={right - left} height={barHeight} fill={color} />
              <text
                x={onLeft ? left - labelGap : inside ? right - labelGap : right + labelGap}
                y="33"
                text-anchor={onLeft || inside ? "end" : "start"}
                fill={inside ? "var(--color-paper)" : "currentColor"}
              >
                {text}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

export function InvitationHeadStart({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="invitation-head-start"
      class={className}
      title="For five months, the best security AI was by invitation only"
      description="From the release of each invite-only security AI to the first one on sale that was as good, 2026."
      details={
        <>
          <p>
            A bar ends when a publicly available model scores at least as high on Epoch AI's{" "}
            <a href="https://epoch.ai/data-insights/open-closed-cyber-eci-gap">cyber index</a>,
            which combines 35 security tests.
          </p>
        </>
      }
      source={{
        items: [
          {
            name: "Epoch AI, Cyber ECI",
            href: "https://epoch.ai/data-insights/open-closed-cyber-eci-gap",
          },
        ],
        terms: (
          <>
            Data to 8 October 2026, <CcBy />.
          </>
        ),
      }}
      sourceNote={
        <>
          Extracted from <code>data/access/epoch-cyber-eci.csv</code> by{" "}
          <code>extractors/access.py</code>. Invitation-only is Epoch's "Limited access".
        </>
      }
    >
      <Calendar />
    </Chart>
  );
}
