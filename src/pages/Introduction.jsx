import { CapexBarchart } from "@/components/charts/CapexBarchart";
import { TrainingComputeRidgeline } from "@/components/charts/TrainingComputeRidgeline";
import { SoxIndex } from "@/components/charts/SoxIndex";
import { BondIssuance } from "@/components/charts/BondIssuance";
import { OpenRouterTokens } from "@/components/charts/OpenRouterTokens";
import { OpenRouterWeeklyTokens } from "@/components/charts/OpenRouterWeeklyTokens";
import { OpenRouterPricePerToken } from "@/components/charts/OpenRouterPricePerToken";
import { Chapter, Topic } from "@/components/Chapter";

export function Introduction() {
  return (
    <Chapter
      number={1}
      title="Introduction: the shape of the AI boom"
      current="introduction/"
      lede="Before asking what could slow AI down, we need to see how large the build-out has become. This chapter looks at tokens, compute and money behind the boom."
    >
      <Topic title="A first measurement: tokens served">
        <p class="text-sm leading-relaxed text-ink-soft">
          <a href="https://openrouter.ai">OpenRouter</a> is by far the largest AI inference gateway,
          this year they have already served 3.1 quadrillion tokens on 700+ models across 100+
          inference providers. A token is the basic unit of text that a large language model
          processes — roughly a word, part of a word, or a character — as explained in{" "}
          <a href="https://en.wikipedia.org/wiki/Large_language_model#Tokenization">tokenization</a>
          .
        </p>
        <p class="text-sm leading-relaxed text-ink-soft">
          Across 2026, token usage on OpenRouter expanded dramatically while the average price per
          token collapsed. The two charts below show the volume of tokens routed each week and the
          blended price paid for a million tokens.
        </p>
        <div class="grid min-w-0 gap-6 md:grid-cols-2">
          <OpenRouterWeeklyTokens class="w-full" />
          <OpenRouterPricePerToken class="w-full" />
        </div>
        <p class="text-sm leading-relaxed text-ink-soft">
          The chart below shows how served tokens are distributed across the major providers.
        </p>
        <OpenRouterTokens class="w-full" />
      </Topic>

      <Topic title="Training compute">
        <p class="text-sm leading-relaxed text-ink-soft">
          Capital spending buys compute, and Epoch AI’s notable-model dataset shows the scale of the
          workloads that compute has to support.
        </p>
        <TrainingComputeRidgeline class="w-full" />
      </Topic>
      <Topic title="Chip stocks: the SOX index">
        <p class="text-sm leading-relaxed text-ink-soft">
          Equity investors have repriced the companies that make the chips. The PHLX Semiconductor
          Index (SOX) rose more than fivefold from its level just before ChatGPT’s release to a
          June 2026 peak, then fell back as the rally cooled.
        </p>
        <SoxIndex class="w-full" />
      </Topic>
      <Topic title="Hyperscaler capital spending">
        <p class="text-sm leading-relaxed text-ink-soft">
          The largest cloud and platform companies have turned AI infrastructure into a capital
          spending race. Their combined quarterly capex accelerated sharply after ChatGPT’s first
          release.
        </p>
        <CapexBarchart class="w-full" />
      </Topic>
      <Topic title="Funding the build-out: bond issuance">
        <p class="text-sm leading-relaxed text-ink-soft">
          Free cash flow is no longer enough on its own. Hyperscalers have increasingly tapped debt
          markets to finance data centers, chips and energy contracts.
        </p>
        <BondIssuance class="w-full" />
      </Topic>
    </Chapter>
  );
}
