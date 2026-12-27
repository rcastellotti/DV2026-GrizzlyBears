import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/universities.json";
import { neutrals } from "./companies";
import { Key, Waffle } from "./Waffle";

const kinds = [
  { key: "alone", label: "Universities alone", color: neutrals.strong },
  { key: "together", label: "Universities with others", color: neutrals.middle },
  { key: "without", label: "No university", color: "var(--color-silver)" },
];
const total = (row) => kinds.reduce((sum, { key }) => sum + row[key], 0);

function percentages(row) {
  const alone = Math.round((row.alone / total(row)) * 100);
  const together = Math.round((row.together / total(row)) * 100);
  return { alone, together, without: 100 - alone - together };
}

const groups = [
  { title: "Important models", years: dataset.years },
  { title: "Small models", years: dataset.smallYears },
];
const shareIn = (years, year) => percentages(years.find((row) => row.year === year));

function Pair({ title, years }) {
  return (
    <div class="grid grid-cols-2 gap-x-5 gap-y-2 sm:gap-x-10">
      <h4 class="col-span-2 text-lg font-bold">{title}</h4>
      {[2016, 2025].map((year) => {
        const share = shareIn(years, year);
        return (
          <div key={year} class="space-y-2">
            <p class="text-sm font-bold text-ink">{year}</p>
            <Waffle
              label={kinds.map(({ key, label }) => `${label}: ${share[key]}`).join(", ")}
              parts={kinds.map(({ key, color }) => ({ count: share[key], color }))}
            />
            <p class="text-sm">
              <span class="font-bold text-ink">{share.alone} in 100</span> by universities alone,{" "}
              <span class="font-bold text-ink">{share.together} in 100</span> with others
            </p>
          </div>
        );
      })}
    </div>
  );
}

function SimplePlot() {
  return (
    <div class="space-y-6 py-2">
      {groups.map((group) => (
        <Pair key={group.title} {...group} />
      ))}
    </div>
  );
}

function YearTable({ title, years }) {
  const largest = Math.max(...years.flatMap((row) => kinds.map(({ key }) => row[key])));
  return (
    <table class="w-full table-fixed text-left text-xs">
      <caption class="pb-2 text-left text-base font-bold text-ink">{title}</caption>
      <thead>
        <tr class="align-bottom text-ink">
          <th scope="col" class="w-10 pb-2">
            Year
          </th>
          {kinds.map(({ key, label }) => (
            <th key={key} scope="col" class="pb-2 pl-2">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {years.map((row) => (
          <tr key={row.year}>
            <th scope="row" class="py-1 font-normal text-ink">
              {row.year}
            </th>
            {kinds.map(({ key, color }) => (
              <td key={key} class="py-1 pl-2">
                <span class="flex items-center gap-1.5">
                  <span
                    class="block h-4"
                    style={{ width: `${(row[key] / largest) * 72}%`, backgroundColor: color }}
                  />
                  <span class="font-bold text-ink tabular-nums">{row[key]}</span>
                </span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function FullPlot() {
  return (
    <div class="space-y-8">
      {groups.map((group) => (
        <YearTable key={group.title} {...group} />
      ))}
    </div>
  );
}

export function UniversityModels({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="university-models"
      class={className}
      title={
        detailed
          ? "AI models by who made them"
          : "Universities make a smaller share of AI models, important or small"
      }
      description={
        detailed
          ? "Number of AI models made each year, as listed by Epoch AI. The bars have the same scale within each table."
          : "Each square is 1 out of every 100 AI models of that year, as listed by Epoch AI. Small ones can run on a good laptop."
      }
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={!detailed && <Key items={kinds} />}
      details={
        <>
          <p>
            Epoch AI keeps a list of AI models and calls some of them notable, because they set a
            record, were widely cited or used, or cost a lot to train. Here they are the important
            models. A small model has fewer than 40 billion parameters, the size that Epoch uses for
            models that run on a laptop.
          </p>
          <p>
            The plot shows how many models of each kind came out every year, by who made them. "With
            others" means that a university worked with a company, a public body or another kind of
            organization.
          </p>
          <p>
            Universities still do research on AI, but they no longer make the large models. They
            made 18 important ones on their own in 2023 and 3 in 2024. In 2024, a group of American
            researchers{" "}
            <a href="https://arxiv.org/abs/2410.23261">asked academics what computers they had</a>{" "}
            and measured how long they would need to train a model with them.
          </p>
          <p>To read the numbers:</p>
          <ul class="list-disc space-y-1 pl-5">
            <li>
              there were 49 important models in 2016, 110 in 2025 and 119 in 2026. Three with no
              information about their makers are left out
            </li>
            <li>
              research papers need time to collect citations, so some university models of 2025 and
              2026 may still be added
            </li>
            <li>
              only models with a published size can be counted as small: 47 in 2016 and 263 in 2025.
              In 2016 every model with a published size was small, and 30 of the 47 are important
              models as well, so the two groups of that year are mostly the same
            </li>
            <li>
              Epoch adds less known models months later. It has listed only 35 small ones for 2026
              so far, so the squares in the chapter stop at 2025. Some of 2025 may be missing too.
              The fall started earlier: universities took part in 53 in 100 small models of 2022 and
              42 of 2023
            </li>
            <li>
              Epoch picks the models it lists, so these are not all the small models in the world
            </li>
          </ul>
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
      {detailed ? <FullPlot /> : <SimplePlot />}
    </Chart>
  );
}
