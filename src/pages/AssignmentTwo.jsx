import { CdsSpreads } from "../components/CdsSpreads";
import { CarbonIntensityDistribution } from "../components/CarbonIntensityDistribution";
import { TrainingComputeRidgeline } from "../components/TrainingComputeRidgeline";

export function AssignmentTwo() {
  return (
    <section class="page-pad py-8 sm:py-10">
      <div class="mb-4 border-b border-ink/25 pb-2 sm:mb-6">
        <h2 class="text-2xl font-bold">Assignment 2</h2>
      </div>
      <div class="flex flex-col gap-5">
        <CdsSpreads class="mx-auto w-full max-w-4xl" />
        <CarbonIntensityDistribution class="mx-auto w-full max-w-4xl" />
        <TrainingComputeRidgeline class="mx-auto w-full max-w-4xl" />
      </div>
    </section>
  );
}
