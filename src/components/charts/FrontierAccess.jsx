import { utcDay, utcFormat } from "d3";
import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import { AbilityScore } from "./AbilityScore";
import { BestLines, bestSoFar, drawnModels, invitation, models } from "./BestLines";
import { neutrals } from "./companies";
import { CompanyFilter, Toggle, ToggleRow, useChoices, useCompanies } from "./Filters";
import { PlainTable } from "./PlainTable";

const daysPerMonth = 30.44;
// The kind of access is not a place, so its lines have neutral colors. Small
// models have the color of the large ones, with a dashed line.
const kinds = [
  { id: "public", name: "Paid", color: neutrals.strong, has: ({ paid }) => paid },
  {
    id: "smallPaid",
    name: "Small paid",
    color: neutrals.strong,
    dashed: true,
    has: ({ paid, small }) => paid && small,
  },
  { id: "open", name: "Free", color: neutrals.middle, has: ({ paid }) => !paid },
  {
    id: "laptop",
    name: "Small free",
    color: neutrals.middle,
    dashed: true,
    has: ({ paid, small }) => !paid && small,
  },
];
const [invited] = invitation;
const bestPaid = bestSoFar(models.filter(({ paid }) => paid)).at(-1);

// Who first reached each round score, and how long after paid AI.
const monthYear = utcFormat("%B %Y");
function arrival({ id, best }, score, lines) {
  const reached = (records) => records.find(({ eci }) => eci >= score);
  const model = reached(best);
  if (!model) return "Not yet";
  const paid = lines.find((line) => line.id === "public");
  const first = paid && reached(paid.best);
  const months = first && Math.round(utcDay.count(first.time, model.time) / daysPerMonth);
  let when = monthYear(model.time);
  if (id !== "public" && first) {
    if (first === model) when = "The same model";
    else if (months > 0) when = months === 1 ? "1 month later" : `${months} months later`;
  }
  return (
    <>
      <span class="block font-bold text-ink">{when}</span>
      {model.model}
    </>
  );
}

function ArrivalTable({ lines }) {
  return (
    <div class="mt-5 space-y-3">
      <h4 class="text-sm font-bold text-ink">When each kind of AI first reached a score</h4>
      <PlainTable
        label="When each kind of AI first reached a score"
        columns={[
          { label: "Score", strong: true, cell: (score) => score },
          ...lines.map((line) => ({
            label: line.name,
            cell: (score) => arrival(line, score, lines),
          })),
        ]}
        rows={[130, 140, 150, 160, 170]}
      />
    </div>
  );
}

function Plot({ detailed }) {
  const chosen = useChoices(detailed ? kinds.map(({ id }) => id) : ["public", "open"]);
  const options = useChoices(detailed ? [] : ["gaps"]);
  const companies = useCompanies(models);
  const lines = kinds
    .filter(({ id }) => chosen.has(id))
    .map((kind) => {
      const group = models.filter((model) => kind.has(model) && companies.isOn(model));
      return { ...kind, group, best: bestSoFar(group) };
    });
  const filled = lines.filter(({ best }) => best.length > 0);
  const every = options.has("every");
  const { best, others } = drawnModels(lines, every);

  return (
    <>
      <BestLines
        lines={lines}
        every={every}
        gap={options.has("gaps") ? { leader: "public", follower: "open" } : undefined}
        margin={186}
        cursor={detailed}
      />
      <CompanyFilter companies={companies} drawn={[...best, ...others]}>
        <ToggleRow title="Lines">
          {kinds.map(({ id, name, color, dashed }) => (
            <Toggle key={id} on={chosen.has(id)} onToggle={() => chosen.toggle(id)}>
              <span
                class={`w-5 border-t-2 ${dashed ? "border-dashed" : ""}`}
                style={{ borderColor: color }}
              />
              {name}
            </Toggle>
          ))}
        </ToggleRow>
        <ToggleRow title="Details">
          <Toggle on={options.has("gaps")} onToggle={() => options.toggle("gaps")}>
            Months between paid and free
          </Toggle>
          <Toggle on={every} onToggle={() => options.toggle("every")}>
            Models that were not the best
          </Toggle>
        </ToggleRow>
      </CompanyFilter>
      {detailed && filled.length > 0 && <ArrivalTable lines={filled} />}
    </>
  );
}

