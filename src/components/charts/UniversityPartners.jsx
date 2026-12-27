import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/universities.json";
import { neutrals, regionColors, regionKey } from "./companies";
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
          <p>We count a model when both a university and a company signed it, since 2020.</p>
          <p>
            The Italian one is <a href="https://arxiv.org/abs/2210.13695">DiffSBDD</a>, a model for
            designing medicines, made with La Sapienza in Rome.
          </p>
          <p>
            Donations, shared laboratories and professors who also work for a company are not
            counted.
          </p>
        </>
      }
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
