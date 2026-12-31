import { DatacenterDevelopment } from "@/components/charts/DatacenterDevelopment";
import { ElectricityGenerationTotals } from "@/components/charts/ElectricityGenerationTotals";
import { ElectricityGenerationMix } from "@/components/charts/ElectricityGenerationMix";
import { CarbonIntensityMap } from "@/components/charts/CarbonIntensityMap";
import { CarbonIntensityDistribution } from "@/components/charts/CarbonIntensityDistribution";
import { DataCentreScale } from "@/components/charts/DataCentreScale";
import { DataCentreElectricity } from "@/components/charts/DataCentreElectricity";
import { PowerControls } from "@/components/PowerControls";
import { WhereElectricityIsProduced } from "@/components/charts/WhereElectricityIsProduced";
import { ProductionDemandScatter } from "@/components/charts/ProductionDemandScatter";
import { LargestNetTraders } from "@/components/charts/LargestNetTraders";
import { AiEraDemandJump } from "@/components/charts/AiEraDemandJump";
import { HyperscalerAirPollution } from "@/components/charts/HyperscalerAirPollution";
import { Chapter, Topic } from "@/components/Chapter";

const basePath = import.meta.env.BASE_URL;

export function RealWorld() {
  return (
    <Chapter
      number={3}
      title="The real world: data centers, power and pollution"
      current="real-world/"
      lede="Once hyperscalers secure chips, those chips need electricity, a lot of electricity."
    >    

      <Topic title="Data center energy demand">
        <p class="text-sm leading-relaxed text-ink-soft">
          Data centers are large, steady electricity consumers, but exaclty how much?
        </p>
        {/* <DatacenterDevelopment class="w-full" /> */}
        <DataCentreScale />
        <DataCentreElectricity />
      </Topic>


      <Topic title="Energy production">
        <p class="text-sm leading-relaxed text-ink-soft">
          Countries hosting the biggest build-out need enough generation capacity to keep up.
          {/* , and the mix of sources determines much of the environmental cost. */}
        </p>
        <div class="flex flex-col gap-5">
          <div class="flex flex-col gap-5">
            <PowerControls />
            <WhereElectricityIsProduced />
            <ProductionDemandScatter />
            <LargestNetTraders />
            <AiEraDemandJump />
          </div>
        </div>
      </Topic>

      <Topic title="Pollution and carbon intensity">
        <p class="text-sm leading-relaxed text-ink-soft">
          The climate impact of a data center depends not only on how much electricity it uses, but
          on how carbon-intensive the local grid is. Carbon intensity varies dramatically across
          countries and continents.
        </p>
        <CarbonIntensityMap class="w-full" />
        <HyperscalerAirPollution />
        {/* <CarbonIntensityDistribution class="w-full" /> */}
      </Topic>
    </Chapter>
  );
}
