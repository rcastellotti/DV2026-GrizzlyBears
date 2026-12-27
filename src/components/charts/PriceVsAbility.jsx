import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import models from "@/data/price-vs-ability.json";
import { CompanyMark, companyOf } from "./companies";

const shortName = (name) => name.replace(/ (Preview|1017)$/, "");
const formatPages = (pages) => `${pages.toLocaleString("en-US")} pages`;

// Cheap and powerful models do different jobs, so each kind has its own panel and its own scale.
const groups = [
  {
    title: "Fast and cheap",
    note: "For simple tasks",
    names: ["Claude Haiku 5.5", "DeepSeek V4.1 Flash 1017", "Mistral 5 Flash Preview"],
  },
  {
    title: "Powerful",
    note: "For hard tasks",
    names: ["Claude Opus 5.6", "GPT-6.3 Astra", "Kimi K3.1 Pro"],
  },
].map(({ names, ...group }) => ({
  ...group,
  models: names.map((name) => models.find(({ model }) => model === name)),
}));

function Group({ title, note, models: shown }) {
  const largest = Math.max(...shown.map(({ pages }) => pages));
  return (
    <div class="min-w-0">
      <h4 class="text-lg font-bold">{title}</h4>
      <p class="text-xs text-ink-soft">{note}</p>
      <div class="mt-4 flex gap-4 text-xs text-ink-soft" aria-hidden="true">
        <span class="w-12 shrink-0">Score</span>
        <span>Pages for $1</span>
      </div>
      <ul class="mt-1 space-y-3.5">
        {shown.map(({ model, organization, eci, pages, paid }) => (
          <li key={model} class="flex items-center gap-4">
            <span class="w-12 shrink-0 text-2xl font-bold text-ink tabular-nums">
              <span class="sr-only">Score </span>
              {Math.round(eci)}
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-sm">
                <CompanyMark organization={organization} />{" "}
                <span class="font-bold text-ink">{shortName(model)}</span>{" "}
                <span class="text-xs whitespace-nowrap text-ink-soft">
                  {paid ? "paid only" : "free to download"}
                </span>
              </p>
              <div class="mt-1 flex items-center gap-2">
                <span
                  class="block h-5 shrink-0"
                  style={{
                    width: `${(pages / largest) * 60}%`,
                    backgroundColor: companyOf(organization).color,
                  }}
                />
                <span class="text-sm font-bold whitespace-nowrap text-ink">
                  {formatPages(pages)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SimplePlot() {
  return (
    <div class="grid gap-x-10 gap-y-8 py-2 sm:grid-cols-2">
      {groups.map((group) => (
        <Group key={group.title} {...group} />
      ))}
    </div>
  );
}

export function PriceVsAbility({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="price-vs-ability"
      class={className}
      title="Free AI has caught up on cheap models, not on powerful ones"
      description="The ability score, and the pages of English text that each AI writes for $1 when its maker runs it. The bars of the two groups have different scales. December 2026."
      details={
        <>
          <p>
            We count{" "}
            <a href="https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them">
              100 tokens as 75 English words
            </a>
            , and 500 words per page.
          </p>
          <p>
            Scores have a margin of error of 2 to 5 points, so the three cheap models are equally
            good.
          </p>
          <p>
            In practice you get fewer pages: the text that the model reads and its hidden reasoning
            are billed too.
          </p>
        </>
      }
      source={{
        items: [
          {
            name: "OpenRouter, model prices",
            href: "https://openrouter.ai/models",
            use: "24 December 2026",
          },
          {
            name: "DeepSeek, price page",
            href: "https://api-docs.deepseek.com/quick_start/pricing",
            use: "price of DeepSeek V4.1 Flash",
          },
          {
            name: "Epoch AI, AI models",
            href: "https://epoch.ai/data/ai-models",
            use: "scores",
          },
        ],
        terms: (
          <>
            Epoch AI data: <CcBy />.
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
