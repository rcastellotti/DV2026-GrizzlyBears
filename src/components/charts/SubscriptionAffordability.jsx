import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/subscription-affordability.json";
import { neutrals, regionColors } from "./companies";
import { Key } from "./Waffle";

const { economies, planUsdPerMonth: price } = dataset;
const formatDollars = (amount) =>
  `$${(amount < 100 ? Math.round(amount) : Math.round(amount / 10) * 10).toLocaleString("en")}`;

// The ten most populous countries, plus Italy.
const largest = [...economies].sort((a, b) => b.population - a.population).slice(0, 10);
const piles = [...largest, economies.find(({ name }) => name === "Italy")].sort(
  (a, b) => b.monthly - a.monthly,
);

// Income as $20 notes. The last one is cut when the income is not a multiple of 20.
function Pile({ name, monthly, measure, served }) {
  const notes = monthly / price;
  const remarks = [
    measure === "consumption" && "spending",
    served === "none" && "no official access, used anyway",
  ].filter(Boolean);

  return (
    <li>
      <p class="text-sm">
        <span class="font-bold text-ink">{name}</span> {formatDollars(monthly)} a month
        {remarks.length > 0 && <span class="text-xs text-ink-soft"> ({remarks.join("; ")})</span>}
      </p>
      <div
        role="img"
        aria-label={`${notes.toFixed(1)} notes of 20 dollars`}
        class="mt-1.5 flex flex-wrap gap-[3px]"
      >
        {Array.from({ length: Math.ceil(notes) }, (_, index) => (
          <span key={index} class="h-3 w-6">
            <span
              class="block h-full"
              style={{
                width: `${Math.min(1, notes - index) * 100}%`,
                backgroundColor: index === 0 ? regionColors.us : neutrals.light,
              }}
            />
          </span>
        ))}
      </div>
    </li>
  );
}

function SimplePlot() {
  return (
    <ul class="space-y-4 py-2">
      {piles.map((economy) => (
        <Pile key={economy.iso3} {...economy} />
      ))}
    </ul>
  );
}

export function SubscriptionAffordability({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="subscription-affordability"
      class={className}
      title="In Nigeria, one AI plan takes most of a month's money"
      description={
        'Each rectangle is a $20 note. A pile is the median income per person for a month: half the country has more, half has less. "Spending" marks countries where the survey asks what people spend, not what they earn. The ten most populous countries and Italy.'
      }
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={
        <Key
          items={[
            {
              color: regionColors.us,
              label: "The AI subscription (Claude or ChatGPT, both American)",
            },
            { color: neutrals.light, label: "Everything else" },
          ]}
        />
      }
      details={
        <>
          <p>
            Here we use the <a href="https://en.wikipedia.org/wiki/Median">median</a> income since
            it is better at representing the perceived average, by being less influenced by outliers
            and long tails.
          </p>
          <p>
            The blue note is the cost of the AI plan: 11 hours of income in Italy, 23 days in
            Nigeria.
          </p>
          <p>
            Claude and ChatGPT are not officially available in China and Russia, but people get in
            anyway, for example with{" "}
            <a href="https://www.nbcnews.com/tech/tech-news/china-ai-chatgpt-claude-rcna588652">
              VPNs
            </a>{" "}
            and{" "}
            <a href="https://www.chinatalk.media/p/how-to-buy-cheap-claude-tokens-in">resellers</a>.
          </p>
          <p>
            In about half of the countries, most of them poorer, the World Bank's surveys ask people
            what they spend instead of what they earn. Some people save, so their income is usually
            higher than the pile shows. Where this is the case, we added a "spending" label to the
            side.
          </p>
        </>
      }
      source={{
        items: [
          { name: "World Bank, household surveys", href: "https://pip.worldbank.org" },
          {
            name: "World Bank, consumer prices",
            href: "https://data.worldbank.org/indicator/FP.CPI.TOTL",
          },
          {
            name: "World Bank, exchange rates",
            href: "https://data.worldbank.org/indicator/PA.NUS.FCRF",
          },
          {
            name: "World Bank, population",
            href: "https://data.worldbank.org/indicator/SP.POP.TOTL",
          },
          {
            name: "Anthropic, supported countries",
            href: "https://www.anthropic.com/supported-countries",
          },
          {
            name: "OpenAI, supported countries",
            href: "https://developers.openai.com/api/docs/supported-countries",
          },
          { name: "Anthropic, Claude pricing", href: "https://claude.com/pricing" },
        ],
        terms: (
          <>
            Retrieved 23 December 2026. World Bank data: <CcBy />.
          </>
        ),
      }}
      sourceNote={
        <>
          Extracted from <code>data/access</code> by <code>extractors/access.py</code>.
        </>
      }
    >
      <SimplePlot />
    </Chart>
  );
}
