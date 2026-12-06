import { CdsSpreads } from "@/components/charts/CdsSpreads";
import { CarbonIntensityDistribution } from "@/components/charts/CarbonIntensityDistribution";
import { TrainingComputeRidgeline } from "@/components/charts/TrainingComputeRidgeline";
import { MineralPrices } from "@/components/charts/MineralPrices";

export function AssignmentTwo() {
  return (
    <section class="px-[72px] max-[1120px]:px-[52px] max-[920px]:px-[30px] max-[620px]:px-[18px] py-8 sm:py-10">
      <div class="mb-4 border-b border-ink/25 pb-2 sm:mb-6">
        <h2 class="text-2xl font-bold">Assignment 2</h2>
      </div>
      <div class="flex flex-col gap-5">
        <MineralPrices class="mx-auto w-full max-w-4xl" />
        <CdsSpreads class="mx-auto w-full max-w-4xl" />
        <CarbonIntensityDistribution class="mx-auto w-full max-w-4xl" />
        <TrainingComputeRidgeline class="mx-auto w-full max-w-4xl" />
      </div>
    </section>
  );
}
