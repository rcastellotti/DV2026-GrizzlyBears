import { CapexBarchart } from "../components/CapexBarchart";
import { CdsSpreads } from "../components/CdsSpreads";
import { CarbonIntensityDistribution } from "../components/CarbonIntensityDistribution";
import { TrainingComputeRidgeline } from "../components/TrainingComputeRidgeline";
import { CriticalMineralsHeatmap } from "../components/CriticalMineralsHeatmap";
import { ElectricityGenerationMix } from "../components/ElectricityGenerationMix";
import { ElectricityGenerationTotals } from "../components/ElectricityGenerationTotals";
import { WaffleLitography } from "../components/WaffleLitography";

const charts = new Map([
  ["ai-training-compute", TrainingComputeRidgeline],
  ["electricity-carbon-intensity", CarbonIntensityDistribution],
  ["cds-spreads", CdsSpreads],
  ["capital-spending", CapexBarchart],
  ["critical-minerals", CriticalMineralsHeatmap],
  ["electricity-generation-mix", ElectricityGenerationMix],
  ["electricity-generation-totals", ElectricityGenerationTotals],
  ["wafer-lithography", WaffleLitography],
]);

export function ChartPage({ slug }) {
  const SelectedChart = charts.get(slug);

  return (
    <div class="px-[72px] max-[1120px]:px-[52px] max-[920px]:px-[30px] max-[620px]:px-[18px] flex-1 py-8 sm:py-10">
      <SelectedChart class="w-full" detailed />
    </div>
  );
}
