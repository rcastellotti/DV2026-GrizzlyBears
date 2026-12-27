import { utcFormat, utcParse } from "d3";
import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/invitation-head-start.json";
import { formatDay } from "./access";
import { companyOf } from "./companies";
import { SimpleBars } from "./SimpleBars";

const parseDate = utcParse("%Y-%m-%d");
const dayMonth = utcFormat("%-d %B");

const simpleRows = dataset.rows
  .filter(({ headStartDays }) => headStartDays > 0)
  .map(({ model, organization, date, headStartDays }) => ({
    label: model,
    organization,
    color: companyOf(organization).color,
    note: `(${organization}, ${utcFormat("%B")(parseDate(date))})`,
    value: headStartDays,
    text: `${headStartDays} days ahead`,
  }));

const detailedRows = dataset.rows.map(
  ({ model, organization, date, headStartDays, public: match }) => ({
    label: model,
    organization,
    color: companyOf(organization).color,
    note:
      headStartDays > 0
        ? `came out on ${dayMonth(parseDate(date))}, matched by ${match.model} on ${dayMonth(parseDate(match.date))}`
        : `came out on ${dayMonth(parseDate(date))}, but ${match.model} was already as good and on sale since ${dayMonth(parseDate(match.date))}`,
    value: headStartDays,
    text: headStartDays > 0 ? `${headStartDays} days ahead` : "no lead",
  }),
);

export function InvitationHeadStart({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="invitation-head-start"
      class={className}
      title={
        detailed
          ? "How long invitation-only models stayed ahead"
          : "Invited customers were up to three months ahead"
      }
      description={
        detailed
          ? "Days from the release of each invitation-only security AI to the first model on public sale that scored at least as high on Epoch's cyber index, 2026."
          : "How long each invitation-only security AI stayed better than anything the public could buy, 2026. A fifth one, GPT-5.4-Cyber, had no lead."
      }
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
      <SimpleBars rows={detailed ? detailedRows : simpleRows} />
    </Chart>
  );
}
