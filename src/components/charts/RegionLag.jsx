import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import { AbilityScore } from "./AbilityScore";
import { BestLines, bestSoFar, drawnModels, models } from "./BestLines";
import { companyOf, regionColors } from "./companies";
import { CompanyFilter, Toggle, ToggleRow, useChoices, useCompanies } from "./Filters";

const places = [
  { id: "us", name: "America", color: regionColors.us },
  { id: "eu", name: "Europe", color: regionColors.eu },
  { id: "china", name: "China", color: regionColors.china },
];
const linesOf = (group) =>
  places.map((place) => {
    const own = group.filter(({ organization }) => companyOf(organization).region === place.id);
    return { ...place, group: own, best: bestSoFar(own) };
  });
function Plot() {
  const options = useChoices(["gaps"]);
  const companies = useCompanies(models);
  const lines = linesOf(models.filter(companies.isOn));
  const every = options.has("every");
  const { best, others } = drawnModels(lines, every);
  const [leader, ...followers] = lines;
  // One panel per follower, on the same axes. A region without companies has no panel.
  const panels = followers.filter((follower) => follower.best.length > 0);

  return (
    <>
      <div class="grid gap-x-6 gap-y-8 py-2 md:grid-cols-2">
        {(panels.length ? panels : [leader]).map((follower) => (
          <div
            key={follower.id}
            class={`min-w-0 space-y-3 ${panels.length < 2 ? "md:col-span-2" : ""}`}
          >
            <h4 class="text-sm font-bold text-ink">
              {follower === leader || !leader.best.length
                ? follower.name
                : `${follower.name} and America`}
            </h4>
            <BestLines
              lines={follower === leader ? [leader] : [leader, follower]}
              every={every}
              gap={options.has("gaps") ? { leader: "us", follower: follower.id } : undefined}
              margin={178}
            />
          </div>
        ))}
      </div>
      <CompanyFilter companies={companies} drawn={[...best, ...others]}>
        <ToggleRow title="Details">
          <Toggle on={options.has("gaps")} onToggle={() => options.toggle("gaps")}>
            Months behind America
          </Toggle>
          <Toggle on={every} onToggle={() => options.toggle("every")}>
            Models that were not the best
          </Toggle>
        </ToggleRow>
      </CompanyFilter>
    </>
  );
}

export function RegionLag({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="region-lag"
      class={className}
      title="Europe is catching up, but still months behind"
      description="Each line follows the best model so far from that place, among those anyone can buy or download. Each mark has the color of the company that made it. The dotted lines show how many months Europe and China needed to reach a score that America already had."
      details={
        <>
          <AbilityScore />
          <p>Only models that anyone can buy or download are counted.</p>
          <p>
            Europe and China are too close to say who is ahead: the scores have a margin of error of
            2 to 3 points.
          </p>
        </>
      }
      source={{
        items: [{ name: "Epoch AI, AI models", href: "https://epoch.ai/data/ai-models" }],
        terms: (
          <>
            Retrieved 23 December 2026, <CcBy />.
          </>
        ),
      }}
      sourceNote={
        <>
          Extracted from <code>data/access</code> by <code>extractors/access.py</code>.
        </>
      }
    >
      <Plot />
    </Chart>
  );
}
