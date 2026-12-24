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
import { BondIssuance } from "@/components/charts/BondIssuance";
import { SoxIndex } from "@/components/charts/SoxIndex";
import { OpenRouterTokens } from "@/components/charts/OpenRouterTokens";
import { OpenRouterWeeklyTokens } from "@/components/charts/OpenRouterWeeklyTokens";
import { OpenRouterPricePerToken } from "@/components/charts/OpenRouterPricePerToken";
import { DatacenterDevelopment } from "@/components/charts/DatacenterDevelopment";
import { CvesByYear } from "@/components/charts/CvesByYear";
import { ConsumerPrices } from "@/components/charts/ConsumerPrices";
import { FrontierAccess } from "@/components/charts/FrontierAccess";
import { InvitationHeadStart } from "@/components/charts/InvitationHeadStart";
import { InternalModels } from "@/components/charts/InternalModels";
import { AiResearchShare } from "@/components/charts/AiResearchShare";
import { ClaudeProgress } from "@/components/charts/ClaudeProgress";
import { WeightsVsHardware } from "@/components/charts/WeightsVsHardware";
import { PriceVsAbility } from "@/components/charts/PriceVsAbility";
import { SubscriptionAffordability } from "@/components/charts/SubscriptionAffordability";
import { AccessGates } from "@/components/charts/AccessGates";
import { LanguageTokens } from "@/components/charts/LanguageTokens";
import { AiUseItaly } from "@/components/charts/AiUseItaly";
import { AiUseMap } from "@/components/charts/AiUseMap";
import { EuCloudMarket } from "@/components/charts/EuCloudMarket";
import { RegionLag } from "@/components/charts/RegionLag";
import { UniversityModels } from "@/components/charts/UniversityModels";
import { UniversityComputers } from "@/components/charts/UniversityComputers";
import { UniversityPartners } from "@/components/charts/UniversityPartners";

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
  ["bond-issuance", BondIssuance],
  ["sox-index", SoxIndex],
  ["openrouter-tokens", OpenRouterTokens],
  ["openrouter-tokens-weekly", OpenRouterWeeklyTokens],
  ["openrouter-price-per-token", OpenRouterPricePerToken],
  ["datacenter-development", DatacenterDevelopment],
  ["cves-by-year", CvesByYear],
  ["consumer-prices", ConsumerPrices],
  ["frontier-access", FrontierAccess],
  ["invitation-head-start", InvitationHeadStart],
  ["internal-models", InternalModels],
  ["ai-research-share", AiResearchShare],
  ["claude-progress", ClaudeProgress],
  ["weights-vs-hardware", WeightsVsHardware],
  ["price-vs-ability", PriceVsAbility],
  ["subscription-affordability", SubscriptionAffordability],
  ["access-gates", AccessGates],
  ["language-tokens", LanguageTokens],
  ["ai-use-map", AiUseMap],
  ["ai-use-italy", AiUseItaly],
  ["eu-cloud-market", EuCloudMarket],
  ["region-lag", RegionLag],
  ["university-models", UniversityModels],
  ["university-computers", UniversityComputers],
  ["university-partners", UniversityPartners],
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
