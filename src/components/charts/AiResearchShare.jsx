import { Chart } from "@/components/Chart";
import dataset from "@/data/ai-research-share.json";

import { Waffle } from "./Waffle";

const months = { "2026-02": "February", "2026-08": "August", "2026-11": "November" };
const measures = [
  {
    key: "research",
    title: "All research",
    note: "Work where AI does most of the job, and a person directs and supervises.",
    color: "var(--color-graphite)",
  },
  {
    key: "code",
    title: "Only code",
    note: "Changes to the company's code that AI wrote, average of the month.",
    // A darker step of the site's beige, which is too close to the empty squares.
    color: "#96935f",
  },
];
function Panel({ title, percent, color }) {
  const text = percent > 1 ? `${percent} in 100` : "under 1";

  return (
    <div class="min-w-0 space-y-2">
      <p class="text-sm font-bold text-ink">{title}</p>
      <Waffle class="w-full" label={`${title}: ${text}`} parts={[{ count: percent, color }]} />
      <p class="text-sm text-ink-soft">{text}</p>
    </div>
  );
}

export function AiResearchShare({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="ai-research-share"
      class={className}
      title="AI does most of the work in half of Anthropic's research"
      description="The colored squares are AI's part, out of every 100. Measured by Anthropic in 2026."
      details={
        <>
          <p>
            "All research" is the share of work where AI does most of the job and a person
            supervises.
          </p>
          <p>
            "Only code" is the share of code changes written by AI. We read it off Anthropic's daily
            chart and averaged each month.
          </p>
        </>
      }
      source={{
        items: [
          {
            name: "Anthropic, how AI is changing AI research",
            href: "https://www.anthropic.com/research/ai-changing-ai-research",
            use: "December 2026",
          },
        ],
      }}
      sourceNote={
        <>
          Research copied by hand into <code>data/access/anthropic-automation.csv</code>. Code read
          off the chart into <code>anthropic-code-share-daily.csv</code>.
        </>
      }
    >
      <div class="space-y-6 py-2">
        {measures.map(({ key, title, note, color }) => (
          <div key={key} class="grid grid-cols-3 gap-4 sm:grid-cols-4">
            <div class="col-span-3 space-y-1 sm:col-span-1">
              <h4 class="text-sm font-bold">{title}</h4>
              <p class="text-xs leading-relaxed text-ink-soft">{note}</p>
            </div>
            {dataset[key].map(({ date, percent }) => (
              <Panel key={date} title={months[date]} percent={percent} color={color} />
            ))}
          </div>
        ))}
      </div>
    </Chart>
  );
}
