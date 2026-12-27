import { Chart } from "@/components/Chart";
import dataset from "@/data/ai-research-share.json";

import { SimpleBars } from "./SimpleBars";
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
const tasks = {
  Analyze: "Analyzing results",
  Build: "Building tools and code",
  Communicate: "Writing up and reporting",
  Run: "Running experiments",
  Design: "Designing experiments",
  Decide: "Deciding what to do",
};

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
            Anthropic sorted its research into 542 kinds of work and rated how much of each AI does,
            on a scale made by Epoch AI, from 0 (no AI) to 5 (AI works alone).
          </p>
          <p>The plot shows two measures, out of every 100:</p>
          <ul class="list-disc space-y-1 pl-5">
            <li>all research: work at level 4 and above, where AI does most of the job</li>
            <li>only code: changes added to Anthropic's main code that its AI agents wrote</li>
          </ul>
          <p>
            Research led by AI went from "under 1%" in February to 26% in August and 51% in late
            November. No kind of work had reached level 5. Writing code is one part of the research,
            so the two numbers can differ this much.
          </p>
          <p>
            Claude did most of the rating, and Anthropic calls its estimates approximate. It
            publishes the code measure as a daily chart. We read the values off the chart and
            averaged each month, because they jump at weekends. The February average starts on the
            10th, when the chart begins at 0%. The last day shown, 30 November, is at 96.4%.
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
      {detailed && (
        <div class="mt-4 border-t border-ink/25 pt-4">
          <h4 class="text-sm font-bold">
            Tasks where AI does most of the work, by type, October 2026
          </h4>
          <p class="mt-1 text-xs text-ink-soft">
            From a second Anthropic dataset that covers more work, so these numbers do not add up to
            the ones above.
          </p>
          <SimpleBars
            color={measures[0].color}
            rows={dataset.tasks.map(({ task, percent }) => ({
              label: tasks[task],
              value: percent,
              text: `${percent} in 100`,
            }))}
          />
        </div>
      )}
    </Chart>
  );
}
