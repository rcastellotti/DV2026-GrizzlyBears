import { Chart } from "@/components/Chart";
import dataset from "@/data/ai-use-italy.json";
import { regionColors } from "./companies";
import { Key } from "./Waffle";

const education = [
  ["Y25_64HI", "University degree"],
  ["Y25_64ME", "High school"],
  ["Y25_64LO", "Middle school or less"],
];
const age = [
  ["Y16_24", "Aged 16 to 24"],
  ["Y65_74", "Aged 65 to 74"],
];
const places = [
  { key: "italy", label: "Italy", color: regionColors.eu },
  { key: "eu", label: "EU average", color: "#b5d9bf" },
];

function Rows({ rows }) {
  return (
    <ul class="space-y-4 py-2">
      {rows.map(([group, label]) => (
        <li key={group}>
          <p class="text-sm font-bold text-ink">{label}</p>
          {places.map(({ key, color }) => {
            const value = Math.round(dataset.groups[group][key]);
            return (
              <div key={key} class="mt-1 flex items-center gap-2 text-sm text-ink">
                <span
                  class="block h-4"
                  style={{ width: `${value * 0.9}%`, backgroundColor: color }}
                />
                <span class={key === "italy" ? "font-bold" : ""}>{value}</span>
              </div>
            );
          })}
        </li>
      ))}
    </ul>
  );
}

export function AiUseItaly({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="ai-use-italy"
      class={className}
      title="In Italy, more educated people tend to use LLMs more, but still below the EU average"
      description={`People who used LLMs, the kind of AI behind ChatGPT, in the last three months, out of every 100 adults aged 25 to 64 with the same education. ${dataset.year}.`}
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={<Key items={places} />}
      details={
        <p>
          Eurostat's yearly survey asks a sample of people in each country whether they used
          generative AI. People with a degree also differ in age, job and income, so school alone
          may not cause the gap.
        </p>
      }
      source={{
        items: [
          {
            name: "Eurostat, dataset isoc_ai_iaiu",
            href: "https://ec.europa.eu/eurostat/databrowser/view/isoc_ai_iaiu/default/table",
            use: "updated 17 December 2026",
          },
        ],
      }}
      sourceNote={
        <>
          Extracted from <code>data/access</code> by <code>extractors/access.py</code>.
        </>
      }
    >
      <Rows rows={education} />
      {detailed && (
        <div class="border-t border-ink/25 pt-4">
          <h4 class="text-sm font-bold">By age, with any education</h4>
          <Rows rows={age} />
        </div>
      )}
    </Chart>
  );
}
