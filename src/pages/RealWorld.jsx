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
      lede="Once hyperscalers secure chips, those chips need land, buildings, electricity and cooling. This chapter follows the build-out into the physical world."
    >
      <Topic title="Data center development">
        {/* <p class="text-sm leading-relaxed text-ink-soft">
          Hyperscalers have moved from leasing capacity to shaping entire data center campuses.
          Construction spending has risen steeply as AI workloads demand denser facilities.
        </p>
        <DatacenterDevelopment class="w-full" /> */}
      </Topic>

      <Topic title="Energy production">
        <p class="text-sm leading-relaxed text-ink-soft">
          Data centers are large, steady electricity consumers. The countries hosting the biggest
          build-out need enough generation capacity to keep up, and the mix of sources determines
          much of the environmental cost.
        </p>
        <ElectricityGenerationTotals class="w-full" />
        <ElectricityGenerationMix class="w-full" />
      </Topic>

      <Topic title="Global electricity production &amp; demand">
        <p class="text-sm leading-relaxed text-ink-soft">
          Once hyperscalers secure chips, those chips need electricity, a lot of electricity.
        </p>
        <div class="flex flex-col gap-5">
          <div class="flex flex-col gap-5">
            <DataCentreScale />
            <DataCentreElectricity />
            <PowerControls />
            <WhereElectricityIsProduced />
            <ProductionDemandScatter />
            <LargestNetTraders />
            <AiEraDemandJump />
          </div>
          <HyperscalerAirPollution />

          <p class="text-xs leading-relaxed text-graphite">
            Sources: Ember, <i>Yearly Electricity Data</i> (2018–2025; 2025 reporting is partial,
            covering 95 countries versus 194 in 2024) for the linked views and the 2025 world total;
            IEA (2025),{" "}
            <a
              class="text-ink-soft"
              href="https://www.iea.org/reports/energy-and-ai"
              target="_blank"
              rel="noreferrer"
            >
              <i>Energy and AI</i>
            </a>
            , and IEA (2026),{" "}
            <a
              class="text-ink-soft"
              href="https://www.iea.org/reports/key-questions-on-energy-and-ai"
              target="_blank"
              rel="noreferrer"
            >
              <i>Key questions on energy and AI</i>
            </a>
            , for the data-centre and AI context charts; Climate Power,{" "}
            <a
              class="text-ink-soft"
              href="https://www.datacenterairpollution.com/"
              target="_blank"
              rel="noreferrer"
            >
              Data Center Air Pollution Tracker
            </a>{" "}
            (Cleanview and EPA eGrid data; accessed 30 December 2026), for the US hyperscaler
            scorecard. “Production” is total electricity generation; demand is Ember's Demand. Values
            in terawatt-hours (TWh). The AI-era lens is context, not proof that AI caused the demand
            increase.{" "}
            <a class="text-ink-soft" href={`${basePath}about/`}>
              About the data and methods
            </a>
            .
          </p>
        </div>
      </Topic>

      <Topic title="Pollution and carbon intensity">
        <p class="text-sm leading-relaxed text-ink-soft">
          The climate impact of a data center depends not only on how much electricity it uses, but
          on how carbon-intensive the local grid is. Carbon intensity varies dramatically across
          countries and continents.
        </p>
        <CarbonIntensityMap class="w-full" />
        <CarbonIntensityDistribution class="w-full" />
      </Topic>
    </Chapter>
  );
}
