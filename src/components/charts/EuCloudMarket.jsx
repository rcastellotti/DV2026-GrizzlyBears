import { Chart } from "@/components/Chart";
import dataset from "@/data/eu-cloud-market.json";
import { regionColors } from "./companies";
import { Key, Waffle } from "./Waffle";

const colors = [regionColors.us, regionColors.eu, "var(--color-machine)"];
const parts = dataset.shares.map(({ name, percent }, index) => ({
  count: percent,
  color: colors[index],
  label: `${name}: ${percent}`,
}));

const largestMarket = Math.max(...dataset.years.map(({ market }) => market));
const width = (billions) => `${(billions / largestMarket) * 100}%`;
// Synergy gives the American share for one year only, so the bars do not split it.
const [bigThree] = dataset.shares;
const latest = dataset.years.find(({ year }) => year === dataset.year);
const bigThreeBillions = (latest.market * bigThree.percent) / 100;
const outsideEurope = latest.market - latest.european;

const everyoneElse = "var(--color-silver)";
const legend = [
  { color: regionColors.eu, label: "Paid to European companies" },
  { color: everyoneElse, label: "Paid to everyone else" },
];

function OverTime() {
  return (
    <div class="space-y-3">
      <h4 class="text-sm font-bold">What Europe spends on cloud, billions of euros</h4>
      <ul class="space-y-2">
        {dataset.years.map((row) => (
          <li key={row.year} class="flex items-center gap-2 text-xs">
            <span class="w-8 shrink-0 text-ink">{row.year}</span>
            <span class="flex h-5 flex-1">
              <span style={{ width: width(row.european), backgroundColor: regionColors.eu }} />
              <span
                style={{ width: width(row.market - row.european), backgroundColor: everyoneElse }}
              />
            </span>
            <span class="w-14 shrink-0 text-right text-ink">
              <b>{Math.round(row.european)}</b> of <b>{Math.round(row.market)}</b>
            </span>
          </li>
        ))}
      </ul>
      <div class="flex flex-col gap-1 text-xs text-ink-soft">
        <Key items={legend} />
      </div>
      <p class="text-sm leading-snug text-ink">
        In {dataset.year}, €{Math.round(outsideEurope)} billion went to companies outside Europe.
        Three American ones took <b>€{Math.round(bigThreeBillions)} billion</b> of it, or{" "}
        <b>{Math.round((bigThreeBillions / outsideEurope) * 100)}%</b>.
      </p>
    </div>
  );
}

export function EuCloudMarket({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="eu-cloud-market"
      class={className}
      title="American companies run most of Europe's cloud"
      description="Cloud computing means renting someone else's computers, and many AI services run on them. Each square is €1 out of every €100 that Europe spent on it in 2024."
      details={
        <>
          <p>
            Cloud computing means renting someone else's computers. Many AI services run on them, so
            the owner of the computers can raise the price, change the rules or switch a customer
            off.
          </p>
          <p>
            The squares show how every €100 that Europe spent on cloud in {dataset.year} was
            divided. The bars show the whole market from 2017 to 2024, in billions of euros, and the
            part paid to European companies.
          </p>
          <p>
            What European companies are paid more than tripled, but the market became more than six
            times as large, so their share fell from 29% to 15%. The largest of them, SAP and
            Deutsche Telekom, have about 2% of the market each.
          </p>
          <p>
            The figures come from Synergy Research Group, a market research company, as quoted by
            the European Commission in the study behind its{" "}
            <a href="https://digital-strategy.ec.europa.eu/en/library/proposal-cloud-and-ai-development-act-cada">
              proposal for a Cloud and AI Development Act
            </a>
            . To read them:
          </p>
          <ul class="list-disc space-y-1 pl-5">
            <li>
              the yearly values were read off the chart that Synergy published in July 2025, so they
              can be wrong by a few hundred million euros or half a percentage point
            </li>
            <li>what European companies are paid is their share times the size of the market</li>
            <li>
              "Other providers" is what remains, by our subtraction. Synergy says that they are
              smaller American and Asian providers, so the American part is larger than the three
              companies alone. We found no published total for it
            </li>
          </ul>
          <p>
            In earlier releases Synergy gave the three American companies{" "}
            <a href="https://www.srgresearch.com/articles/european-cloud-providers-double-in-size-but-lose-market-share">
              69% in spring 2021
            </a>{" "}
            and{" "}
            <a href="https://www.srgresearch.com/articles/european-cloud-providers-continue-to-grow-but-still-lose-market-share">
              72% in spring 2022
            </a>
            . Those numbers cover one quarter each, and Synergy has since revised the series, so
            they are not in the bars.
          </p>
        </>
      }
      source={{
        items: [
          {
            name: "Synergy Research Group, July 2025",
            href: "https://www.srgresearch.com/articles/european-cloud-providers-local-market-share-now-holds-steady-at-15",
          },
          {
            name: "European Commission, SWD(2026) 502",
            href: "https://www.parlament.gv.at/dokument/XXVIII/EU/75366/imfname_11625761.pdf",
            use: "which uses the same data",
          },
        ],
      }}
      sourceNote={
        <>
          Saved in <code>data/access/eu-cloud-market-2024.csv</code> and{" "}
          <code>eu-cloud-market-by-year.csv</code>.
        </>
      }
    >
      <div class="grid gap-8 py-2 sm:grid-cols-2">
        <div class="space-y-3">
          <Waffle
            class="mx-auto w-full max-w-72"
            parts={parts}
            label={parts.map(({ label }) => label).join(", ")}
          />
          <div class="mx-auto flex max-w-72 flex-col gap-1 text-xs text-ink-soft">
            <Key items={parts} />
          </div>
        </div>
        <OverTime />
      </div>
    </Chart>
  );
}
