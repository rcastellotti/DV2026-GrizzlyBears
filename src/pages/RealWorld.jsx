import { DatacenterDevelopment } from "@/components/charts/DatacenterDevelopment";
import { ElectricityGenerationTotals } from "@/components/charts/ElectricityGenerationTotals";
import { ElectricityGenerationMix } from "@/components/charts/ElectricityGenerationMix";
import { CarbonIntensityMap } from "@/components/charts/CarbonIntensityMap";
import { CarbonIntensityDistribution } from "@/components/charts/CarbonIntensityDistribution";
import { Chapter, Topic } from "@/components/Chapter";

export function RealWorld() {
  return (
    <Chapter
      number={3}
      title="The real world: data centers, power and pollution"
      current="real-world/"
      lede="Once hyperscalers secure chips, those chips need land, buildings, electricity and cooling. This chapter follows the build-out into the physical world."
    >
      <Topic title="Data center development">
        <p class="text-sm leading-relaxed text-ink-soft">
          Hyperscalers have moved from leasing capacity to shaping entire data center campuses.
          Construction spending has risen steeply as AI workloads demand denser facilities.
        </p>
        <DatacenterDevelopment class="w-full" />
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
