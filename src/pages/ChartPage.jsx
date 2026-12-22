import { CapexBarchart } from "@/components/charts/CapexBarchart";
import { CdsSpreads } from "@/components/charts/CdsSpreads";
import { CarbonIntensityMap } from "@/components/charts/CarbonIntensityMap";
import { CarbonIntensityDistribution } from "@/components/charts/CarbonIntensityDistribution";
import { TrainingComputeRidgeline } from "@/components/charts/TrainingComputeRidgeline";
import { CriticalMineralsHeatmap } from "@/components/charts/CriticalMineralsHeatmap";
import { ElectricityGenerationMix } from "@/components/charts/ElectricityGenerationMix";
import { ElectricityGenerationTotals } from "@/components/charts/ElectricityGenerationTotals";
import { WaffleLitography } from "@/components/charts/WaffleLitography";
import { MineralPrices } from "@/components/charts/MineralPrices";
import { TechSp500Share } from "@/components/charts/TechSp500Share";
import { BondIssuance } from "@/components/charts/BondIssuance";
import { SoxIndex } from "@/components/charts/SoxIndex";
import { OpenRouterTokens } from "@/components/charts/OpenRouterTokens";
import { OpenRouterWeeklyTokens } from "@/components/charts/OpenRouterWeeklyTokens";
import { OpenRouterPricePerToken } from "@/components/charts/OpenRouterPricePerToken";
import { DatacenterDevelopment } from "@/components/charts/DatacenterDevelopment";
import { CvesByYear } from "@/components/charts/CvesByYear";
import { ConsumerPrices } from "@/components/charts/ConsumerPrices";

const charts = new Map([
  ["ai-training-compute", TrainingComputeRidgeline],
  ["electricity-carbon-intensity", CarbonIntensityDistribution],
  ["electricity-carbon-map", CarbonIntensityMap],
  ["cds-spreads", CdsSpreads],
  ["capital-spending", CapexBarchart],
  ["critical-minerals", CriticalMineralsHeatmap],
  ["electricity-generation-mix", ElectricityGenerationMix],
  ["electricity-generation-totals", ElectricityGenerationTotals],
  ["wafer-lithography", WaffleLitography],
  ["mineral-prices", MineralPrices],
  ["tech-sp500-share", TechSp500Share],
  ["bond-issuance", BondIssuance],
  ["sox-index", SoxIndex],
  ["openrouter-tokens", OpenRouterTokens],
  ["openrouter-tokens-weekly", OpenRouterWeeklyTokens],
  ["openrouter-price-per-token", OpenRouterPricePerToken],
  ["datacenter-development", DatacenterDevelopment],
  ["cves-by-year", CvesByYear],
  ["consumer-prices", ConsumerPrices],
]);

export function ChartPage({ slug }) {
  const SelectedChart = charts.get(slug);

  if (!SelectedChart) {
    return (
      <div class="px-[72px] max-[1120px]:px-[52px] max-[920px]:px-[30px] max-[620px]:px-[18px] flex-1 py-8 sm:py-10">
        <p class="text-sm text-ink-soft">Chart not found.</p>
      </div>
    );
  }

  return (
    <div class="px-[72px] max-[1120px]:px-[52px] max-[920px]:px-[30px] max-[620px]:px-[18px] flex-1 py-8 sm:py-10">
      <SelectedChart class="w-full" detailed />
    </div>
  );
}
