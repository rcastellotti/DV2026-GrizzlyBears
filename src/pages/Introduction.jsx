import { CapexBarchart } from "@/components/charts/CapexBarchart";
import { TrainingComputeRidgeline } from "@/components/charts/TrainingComputeRidgeline";
import { TechSp500Share } from "@/components/charts/TechSp500Share";
import { BondIssuance } from "@/components/charts/BondIssuance";
import { OpenRouterTokens } from "@/components/charts/OpenRouterTokens";
import { Chapter, Topic } from "@/components/Chapter";

export function Introduction() {
  return (
    <Chapter
      number={1}
      title="Introduction: the shape of the AI boom"
      current="introduction/"
      lede="Before asking what could slow AI down, we need to see how large the build-out has become. This chapter looks at the money, compute and token traffic behind the boom."
    >
      <Topic title="Hyperscaler capital spending">
        <p class="text-sm leading-relaxed text-ink-soft">
          The largest cloud and platform companies have turned AI infrastructure into a capital
          spending race. Their combined quarterly capex accelerated sharply after ChatGPT’s first
          release.
        </p>
        <CapexBarchart class="w-full" />
      </Topic>

      <Topic title="Training compute">
        <p class="text-sm leading-relaxed text-ink-soft">
          Capital spending buys compute, and Epoch AI’s notable-model dataset shows the scale of the
          workloads that compute has to support.
        </p>
        <TrainingComputeRidgeline class="w-full" />
      </Topic>

      <Topic title="Concentration in the S&P 500">
        <p class="text-sm leading-relaxed text-ink-soft">
          The boom has also changed the composition of the US stock market. Technology companies
          now account for a larger share of the S&P 500 than they did before ChatGPT.
        </p>
        <TechSp500Share class="w-full" />
      </Topic>

      <Topic title="Funding the build-out: bond issuance">
        <p class="text-sm leading-relaxed text-ink-soft">
          Free cash flow is no longer enough on its own. Hyperscalers have increasingly tapped debt
          markets to finance data centers, chips and energy contracts.
        </p>
        <BondIssuance class="w-full" />
      </Topic>

      <Topic title="Another measure: tokens served">
        <p class="text-sm leading-relaxed text-ink-soft">
          Spending and compute are inputs. On the output side, OpenRouter gives a view of which model
          providers actually serve the tokens developers use.
        </p>
        <OpenRouterTokens class="w-full" />
      </Topic>
    </Chapter>
  );
}
