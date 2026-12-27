import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/universities.json";
import { neutrals, regionColors, regionKey } from "./companies";
import { Toggle, useChoices } from "./Filters";
import { SimpleBars } from "./SimpleBars";
import { Key } from "./Waffle";

const { joint } = dataset;
const shortNames = {
  "Massachusetts Institute of Technology": "MIT",
  "University of California Berkeley": "UC Berkeley",
  "University of Montreal / Université de Montréal": "University of Montreal",
};
const universitiesIn = {
  us: [
    "Massachusetts Institute of Technology",
    "Stanford University",
    "University of Washington",
    "University of California Berkeley",
    "Carnegie Mellon University",
    "New York University",
    "Columbia University",
    "Harvard University",
    "Johns Hopkins University",
    "University of Illinois Urbana-Champaign",
    "University of California San Diego",
  ],
  china: [
    "Tsinghua University",
    "Peking University",
    "Chinese University of Hong Kong",
    "Nanjing University",
    "The University of Hong Kong",
    "Shanghai Jiao Tong University",
    "Fudan University",
    "Hong Kong University of Science and Technology",
    "Zhejiang University",
    "University of Science and Technology of China",
  ],
  eu: [
    "University of Cambridge",
    "Technical University of Munich",
    "University of Oxford",
    "ETH Zurich",
  ],
  canada: [
    "University of Montreal / Université de Montréal",
    "University of Waterloo",
    "McGill University",
    "University of Toronto",
  ],
  singapore: ["Nanyang Technological University"],
};
const placeOf = (name) =>
  Object.keys(universitiesIn).find((key) => universitiesIn[key].includes(name));
const places = [
  ...["china", "us", "eu"].map((id) => ({ id, ...regionKey([id])[0] })),
  // The color code of the chapter has no color for these two, so they are neutral.
  { id: "canada", label: "Canadian", color: neutrals.middle },
  { id: "singapore", label: "Singaporean", color: neutrals.light },
];
const bar = ({ name, models, rank }) => ({
  label: `${rank}. ${shortNames[name] ?? name}`,
  value: models,
  text: `${models}`,
  color: places.find(({ id }) => id === placeOf(name)).color,
});
const names = [
  "Tsinghua University",
  "Massachusetts Institute of Technology",
  "Stanford University",
  "University of Cambridge",
  "University of Oxford",
  "ETH Zurich",
  "Harvard University",
];
const simpleRows = [
  ...names.map((name) => bar(joint.ranked.find((row) => row.name === name))),
  {
    label: "All Italian universities together",
    value: joint.italianModels,
    text: `${joint.italianModels}`,
    color: regionColors.eu,
  },
];

function FullPlot() {
  const chosen = useChoices(places.map(({ id }) => id));
  const shown = joint.ranked.filter(({ name }) => chosen.has(placeOf(name)));
  return (
    <>
      <div class="flex flex-wrap gap-1.5 pb-2 text-xs">
        {places.map(({ id, label, color }) => (
          <Toggle key={id} on={chosen.has(id)} onToggle={() => chosen.toggle(id)}>
            <span class="size-2.5 rounded-[2px]" style={{ backgroundColor: color }} />
            {label}
          </Toggle>
        ))}
      </div>
      {shown.length > 0 ? (
        <SimpleBars rows={shown.map(bar)} />
      ) : (
        <p class="py-6 text-center text-sm">Add a region to see its universities.</p>
      )}
    </>
  );
}

export function UniversityPartners({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="university-partners"
      class={className}
      title="Famous universities work with companies the most"
      description={`AI models that each university made together with a company since 2020. The number before the name is its place among ${joint.universities} universities.`}
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={<Key items={regionKey(["china", "us", "eu"])} />}
      details={
        <>
          <p>
            Some universities build AI models together with a company. We count a model when both a
            university and a company signed it.
          </p>
          <p>
            The plot shows how many of these models seven famous universities have made since 2020,
            and how many all the Italian ones together. The list at the end has the first 30 of{" "}
            {joint.universities} universities.
          </p>
          <p>
            Ten universities took part in half of this work. Of the {joint.models} models,{" "}
            {joint.topTenModels} involve at least one of the first ten, and {joint.once}{" "}
            universities appear only once. The Italian one is DiffSBDD (2022), a model for designing
            medicines, with the University of Rome among eight partners.
          </p>
          <p>
            This measures one kind of tie. Donations, shared laboratories, professors with a second
            job in a company and start-ups founded by students do not show up here. OpenAI's{" "}
            <a href="https://openai.com/index/introducing-nextgenai/">NextGenAI</a> program, worth
            50 million dollars, started in 2025 with Harvard, MIT, Oxford and Caltech among its
            members, next to less famous ones such as the University of Mississippi.
          </p>
          <p>
            Epoch's list is large and does not contain every model. It may miss more of those
            published outside the United States and China. Harvard includes Harvard Medical School.
            Research institutes that are not universities, such as Mila in Montreal, are left out.
          </p>
        </>
      }
      more={{ title: "The 30 universities closest to industry", chart: <FullPlot /> }}
      source={{
        items: [{ name: "Epoch AI, all AI models", href: "https://epoch.ai/data/ai-models" }],
        terms: (
          <>
            Retrieved 23 December 2026, <CcBy />. We counted the partnerships ourselves.
          </>
        ),
      }}
      sourceNote={
        <>
          Extracted from <code>data/access</code> by <code>extractors/access.py</code>.
        </>
      }
    >
      <SimpleBars rows={simpleRows} />
    </Chart>
  );
}
