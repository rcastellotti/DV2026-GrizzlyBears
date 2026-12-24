import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/subscription-affordability.json";
import { neutrals, regionColors } from "./companies";
import { economies, formatDollars, overAWeek, PlanDays, price } from "./PlanDays";
import { Key } from "./Waffle";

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
      title={
        detailed
          ? `${overAWeek} people in 100 live where an AI plan costs more than a week of money`
          : "In Nigeria, one AI plan takes most of a month's money"
      }
      description={
        detailed
          ? "Each tile is a country, and the bigger the tile, the more people live there. The color is how many days the median person would have to save all their money to pay for the $20 plan."
          : 'Each rectangle is a $20 note. A pile is the median income per person for a month: half the country has more, half has less. "Spending" marks countries where the survey asks what people spend, not what they earn. The ten most populous countries and Italy.'
      }
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={
        !detailed && (
          <Key
            items={[
              {
                color: regionColors.us,
                label: "The AI subscription (Claude or ChatGPT, both American)",
              },
              { color: neutrals.light, label: "Everything else" },
            ]}
          />
        )
      }
      details={
        <>
          <p>
            A day of money is the monthly median divided by 30. In Italy that is about $45, so $20
            is 11 hours of it. In Nigeria it is 86 cents, so $20 is 23 days of it.
          </p>
          <p>
            Everyone in a country is counted at the median of that country. Richer people there need
            fewer days, and poorer people need more.
          </p>
          <p>
            The <a href="https://en.wikipedia.org/wiki/Median">median</a> is the amount of the
            person in the middle, when everyone is lined up from the poorest to the richest. We use
            it because the average is pulled up by a few very rich people. The money of each
            household is divided by everyone who lives there, children included, so it is lower than
            a salary.
          </p>
          <p>
            The data comes from household surveys collected by the World Bank. About half of the
            countries, most of them poorer, measure what people spend, and the others measure
            income. Spending is usually lower, because some people save, so a gap between two
            countries marked differently is less exact.
          </p>
          <p>
            The World Bank publishes the median in{" "}
            <a href="https://en.wikipedia.org/wiki/Purchasing_power_parity">
              purchasing-power dollars
            </a>
            , adjusted for local prices. A subscription is paid in ordinary dollars, so we converted
            each median to local money, then to 2025 prices with the country's inflation, then to
            dollars at the 2025 exchange rate. For 12 countries, among them the United States and
            Ethiopia, the last complete year is 2024 or 2023. We assume that people can still buy as
            much as in the year of the survey.
          </p>
          <p>
            Claude Pro costs $20 when paid monthly in the United States. Both companies also have a
            free plan with less capable models or lower limits, and OpenAI sells a cheaper plan, so
            this chart is only about the first full-featured plan.
          </p>
          <p>
            Official access comes from the companies' own lists, and people get around them. In
            Russia, where neither company operates, ChatGPT was among the most used AI services in a{" "}
            <a href="https://tass.com/society/2029287">2025 survey by the state pollster VTsIOM</a>.
            In China,{" "}
            <a href="https://www.chinatalk.media/p/how-to-buy-cheap-claude-tokens-in">resellers</a>{" "}
            pass requests on from accounts abroad and take payment by WeChat or Alipay, often 70 to
            90% below the official price. The chart uses the official $20 for every country.
          </p>
          <p>
            Territories follow the country they belong to. The chart has {economies.length}{" "}
            economies with 89% of the world's people. The other {dataset.withoutIncome.length} have
            no survey since 2015, no recent price data, or an official exchange rate that gives
            impossible results. The largest are the Democratic Republic of the Congo, Iran and
            Myanmar.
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
      {detailed ? <PlanDays /> : <SimplePlot />}
    </Chart>
  );
}
