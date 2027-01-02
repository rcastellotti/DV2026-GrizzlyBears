import { useEffect, useRef } from "preact/hooks";
import { CapexBarchart } from "@/components/charts/CapexBarchart";
import { CdsSpreads } from "@/components/charts/CdsSpreads";
import { CarbonIntensityMap } from "@/components/charts/CarbonIntensityMap";
import { CarbonIntensityDistribution } from "@/components/charts/CarbonIntensityDistribution";
import { ChipDeployment } from "@/components/charts/ChipDeployment";
import { ChipManufacturing } from "@/components/charts/ChipManufacturing";
import { TrainingComputeRidgeline } from "@/components/charts/TrainingComputeRidgeline";
import { CriticalMineralsHeatmap } from "@/components/charts/CriticalMineralsHeatmap";
import { ElectricityGenerationMix } from "@/components/charts/ElectricityGenerationMix";
import { ElectricityGenerationTotals } from "@/components/charts/ElectricityGenerationTotals";
import { WaffleLitography } from "@/components/charts/WaffleLitography";
import { MineralPrices } from "@/components/charts/MineralPrices";
import { MiningRefining } from "@/components/charts/MiningRefining";
import { BondIssuance } from "@/components/charts/BondIssuance";
import { SoxIndex } from "@/components/charts/SoxIndex";
import { OpenRouterTokens } from "@/components/charts/OpenRouterTokens";
import { OpenRouterWeeklyTokens } from "@/components/charts/OpenRouterWeeklyTokens";
import { OpenRouterPricePerToken } from "@/components/charts/OpenRouterPricePerToken";
import { DatacenterDevelopment } from "@/components/charts/DatacenterDevelopment";
import { EquipmentDesign } from "@/components/charts/EquipmentDesign";
import { CvesByYear } from "@/components/charts/CvesByYear";
import { ConsumerPrices } from "@/components/charts/ConsumerPrices";
import { FrontierAccess } from "@/components/charts/FrontierAccess";
import { InvitationHeadStart } from "@/components/charts/InvitationHeadStart";
import { AiResearchShare } from "@/components/charts/AiResearchShare";
import { ClaudeProgress } from "@/components/charts/ClaudeProgress";
import { WeightsVsHardware } from "@/components/charts/WeightsVsHardware";
import { PriceVsAbility } from "@/components/charts/PriceVsAbility";
import { SubscriptionAffordability } from "@/components/charts/SubscriptionAffordability";
import { LanguageTokens } from "@/components/charts/LanguageTokens";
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
  ["chip-deployment", ChipDeployment],
  ["critical-minerals", CriticalMineralsHeatmap],
  ["chip-manufacturing", ChipManufacturing],
  ["electricity-generation-mix", ElectricityGenerationMix],
  ["electricity-generation-totals", ElectricityGenerationTotals],
  ["equipment-design", EquipmentDesign],
  ["wafer-lithography", WaffleLitography],
  ["mineral-prices", MineralPrices],
  ["mining-refining", MiningRefining],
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
  ["ai-research-share", AiResearchShare],
  ["claude-progress", ClaudeProgress],
  ["weights-vs-hardware", WeightsVsHardware],
  ["price-vs-ability", PriceVsAbility],
  ["subscription-affordability", SubscriptionAffordability],
  ["language-tokens", LanguageTokens],
  ["ai-use-map", AiUseMap],
  ["eu-cloud-market", EuCloudMarket],
  ["region-lag", RegionLag],
  ["university-models", UniversityModels],
  ["university-computers", UniversityComputers],
  ["university-partners", UniversityPartners],
]);

// Shows a chart larger, with its additional information, over the blurred page.
// The browser closes a <dialog> on Escape and gives the focus back to the button.
export function ChartDialog({ slug, onClose }) {
  const dialog = useRef(null);
  const pressedOutside = useRef(false);
  const SelectedChart = charts.get(slug);

  useEffect(() => dialog.current.showModal(), []);

  // The chart covers the whole dialog, so a click on the dialog itself is on the background.
  // The press must start there too, or selecting text up to the edge would close it.
  const isOutside = ({ target }) => target === dialog.current;

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onPointerDown={(event) => (pressedOutside.current = isOutside(event))}
      onClick={(event) => pressedOutside.current && isOutside(event) && dialog.current.close()}
      class="m-auto max-h-[calc(100dvh-3rem)] w-[calc(100%-3rem)] max-w-[1140px] overflow-y-auto overscroll-contain bg-paper text-ink backdrop:bg-ink/25 backdrop:backdrop-blur-sm max-[620px]:w-[calc(100%-1.5rem)]"
    >
      <SelectedChart class="w-full" detailed />
    </dialog>
  );
}
