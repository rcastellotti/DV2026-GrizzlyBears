import { BondIssuance } from "@/components/charts/BondIssuance";
import { CapexBarchart } from "@/components/charts/CapexBarchart";
import { CarbonIntensityDistribution } from "@/components/charts/CarbonIntensityDistribution";
import { CarbonIntensityMap } from "@/components/charts/CarbonIntensityMap";
import { CdsSpreads } from "@/components/charts/CdsSpreads";
import { ConsumerPrices } from "@/components/charts/ConsumerPrices";
import { CriticalMineralsHeatmap } from "@/components/charts/CriticalMineralsHeatmap";
import { CvesByYear } from "@/components/charts/CvesByYear";
import { DatacenterDevelopment } from "@/components/charts/DatacenterDevelopment";
import { ElectricityGenerationMix } from "@/components/charts/ElectricityGenerationMix";
import { ElectricityGenerationTotals } from "@/components/charts/ElectricityGenerationTotals";
import { MineralPrices } from "@/components/charts/MineralPrices";
import { OpenRouterPricePerToken } from "@/components/charts/OpenRouterPricePerToken";
import { OpenRouterTokens } from "@/components/charts/OpenRouterTokens";
import { OpenRouterWeeklyTokens } from "@/components/charts/OpenRouterWeeklyTokens";
import { TechSp500Share } from "@/components/charts/TechSp500Share";
import { TrainingComputeRidgeline } from "@/components/charts/TrainingComputeRidgeline";
import { WaffleLitography } from "@/components/charts/WaffleLitography";

export const reportChapters = [
  {
    number: 1,
    title: "Introduction: the shape of the AI boom",
    lede: "Before asking what could slow AI down, we need to see how large the build-out has become. This chapter looks at the money, compute and token traffic behind the boom.",
    charts: [
      {
        id: "openrouter-tokens",
        title: "Where do OpenRouter tokens come from?",
        Component: OpenRouterTokens,
      },
      {
        id: "openrouter-tokens-weekly",
        title: "Tokens per week",
        Component: OpenRouterWeeklyTokens,
      },
      {
        id: "openrouter-price-per-token",
        title: "Price per million tokens",
        Component: OpenRouterPricePerToken,
      },
      {
        id: "ai-training-compute",
        title: "How much computation goes into training AI?",
        Component: TrainingComputeRidgeline,
      },
      {
        id: "capital-spending",
        title: "Hyperscaler aggregate capital spending",
        Component: CapexBarchart,
      },
      {
        id: "bond-issuance",
        title: "Hyperscalers turn to bond markets",
        Component: BondIssuance,
      },
      {
        id: "tech-sp500-share",
        title: "Technology’s share of the S&P 500",
        Component: TechSp500Share,
      },
    ],
  },
  {
    number: 2,
    title: "Supply chain: from mines to lithography",
    lede: "Every GPU depends on a long and highly concentrated supply chain. This chapter follows the physical inputs: critical minerals, their prices and the machinery needed to turn silicon into chips.",
    charts: [
      {
        id: "critical-minerals",
        title: "Critical minerals production",
        Component: CriticalMineralsHeatmap,
      },
      {
        id: "mineral-prices",
        title: "Monthly prices for selected metals and minerals",
        Component: MineralPrices,
      },
      {
        id: "wafer-lithography",
        title: "Wafer lithography market share",
        Component: WaffleLitography,
      },
    ],
  },
  {
    number: 3,
    title: "The real world: data centers, power and pollution",
    lede: "Once hyperscalers secure chips, those chips need land, buildings, electricity and cooling. This chapter follows the build-out into the physical world.",
    charts: [
      {
        id: "datacenter-development",
        title: "Data centers under construction",
        Component: DatacenterDevelopment,
      },
      {
        id: "electricity-generation-totals",
        title: "Total electricity production",
        Component: ElectricityGenerationTotals,
      },
      {
        id: "electricity-generation-mix",
        title: "Electricity production by source",
        Component: ElectricityGenerationMix,
      },
      {
        id: "electricity-carbon-map",
        title: "Where does electricity emit the most carbon?",
        Component: CarbonIntensityMap,
      },
      {
        id: "electricity-carbon-intensity",
        title: "How carbon-intensive is electricity around the world?",
        Component: CarbonIntensityDistribution,
      },
    ],
  },
  {
    number: 4,
    title: "Conclusion: impact on the real world",
    lede: "The build-out does not stay inside the data center. It shows up in security, in credit markets and in the prices consumers pay. This chapter looks at the consequences and asks whether this is a bubble.",
    charts: [
      {
        id: "cves-by-year",
        title: "Non-rejected CVEs published per year",
        Component: CvesByYear,
      },
      {
        id: "cds-spreads",
        title: "Credit Default Swaps for Hyperscalers and AI-adjacent companies",
        Component: CdsSpreads,
      },
      {
        id: "consumer-prices",
        title: "Consumer prices for GPUs and memory",
        Component: ConsumerPrices,
      },
    ],
  },
];

export const deckSlides = [
  {
    kind: "title",
    eyebrow: "GrizzlyBears · Data Visualization · 2026/2027",
    heading: "AI: an industry of bottlenecks",
    lede: "What makes the AI boom possible, and what could slow it down? A visual tour of the money, compute, supply chain and real-world costs behind the build-out.",
    byline: "Gianluca Bottiglieri · Roberto Castellotti · Virginia Passalacqua · Edoardo Siri",
  },
  {
    kind: "summary",
    eyebrow: "Overview",
    lead: "Four bottlenecks shape the AI build-out.",
    points: [
      "Capital: hyperscalers are spending at record pace on compute, funded increasingly by debt.",
      "Supply chain: critical minerals and EUV lithography are concentrated in very few hands.",
      "Real world: data centers need land, power and cooling, with very different carbon intensity by grid.",
      "Consequences: vulnerability disclosures, credit risk and consumer prices show the build-out spilling into the wider economy.",
    ],
  },
  ...reportChapters.flatMap((chapter) => [
    {
      kind: "section",
      eyebrow: `Chapter ${chapter.number}`,
      heading: chapter.title,
      lede: chapter.lede,
    },
    ...chapter.charts.map((chart) => ({
      kind: "figure",
      id: chart.id,
      heading: chart.title,
      chart: chart.Component,
    })),
  ]),
];
