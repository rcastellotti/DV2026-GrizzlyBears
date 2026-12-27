import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/universities.json";
import { regionColors, regionKey } from "./companies";
import { SimpleBars } from "./SimpleBars";
import { Key } from "./Waffle";

const { computers } = dataset;
const chips = (value) => `${value.toLocaleString("en-US")} chips`;
const rows = [
  { label: "Colossus 2,", note: "Elon Musk's SpaceXAI", value: computers.colossus, region: "us" },
  {
    label: "Alps,",
    note: "ETH Zurich and other Swiss universities",
    value: computers.alps,
    region: "eu",
  },
  { label: "Isambard-AI,", note: "University of Bristol", value: computers.isambard, region: "eu" },
  { label: "Della,", note: "Princeton University", value: computers.princeton, region: "us" },
].map((row) => ({ ...row, text: chips(row.value), color: regionColors[row.region] }));

export function UniversityComputers({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="university-computers"
      class={className}
      title="One company has far more chips than whole universities"
      description="AI chips in one company's data center and in three computers used by universities, counted as if they were all the same chip (Nvidia H100)."
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={<Key items={regionKey(["us", "eu"])} />}
      details={
        <>
          <p>
            Different chips are converted into the number of Nvidia H100 chips with the same
            computing power.
          </p>
          <p>
            The figure for Colossus 2 is Epoch AI's estimate, from satellite images and permits.
          </p>
        </>
      }
      source={{
        items: [
          { name: "Epoch AI, Frontier Data Centers", href: "https://epoch.ai/data/data-centers" },
          { name: "Epoch AI, GPU Clusters", href: "https://epoch.ai/data/gpu-clusters" },
        ],
        terms: <CcBy />,
      }}
      sourceNote={
        <>
          Extracted from <code>data/access</code> by <code>extractors/access.py</code>.
        </>
      }
    >
      <SimpleBars rows={rows} />
    </Chart>
  );
}