export function FrontierAccess({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="frontier-access"
      class={className}
      title="Free AI is months behind paid AI"
      description="Each line follows the best model so far, and steps up when a better one comes out. Each mark has the color of the company that made it. The dotted lines show how many months free AI needed to reach a score that paid AI already had."
      details={
        <>
          <AbilityScore />
          <p>
            Free means open-weight: anyone can download the model. A paid model can be used, but not
            downloaded.
          </p>
          <p>
            The plot shows the best score reached so far by paid and by free models. A line steps up
            when a better model comes out, and each mark is that model. The dotted lines measure how
            many months free AI needed to reach a score that paid AI already had. The axis starts at
            110.
          </p>
          <p>
            Free AI follows paid AI by several months. Epoch measured{" "}
            <a href="https://epoch.ai/data-insights/open-closed-eci-gap">four months</a> between
            January and May 2026, because it counts a free model as caught up when the difference is
            not statistically significant. With a strict rule like ours, it measured six.
          </p>
          <p>
            The chart at the end adds small models, with a table of when each group first reached a
            round score. We chose the small ones in two ways:
          </p>
          <ul class="list-disc space-y-1 pl-5">
            <li>
              free ones have fewer than 40 billion parameters,{" "}
              <a href="https://epoch.ai/data-insights/laptop-open-models-eci-gap">
                Epoch's cut-off
              </a>{" "}
              for a laptop
            </li>
            <li>
              companies do not publish the size of their paid models, so we picked the small ones by
              the name of the tier: Claude Sonnet and Haiku, GPT mini, nano, Terra and Luna, Gemini
              Flash, Hydrogen and Helium, Muse Ember, and the mini and fast versions of Grok. Three
              of them, Claude Sonnet 3.5, 3.7 and 4.5, were also the best Claude on sale when they
              came out
            </li>
          </ul>
          <p>
            Gemini Helium (18 December 2026) is not on the line, because it scored 167 and GPT-6.1
            Terra had already done slightly better in October.
          </p>
          <p>
            {invited.model}, which only invited organizations can use, is not on the chart. It
            scored {invited.eci.toFixed(0)}, against {bestPaid.eci.toFixed(0)} for {bestPaid.model}.
            Their 90% intervals overlap ({invited.low.toFixed(0)} to {invited.high.toFixed(0)} and{" "}
            {bestPaid.low.toFixed(0)} to {bestPaid.high.toFixed(0)}), so its lead is not certain.
            Claude Mythos has no general score from Epoch.
          </p>
          <p>
            When you remove a company, the lines are worked out again without its models, so they
            show the best of the companies that are left.
          </p>
        </>
      }
      more={{
        title: "Paid and free AI, large and small",
        description:
          "Each line follows the best model so far, and each mark has the color of the company that made it. Small paid models are the cheaper versions that companies sell next to their main ones. Small free models can run on a good laptop.",
        chart: <Plot detailed />,
      }}
      source={{
        items: [
          { name: "Epoch AI, Epoch Capabilities Index", href: "https://epoch.ai/benchmarks/eci" },
        ],
        terms: (
          <>
            Retrieved 23 December 2026, <CcBy />.
          </>
        ),
      }}
      sourceNote={
        <>
          Extracted from <code>data/access/epoch-eci-scores.csv</code> by{" "}
          <code>extractors/access.py</code>. Access categories are Epoch's "Model accessibility"
          field.
        </>
      }
    >
      <Plot />
    </Chart>
  );
}
