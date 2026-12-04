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
    <div class="page-pad flex-1 py-8 sm:py-10">
      <SelectedChart class="w-full" detailed />
    </div>
  );
}
