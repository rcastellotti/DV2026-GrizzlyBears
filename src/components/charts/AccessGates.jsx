import { Chart } from "@/components/Chart";

const audiences = [
  "Anyone",
  "People who pay",
  "Approved people",
  "Approved organizations",
  "The AI company itself",
];
const shortAudiences = [
  "Anyone",
  "People who pay",
  "Approved people",
  "Approved groups",
  "The company",
];
const labels = { yes: "Yes", partly: "Partly", no: "No" };
const yes = "yes";
const partly = "partly";
const no = "no";

const gates = [
  {
    name: "Free models you can download",
    note: "The biggest ones need a server to run.",
    access: [partly, partly, partly, partly, yes],
    sources: [["Epoch AI", "https://epoch.ai/data/ai-models"]],
  },
  {
    name: "Claude Fable, Anthropic's top model line",
    note: "Not in the free plan. Pay per use on Pro, included from Max ($100 a month).",
    access: [no, yes, yes, yes, yes],
    sources: [["Claude pricing", "https://claude.com/pricing"]],
  },
  {
    name: "AI help to defend against hackers",
    note: "With fewer restrictions than normal users get. You have to apply.",
    access: [no, no, yes, yes, yes],
    sources: [
      [
        "Anthropic",
        "https://support.claude.com/en/articles/14604842-real-time-cyber-safeguards-on-claude",
      ],
      ["OpenAI", "https://help.openai.com/en/articles/20001258"],
    ],
  },
  {
    name: "AI help to test systems by attacking them",
    note: "Approved organizations only.",
    access: [no, no, no, yes, yes],
    sources: [
      [
        "Anthropic",
        "https://support.claude.com/en/articles/14604842-real-time-cyber-safeguards-on-claude",
      ],
      ["OpenAI", "https://help.openai.com/en/articles/20001258"],
    ],
  },
  {
    name: "GPT-Ada, OpenAI's strongest model",
    note: "Selected companies and research organizations, approved for specific uses.",
    access: [no, no, no, partly, yes],
    sources: [["OpenAI", "https://openai.com/index/voyager/"]],
  },
  {
    name: "Help from Claude Opus 5.6 to create new AI language models",
    note: "Blocked for every customer, who gets an older Claude instead. Anthropic's own research models have no such limit.",
    access: [no, no, no, no, yes],
    sources: [
      ["Policy", "https://www.anthropic.com/news/expanding-safeguards-ai-research"],
      ["Release", "https://www.anthropic.com/news/claude-opus-5-6"],
    ],
  },
];

function Mark({ access }) {
  return (
    <span class="flex flex-col items-center gap-1.5">
      <svg viewBox="0 0 16 16" class="size-4 text-ink" aria-hidden="true">
        <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.5" />
        {access === yes && <circle cx="8" cy="8" r="7" fill="currentColor" />}
        {access === partly && <path d="M8 1a7 7 0 0 0 0 14z" fill="currentColor" />}
      </svg>
      <span class={`text-xs ${access === no ? "text-ink-soft" : "font-bold text-ink"}`}>
        {labels[access]}
      </span>
    </span>
  );
}

function Offer({ name, note, sources }) {
  return (
    <>
      <span class="block text-sm font-bold text-ink">{name}</span>
      {note}{" "}
      {sources.map(([label, href], index) => (
        <span key={href}>
          {index > 0 && ", "}
          <a href={href}>{label}</a>
        </span>
      ))}
    </>
  );
}

// On a phone the five columns do not fit next to the text, so each offer gets
// its own row of marks.
function Stacked() {
  return (
    <ul class="divide-y divide-ink/20 text-xs text-ink-soft sm:hidden">
      {gates.map((gate) => (
        <li key={gate.name} class="space-y-3 py-4">
          <p>
            <Offer {...gate} />
          </p>
          <dl class="grid grid-cols-5 gap-1">
            {gate.access.map((access, index) => (
              <div key={audiences[index]} class="flex flex-col justify-between gap-1.5 text-center">
                <dt class="text-[0.6875rem] leading-tight">{shortAudiences[index]}</dt>
                <dd>
                  <Mark access={access} />
                </dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
}

export function AccessGates({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="access-gates"
      class={className}
      title="Each step lets in fewer people"
      description="Six things AI companies offer, and who can use them. December 2026."
      details={
        <>
          <p>
            AI companies do not offer everything to everyone. Some things are free, some are for
            sale, some need the company's approval, and some stay inside.
          </p>
          <p>
            The table shows six of them, and who can use each. A half circle means that only some of
            those people can.
          </p>
          <p>
            Each row lets in fewer people than the one above. Apart from the free models, all of
            them also require being in a supported country.
          </p>
          <p>
            The six rows are our selection. We read the companies' own pages on 23 December 2026.
            These programs changed several times during the year: Anthropic merged Project
            Glasswing, the first Mythos program, into its Cyber Verification Program on 6 October.
          </p>
        </>
      }
      source={{
        items: [{ name: "Company policy pages, linked in each row" }],
        terms: "Read on 23 December 2026.",
      }}
    >
      <Stacked />
      <div class="hidden overflow-x-auto sm:block">
        <table class="w-full min-w-[600px] text-xs text-ink-soft">
          <thead>
            <tr class="border-b border-ink align-bottom">
              <th scope="col" class="py-2 pr-3 text-left">
                What
              </th>
              {audiences.map((audience) => (
                <th key={audience} scope="col" class="w-[13%] px-1 py-2 text-center">
                  {audience}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {gates.map((gate) => (
              <tr key={gate.name} class="border-b border-ink/20">
                <th scope="row" class="py-2.5 pr-3 text-left font-normal">
                  <Offer {...gate} />
                </th>
                {gate.access.map((access, index) => (
                  <td
                    key={audiences[index]}
                    class={`px-1 py-2.5 ${index % 2 ? "" : "bg-silver/25"}`}
                  >
                    <Mark access={access} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Chart>
  );
}
