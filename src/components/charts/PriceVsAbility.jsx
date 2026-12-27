import { useEffect, useRef } from "preact/hooks";
import { axisBottom, axisLeft, scaleLinear, scaleLog, select } from "d3";
import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import models from "@/data/price-vs-ability.json";
import { formatDay, usePlotWidth } from "./access";
import { AbilityScore } from "./AbilityScore";
import { CompanyMark, companyOf, drawMarks } from "./companies";
import { CompanyFilter, useCompanies } from "./Filters";
import { pointTooltip } from "./pointTooltip";

const height = 500;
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

const describe = ({ model, organization, date, eci, input, output, pages }) => [
  shortName(model),
  `${companyOf(organization).name}, ${formatDay(date)}`,
  `Ability score ${Math.round(eci)}`,
  `${formatPages(pages)} for $1`,
  `$${output} per million tokens written, $${input} read`,
];

const labels = new Map([
  ["Claude Opus 5.6", { dx: 10, dy: 1, anchor: "start", always: true }],
  ["GPT-6.3 Astra", { dx: -10, dy: 1, anchor: "end" }],
  ["Gemini 4 Neon", { dx: 10, dy: 2, anchor: "start" }],
  ["GPT-6.1 Terra", { dx: 10, dy: 4, anchor: "start" }],
  ["Kimi K3.1 Pro", { dx: 0, dy: -11, anchor: "middle" }],
  ["Mistral 5 Flash Preview", { dx: -11, dy: 2, anchor: "end" }],
  ["Claude Haiku 5.5", { dx: 0, dy: -12, anchor: "end", always: true }],
  ["DeepSeek V4.1 Flash 1017", { dx: -11, dy: 6, anchor: "end" }],
  ["GPT-5.4 Pro", { dx: 10, dy: 4, anchor: "start", always: true }],
]);

function ScatterPlot({ shown }) {
  const [plot, width] = usePlotWidth();
  const viewport = useRef(null);

  useEffect(() => {
    if (width <= 80) return;

    const svg = select(plot.current);
    const wide = width >= 620;
    const left = 36;
    const right = width - 12;
    const top = 30;
    const bottom = height - 46;
    // The models go from 8 pages to 5,000, so each mark is ten times the one before.
    const x = scaleLog([6, 7000], [left, right]);
    const y = scaleLinear([149, 177], [bottom, top]);
    svg.attr("viewBox", `0 0 ${width} ${height}`);

    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(
        axisLeft(y)
          .tickValues([150, 160, 170])
          .tickSize(left - right)
          .tickPadding(6),
      )
      .call((axis) => axis.select(".domain").remove())
      .call((axis) => axis.selectAll(".tick line").attr("stroke-opacity", 0.15));
    svg
      .append("g")
      .attr("transform", `translate(0,${bottom})`)
      .call(
        axisBottom(x)
          .tickValues([10, 100, 1000])
          .tickFormat((pages) => formatPages(pages))
          .tickSizeOuter(0),
      );
    const note = (text, atX, atY, anchor = "start") =>
      svg
        .append("text")
        .attr("x", atX)
        .attr("y", atY)
        .attr("text-anchor", anchor)
        .attr("fill", "currentColor")
        .attr("font-size", 12)
        .text(text);
    note("Ability score (many benchmarks combined)", left, 14);
    note(
      wide
        ? "Pages written for one dollar (each mark is 10 times the one before)"
        : "Pages for $1 (each mark is 10 times more)",
      (left + right) / 2,
      height - 6,
      "middle",
    );

    const tooltip = pointTooltip(svg, viewport.current, height);
    const dots = drawMarks(svg, shown, {
      at: ({ pages, eci }) => [x(pages), y(eci)],
      r: wide ? 6 : 5,
      describe,
      tooltip,
      focusable: true,
    });
    dots
      .filter(({ model }) => labels.has(model) && (wide || labels.get(model).always))
      .append("text")
      .attr("x", ({ model }) => labels.get(model).dx)
      .attr("y", ({ model }) => labels.get(model).dy)
      .attr("text-anchor", ({ model }) => labels.get(model).anchor)
      .attr("fill", "currentColor")
      .attr("font-size", 11)
      .text(({ model }) => shortName(model));

    return () => svg.selectAll("*").remove();
  }, [width, shown]);

  return (
    <div ref={viewport} class="min-w-0">
      <svg ref={plot} class="block w-full" height={height} />
    </div>
  );
}

function FullPlot() {
  const companies = useCompanies(models);
  const shown = models.filter(companies.isOn);
  return (
    <>
      <ScatterPlot shown={shown} />
      <CompanyFilter companies={companies} drawn={shown} />
    </>
  );
}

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
            Companies sell AI to developers per token, a small piece of text. We turned the price
            into pages with OpenAI's rule of thumb that{" "}
            <a href="https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them">
              100 tokens are about 75 English words
            </a>
            , and counted 500 words per page.
          </p>
          <AbilityScore />
          <p>
            The plot shows the score of three cheap models and three powerful ones, and how many
            pages each writes for one dollar. The chart at the end has all the {models.length}{" "}
            models of 2026 with at least 150 points, the score of GPT-5. Its horizontal axis is{" "}
            <a href="https://en.wikipedia.org/wiki/Logarithmic_scale">logarithmic</a>: each mark is
            ten times the one before.
          </p>
          <p>
            Among the cheap models, free ones score about the same as Claude Haiku 5.5. Among the
            powerful ones they are still behind: Kimi K3.1 Pro costs half as much as Claude Opus
            5.6, but scores 14 points less. Scores have a margin of error of about 2 to 5 points, so
            models near 160 are equally good as far as this index can tell.
          </p>
          <p>To read the prices:</p>
          <ul class="list-disc space-y-1 pl-5">
            <li>
              the pages are approximate, because each company cuts text into tokens in its own way
            </li>
            <li>
              in practice a dollar buys fewer pages. We leave out the text that the model reads and
              the hidden notes that many models write while they reason, which are billed like the
              answer
            </li>
            <li>
              the price is the standard one of the company that made the model, without temporary
              discounts and without the faster or slower versions
            </li>
            <li>
              DeepSeek charges twice as much at busy hours, and its price is for a slightly newer
              version than the one with the score
            </li>
            <li>
              models that their own maker does not sell on OpenRouter are missing. Anyone can offer
              an open-weight model, so some of these cost less elsewhere
            </li>
          </ul>
        </>
      }
      more={{
        title: `What one dollar buys from ${models.length} AI models`,
        description:
          "Each mark is a model released in 2026, sold by the company that made it. The higher the mark, the better the model. The further right, the cheaper.",
        chart: <FullPlot />,
      }}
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
