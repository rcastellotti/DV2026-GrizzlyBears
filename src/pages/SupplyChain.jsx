import { CriticalMineralsHeatmap } from "@/components/charts/CriticalMineralsHeatmap";
import { MineralPrices } from "@/components/charts/MineralPrices";
import { WaffleLitography } from "@/components/charts/WaffleLitography";
import { MiningRefining } from "@/components/charts/MiningRefining";
import { EquipmentDesign } from "@/components/charts/EquipmentDesign";
import { ChipManufacturing } from "@/components/charts/ChipManufacturing";
import { ChipDeployment } from "@/components/charts/ChipDeployment";
import { Chapter, Topic } from "@/components/Chapter";

export function SupplyChain() {
  return (
    <Chapter
      number={2}
      title="Supply chain: from mines to datacenters"
      current="supply-chain/"
      lede="Every AI datacenter depends on a long and highly concentrated supply chain. 
      This chapter follows each of its stages, from the raw materials to the datacenters, with a focus on minerals and lithography."
    >
      <Topic title="Stages of the supply chain">
        <p class="text-sm leading-relaxed text-ink-soft">
          The AI chip supply chain can be divided into four stages: the extraction and refining of materials, the preparation of
          equipment and chip design,  the production and testing of chips, and finally the deployment of chips in datacenters.         
        </p>
        <p class="text-sm leading-relaxed text-ink-soft">
          Each stage also relies heavily on energy generation and transmission, which are discussed in more detail in other chapters.
        </p>
        <p class="text-sm leading-relaxed text-ink-soft">
          Companies tend to specialise in specific stages of the supply chain due to the technological complexity, specialised knowledge 
          and high investment costs required in each field. This allows them to develop advanced expertise and achieve significant 
          growth within their respective areas. However, this specialisation also creates strong interdependencies across the supply 
          chain, making it vulnerable to potential bottlenecks and disruptions. Furthermore, companies are often located in different 
          countries and geographical regions, exposing the supply chain to additional risks arising from geopolitical tensions and 
          international conflicts.
        </p>
      </Topic>

      <Topic title="Stage 1: Extraction and refining of materials">
        <p class="text-sm leading-relaxed text-ink-soft">
          The first stage begins with the extraction and refining of two groups of materials: minerals and metals, and gases,
          chemicals and polymers. Some of the processed materials are used directly in later stages, while others are used
          to make silicon wafers, the base on which most chips are built.
        </p>
        <MiningRefining class="w-full mt-6" />
      </Topic>

      <Topic title="Mineral extraction and refining">
        <p class="text-sm leading-relaxed text-ink-soft">
          Batteries, power equipment and chip manufacturing all rely on critical minerals whose
          production is often dominated by a single country or region. Refining is even more
          concentrated than mining.
        </p>
        <CriticalMineralsHeatmap class="w-full" />
      </Topic>

      <Topic title="Metal prices">
        <p class="text-sm leading-relaxed text-ink-soft">
          Data centers and electricity generation are among the many sectors that rely on these metals.
          Changes in their metal prices may influence the growth of AI.
        </p>
        <MineralPrices class="w-full" />
      </Topic>

      <Topic title="Stage 2: Equipment and chip design">
        <p class="text-sm leading-relaxed text-ink-soft">
          The second stage prepares production through three parallel activities: equipment makers build the 
          specialised machines used in chip factories, chip designers define and verify the circuits, and 
          suppliers manufacture the photomask blanks that are later patterned to create the masks used in chip fabrication.
        </p>
        <EquipmentDesign class="w-full mt-6" />
      </Topic>

      <Topic title="Lithography Machine Industry">
        <p class="text-sm leading-relaxed text-ink-soft">
          Lithography, the stage that prints circuit patterns onto silicon wafers, relies heavily on ASML,
          the only maker of EUV machines, which are needed to produce the most advanced chips.
        </p>
        <WaffleLitography class="w-full" />
      </Topic>

      <Topic title="Stage 3: Production and testing">
        <p class="text-sm leading-relaxed text-ink-soft">
          The third stage turns designs into finished chips. Fabs build the circuits on silicon
          wafers, which are then tested and cut into individual dies. These are packaged, often
          together with high-bandwidth memory on a substrate, and tested again.
        </p>
        <ChipManufacturing class="w-full mt-6" />
      </Topic>

      <Topic title="Stage 4: Deployment in datacenters">
        <p class="text-sm leading-relaxed text-ink-soft">
          The final stage integrates chips into servers and networking equipment, 
          which are installed in datacenters. These facilities provide the computing 
          capacity used to train and run AI models and other applications.
        </p>
        <ChipDeployment class="w-full mt-6" />
      </Topic>
    </Chapter>
  );
}
