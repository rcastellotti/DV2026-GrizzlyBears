import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import { AbilityScore } from "./AbilityScore";
import { BestLines, bestSoFar, drawnModels, gapsBetween, models } from "./BestLines";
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
const [america, europe, china] = linesOf(models);
const gaps = gapsBetween(america.best, europe.best);
const chinaGaps = gapsBetween(america.best, china.best);

function Plot({ detailed }) {
  const options = useChoices(detailed ? [] : ["gaps"]);
  const companies = useCompanies(models);
  const lines = linesOf(models.filter(companies.isOn));
  const every = options.has("every");
  const { best, others } = drawnModels(lines, every);
  const [leader, ...followers] = lines;
  // One panel per follower, on the same axes. A region without companies has no panel.
  const panels = followers.filter((follower) => follower.best.length > 0);

  return (
    <>
      {detailed ? (
        <BestLines lines={lines} every={every} margin={186} cursor />
      ) : (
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
      )}
      <CompanyFilter companies={companies} drawn={[...best, ...others]}>
        <ToggleRow title="Details">
          {!detailed && (
            <Toggle on={options.has("gaps")} onToggle={() => options.toggle("gaps")}>
              Months behind America
            </Toggle>
          )}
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
          <p>
            The plot compares Europe and China with America. Each line is the best score reached so
            far by the companies of that region, among the models that anyone can buy or download. A
            line steps up when a better model comes out, and each mark is that model. The chart at
            the end puts the three regions together.
          </p>
          <p>
            Europe and China follow America. The dotted lines measure how far behind they are at
            four round scores:
          </p>
          <ul class="list-disc space-y-1 pl-5">
            <li>
              Europe:{" "}
              {gaps
                .map(
                  ({ score, first, second, months }) =>
                    `${score} (${first.model}, then ${second.model} ${months} months later)`,
                )
                .join(", ")}
            </li>
            <li>
              China:{" "}
              {chinaGaps.map(({ score, months }) => `${months} months for ${score}`).join(", ")}
            </li>
          </ul>
          <p>
            Scores have a margin of error of about 2 to 3 points, so the difference between the best
            models of Europe and China is too small to be sure of. The gap at 140 is the most
            sensitive one: Mistral Medium 3.5 stopped at 139.6 in April 2026, and with a slightly
            higher score that gap would be 16 months.
          </p>
          <p>
            Mistral is the only EU company with models on the index. We count Mistral 5 as European,
            and Epoch lists it as joint work by Mistral AI and Nvidia, an American company.
          </p>
          <p>
            When you remove a company, the lines are worked out again without its models, so they
            show the best of the companies that are left.
          </p>
        </>
      }
      more={{
        title: "The best model of each region",
        description:
          "Each step is a new best model from that region, among those anyone can buy or download. Each mark has the color of the company that made it.",
        chart: <Plot detailed />,
      }}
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
