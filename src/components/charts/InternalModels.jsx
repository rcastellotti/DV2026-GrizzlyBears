import { Chart } from "@/components/Chart";
import models from "@/data/internal-models.json";
import { companyOf } from "./companies";

const newest = models.at(-1).number;

function status({ number, releasedAs }) {
  if (releasedAs) return `released in November as ${releasedAs}`;
  if (number === newest) return "ready on 3 December, not released";
  return "not released";
}

export function InternalModels({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="internal-models"
      class={className}
      title="Of eight internal models, one came out"
      description="Each box is a model that Anthropic used internally before giving it a public name. The company counts them from 1 to 8. The count is separate from product names such as Claude 5."
      details={
        <>
          <p>
            An internal model is one that only the company's own staff can use. Anthropic numbers
            the ones it used before giving them a public name, from 1 to 8. The count is separate
            from product names such as Claude 5.
          </p>
          <p>
            The plot shows what happened to each. The list follows Anthropic's report of 10 December
            2026, plus Model 8 from a later post.
          </p>
          <p>
            Only number 3 came out, as Claude Mythos 5.2, for invited customers. Claude Fable 5.2,
            which anyone can buy, was released on the same day and is described in the same
            document.
          </p>
          <p>
            Anthropic writes that Model 7 is more capable than any model it has released and that it
            does not plan to release it. In most early tests Model 8 was no more capable overall,
            but it was slightly better at research on AI. For its first 14 days, Anthropic asked its
            staff to use Model 8 for safety work and not to build stronger AI. By its own estimate,
            0.3% of the use still went to building stronger AI.
          </p>
          <p>
            This is not a count of everything Anthropic makes. Models that already had a public name
            when the report came out never get a number. Claude Opus 5.6 and Sonnet 5.6 went on sale
            on 21 December, after that report, and Anthropic has not said whether they come from one
            of the numbered models.
          </p>
        </>
      }
      source={{
        items: [
          {
            name: "Anthropic, risk update of 10 December 2026",
            href: "https://www.anthropic.com/dec-2026-aird-risk-update",
          },
          {
            name: "Anthropic, Piloting a speed limit on AI self-improvement",
            href: "https://www.anthropic.com/news/piloting-a-speed-limit",
          },
        ],
      }}
      sourceNote={
        <>
          Copied by hand into <code>data/access/anthropic-internal-models.csv</code>.
        </>
      }
    >
      <ol class="grid grid-cols-2 gap-3 py-2 sm:grid-cols-4">
        {models.map((model) => (
          <li
            key={model.number}
            class={`flex min-h-28 flex-col justify-between border-2 p-2.5 ${model.releasedAs ? "text-paper" : "border-dashed border-ink/50 text-ink"}`}
            style={
              model.releasedAs && {
                backgroundColor: companyOf("Anthropic").color,
                borderColor: companyOf("Anthropic").color,
              }
            }
          >
            <span class="text-3xl leading-none font-bold">{model.number}</span>
            <span class="text-xs leading-snug">{status(model)}</span>
          </li>
        ))}
      </ol>
    </Chart>
  );
}
