import { CapexBarchart } from "@/components/charts/CapexBarchart";
import { CriticalMineralsHeatmap } from "@/components/charts/CriticalMineralsHeatmap";
import { ElectricityGenerationMix } from "@/components/charts/ElectricityGenerationMix";
import { ElectricityGenerationTotals } from "@/components/charts/ElectricityGenerationTotals";
import { WaffleLitography } from "@/components/charts/WaffleLitography";

const basePath = import.meta.env.BASE_URL;

export function AssignmentOne() {
  return (
    <section class="px-[72px] max-[1120px]:px-[52px] max-[920px]:px-[30px] max-[620px]:px-[18px] py-8 sm:py-10">
      <div class="mb-4 border-b border-ink/25 pb-2 sm:mb-6">
        <h2 class="text-2xl font-bold">Assignment 1</h2>
      </div>

      <div class="flex flex-col items-center gap-5">
        <CapexBarchart class="mx-auto w-full max-w-4xl" />
        <WaffleLitography class="mx-auto w-full max-w-4xl" />
        <CriticalMineralsHeatmap class="mx-auto w-full max-w-4xl" />
        <ElectricityGenerationTotals class="mx-auto w-full max-w-4xl" />
        <ElectricityGenerationMix class="mx-auto w-full max-w-4xl" />
      </div>
      <nav class="mt-8 flex justify-start border-t border-ink/25 pt-4 text-sm font-bold">
        <a
          class="underline underline-offset-2 hover:no-underline"
          href={basePath}
          rel="prev"
        >
          <span aria-hidden="true">←</span> Cover
        </a>
      </nav>
    </section>
  );
}
