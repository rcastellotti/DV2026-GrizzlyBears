import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/weights-vs-hardware.json";
import { CompanyMark, companyOf } from "./companies";
import { Waffle } from "./Waffle";

const { models, steam } = dataset;

const modelNamed = (name) => models.find(({ model }) => model === name);
const pcsWith = (gb) =>
  Math.round(steam.bins.filter((bin) => bin.gb >= gb).reduce((sum, bin) => sum + bin.share, 0));
const examples = [
  { ...modelNamed("Muse Glimmer 1.5"), kind: "Best small free model" },
  { ...modelNamed("Kimi K3.1 Pro"), kind: "Best free model" },
].map((model) => ({ ...model, pcs: pcsWith(model.memoryGb) }));

function SimplePlot() {
  return (
    <div class="grid grid-cols-2 gap-x-5 py-2 sm:gap-x-10">
      {examples.map(({ model, organization, kind, memoryGb, pcs }) => (
        <div key={model} class="flex flex-col gap-2">
          <p class="flex-1 text-sm">
            <span class="block">{kind}</span>
            <span class="block font-bold text-ink">
              <CompanyMark organization={organization} /> {model}
            </span>
            Needs {memoryGb.toLocaleString("en-US")} GB of graphics memory
          </p>
          <Waffle
            label={`${pcs} of 100 gaming PCs have enough memory`}
            parts={[{ count: pcs, color: companyOf(organization).color }]}
          />
          <p class="text-lg font-bold text-ink">{pcs} in 100 gaming PCs</p>
        </div>
      ))}
    </div>
  );
}

export function WeightsVsHardware({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="weights-vs-hardware"
      class={className}
      title="Few gaming PCs can run the best free AI"
      description="Each square is one gaming PC out of 100. Colored squares have enough graphics memory for the model. November 2026."
      details={
        <>
          <p>
            To run a model at home, it has to fit in the memory of the graphics card. We count half
            a byte per parameter, a common{" "}
            <a href="https://huggingface.co/docs/optimum/concept_guides/quantization">
              compression
            </a>{" "}
            for home use.
          </p>
          <p>
            The cheapest cards with 16 GB, enough for the small model, cost{" "}
            <a href="https://www.pcparts-finder.it/prezzi/amd-radeon-rx-9060-xt-16gb/">
              about €800
            </a>{" "}
            in Italy in December 2026. The best model needs 1,400 GB: that is 44 RTX 5090 cards,{" "}
            <a href="https://techgames.it/prezzi-schede-video/">about €300k</a>.
          </p>
          <p>The PCs are those in Valve's survey of Steam users.</p>
        </>
      }
      source={{
        items: [
          {
            name: "Epoch AI, AI models",
            href: "https://epoch.ai/data/ai-models",
            use: "scores and parameters",
          },
          {
            name: "Valve, Steam Hardware Survey",
            href: "https://store.steampowered.com/hwsurvey/",
            use: "November 2026",
          },
          {
            name: "NVIDIA, DGX H100 server",
            href: "https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html",
            use: "memory of an AI server",
          },
        ],
        terms: (
          <>
            Epoch AI data: <CcBy />.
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
