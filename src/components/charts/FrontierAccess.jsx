import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import { AbilityScore } from "./AbilityScore";
import { BestLines, bestSoFar, drawnModels, models } from "./BestLines";
import { neutrals } from "./companies";
import { CompanyFilter, Toggle, ToggleRow, useChoices, useCompanies } from "./Filters";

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
function Plot() {
  const chosen = useChoices(["public", "open"]);
  const options = useChoices(["gaps"]);
  const companies = useCompanies(models);
  const lines = kinds
    .filter(({ id }) => chosen.has(id))
    .map((kind) => {
      const group = models.filter((model) => kind.has(model) && companies.isOn(model));
      return { ...kind, group, best: bestSoFar(group) };
    });
  const every = options.has("every");
  const { best, others } = drawnModels(lines, every);

  return (
    <>
      <BestLines
        lines={lines}
        every={every}
        gap={options.has("gaps") ? { leader: "public", follower: "open" } : undefined}
        margin={186}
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
          <p>"Free" here means open-weight: anyone can download the model.</p>
        </>
      }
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
