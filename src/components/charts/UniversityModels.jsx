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

export function UniversityModels({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="university-models"
      class={className}
      title="Universities make a smaller share of AI models, important or small"
      description="Each square is 1 out of every 100 AI models of that year, as listed by Epoch AI. Small ones can run on a good laptop."
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={<Key items={kinds} />}
      details={
        <>
          <p>
            "Important" models set a record, were widely cited or used, or cost a lot to train,
            according to Epoch AI. "Small" ones can run on a good laptop.
          </p>
          <p>"With others" means together with a company, a public body or another organization.</p>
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
      <SimplePlot />
    </Chart>
  );
}
