import { scaleUtc, utcFormat, utcMonth, utcMonths } from "d3";
import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/invitation-head-start.json";
import { formatDay, usePlotWidth } from "./access";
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
      description="Each bar goes from the day an invitation-only security AI came out to the day anyone could buy one as good, 2026. A fifth one, GPT-5.4-Cyber, had no lead."
      details={
        <>
          <p>
            Some AI models are only for customers that the company invites. The ones here are very
            good at finding security holes in software, which helps to fix them and also to attack.
          </p>
          <p>
            The plot shows for how many days each of them was better than any model on public sale.
            The count stops when a public model scores at least as high on Epoch's cyber index,
            which is built like the{" "}
            <a href="https://epoch.ai/benchmarks/eci">Epoch Capabilities Index</a>, from 35
            cybersecurity benchmarks.
          </p>
          <p>
            The longest lead was{" "}
            {Math.max(...dataset.rows.map(({ headStartDays }) => headStartDays))} days, and
            GPT-5.4-Cyber had none. No open-weight model had matched any of the Mythos models or
            GPT-5.5-Cyber by 8 October 2026, when the data stops. One had matched GPT-5.4-Cyber:
            Kimi K3, on 16 July. Mythos 5.2 (9 November) came out too late to be included.
          </p>
          <p>
            The scores are uncertain: the 90% intervals of an invitation-only model and of the
            public model that matched it overlap in every row. Public models also refuse or redirect
            some security work that approved customers can do, which a benchmark does not measure.
          </p>
          <table class="w-full text-left">
            <thead>
              <tr class="border-b border-ink/25">
                <th class="py-1 pr-3">Invitation-only model</th>
                <th class="py-1 pr-3">Score (90% interval)</th>
                <th class="py-1">Matched on public sale by</th>
              </tr>
            </thead>
            <tbody>
              {dataset.rows.map((row) => (
                <tr key={row.model} class="border-b border-ink/10">
                  <td class="py-1 pr-3">
                    {row.model}, {formatDay(row.date)}
                  </td>
                  <td class="py-1 pr-3">
                    {row.score.toFixed(1)} ({row.low.toFixed(0)} to {row.high.toFixed(0)})
                  </td>
                  <td class="py-1">
                    {row.public.model} ({row.public.score.toFixed(1)}), {formatDay(row.public.date)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
