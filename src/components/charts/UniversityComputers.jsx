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
            AI models are trained on computers with many AI chips, and{" "}
            <a href="https://arxiv.org/abs/2410.23261">their price</a> is a big reason why
            universities make fewer models than before.
          </p>
          <p>
            The plot shows how many chips each computer has. Chips of different kinds are converted
            into the number of Nvidia H100 chips with the same computing power.
          </p>
          <p>
            Alps, Switzerland's national supercomputer, has less than 1% of the chips of Colossus 2.
            It has 10,752 Nvidia Grace Hopper chips, as its operator{" "}
            <a href="https://www.cscs.ch/computers/alps">CSCS</a> reports. CSCS belongs to ETH
            Zurich and serves researchers from all over Switzerland. Isambard-AI is run by the
            University of Bristol for the whole United Kingdom. Both are paid for with public money.
          </p>
          <p>
            The figure for Colossus 2 is Epoch's estimate from satellite images, permits and company
            statements. The university figures come from another Epoch list, whose newest entry is
            from July 2025, so later university computers are missing. Italian researchers can also
            ask for time on Leonardo, the supercomputer that the CINECA consortium runs in Bologna.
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
