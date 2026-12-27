import { Chart } from "@/components/Chart";
import dataset from "@/data/language-tokens.json";
import { companyOf } from "./companies";

const { languages } = dataset;
const tokenColor = companyOf("OpenAI").color;
const shown = ["English", "Italian", "Hindi", "Burmese", "Amharic"].map((name) =>
  languages.find(({ language }) => language === name),
);
const langCodes = { English: "en", Italian: "it", Hindi: "hi", Burmese: "my", Amharic: "am" };
const declaration = languages
  .map(({ language, declarationTokens }) => ({ language, tokens: declarationTokens.openai }))
  .sort((a, b) => a.tokens - b.tokens);
const most = declaration.at(-1).tokens;
const amharic = languages.find(({ language }) => language === "Amharic");

function SimplePlot() {
  return (
    <ul class="space-y-5 py-2">
      {shown.map(({ language, article1, article1Tokens }) => (
        <li key={language}>
          <p class="text-sm">
            <span class="font-bold text-ink">
              {language}: {article1Tokens.openai} tokens
            </span>
          </p>
          <p class="text-xs text-ink-soft" lang={langCodes[language]}>
            {article1}
          </p>
          <div class="mt-1.5 flex flex-wrap gap-0.5" aria-hidden="true">
            {Array.from({ length: article1Tokens.openai }, (_, index) => (
              <span
                key={index}
                class="h-3.5 w-2.5 rounded-[2px]"
                style={{ backgroundColor: tokenColor }}
              />
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function FullPlot() {
  return (
    <ul class="space-y-2 py-2">
      {declaration.map(({ language, tokens }) => (
        <li key={language} class="flex items-center gap-2 text-xs">
          <span class="w-20 shrink-0 text-ink">{language}</span>
          <span class="flex flex-1 items-center gap-2">
            <span
              class="block h-4"
              style={{ width: `${(tokens / most) * 85}%`, backgroundColor: tokenColor }}
            />
            <span class="font-bold text-ink tabular-nums">{tokens.toLocaleString("en-US")}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function LanguageTokens({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="language-tokens"
      class={className}
      title="The same sentences cost almost six times as much in Amharic as in English"
      description="Article 1 of the Universal Declaration of Human Rights. Each block is one token that OpenAI's GPT-5 has to read."
      details={
        <>
          <p>
            A language model reads text in pieces called{" "}
            <a href="https://en.wikipedia.org/wiki/Byte-pair_encoding">tokens</a>. The program that
            cuts the text is called a tokenizer, and it learns its list of pieces from a large
            collection of text.
          </p>
          <p>The same text can need more tokens in one language than in another for two reasons:</p>
          <ul class="list-disc space-y-1 pl-5">
            <li>
              the language is rare in that collection, so its words are cut into short pieces. In
              Amharic many pieces are smaller than one letter
            </li>
            <li>the translation itself is longer</li>
          </ul>
          <p>
            The plot shows how many tokens Article 1 of the Universal Declaration of Human Rights
            takes in five languages with <code>o200k_base</code>, the tokenizer that OpenAI used up
            to GPT-5. The bars at the end do the same for the whole Declaration in 22 languages.
          </p>
          <p>
            For the whole Declaration, Amharic needs {Number(amharic.ratio.openai.toFixed(1))} times
            as many tokens as English. Companies that sell a model by use charge per token, so the
            same text costs that many times as much. The result depends on the tokenizer: with the
            one of Mistral Large 4 it is {amharic.ratio.mistral.toFixed(1)} times. A study of 22
            languages reached the same conclusion with other texts:{" "}
            <a href="https://arxiv.org/abs/2305.13707">Do All Languages Cost the Same?</a>
          </p>
          <p>
            People on a monthly plan do not pay per token, but a longer count can use up their
            limits sooner. OpenAI has not said which tokenizer its newer models use, and Anthropic
            does not publish one for Claude.
          </p>
          <p>
            The Amharic file separates words with an old sign (፡). We replaced it with the spaces
            people type today, which lowers the count. Accents stored as separate characters, as in
            the Vietnamese file, were joined to their letters.
          </p>
        </>
      }
      more={{
        title: "The same text in 22 languages, in tokens",
        description:
          "How many tokens OpenAI's GPT-5 has to read for the whole Universal Declaration of Human Rights.",
        chart: <FullPlot />,
      }}
      source={{
        items: [
          {
            name: "United Nations, via UDHR in XML",
            href: "https://efele.net/udhr/",
            use: "text of the declaration",
          },
          {
            name: "OpenAI, tiktoken",
            href: "https://github.com/openai/tiktoken",
            use: "tokenizer",
          },
          detailed && {
            name: "Mistral AI, Mistral Large 4",
            href: "https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B",
            use: "tokenizer",
          },
        ].filter(Boolean),
        terms: detailed
          ? "We ran each text through the two tokenizers, the programs that cut text into tokens."
          : "We ran each text through OpenAI's tokenizer, the program that cuts text into tokens.",
      }}
      sourceNote={
        <>
          Counted by <code>extractors/access_tokens.py</code>.
        </>
      }
    >
      <SimplePlot />
    </Chart>
  );
}
