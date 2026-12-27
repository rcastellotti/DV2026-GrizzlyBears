import { Chart } from "@/components/Chart";
import dataset from "@/data/language-tokens.json";
import { companyOf } from "./companies";

const { languages } = dataset;
const tokenColor = companyOf("OpenAI").color;
const shown = ["English", "Italian", "Hindi", "Burmese", "Amharic"].map((name) =>
  languages.find(({ language }) => language === name),
);
const langCodes = { English: "en", Italian: "it", Hindi: "hi", Burmese: "my", Amharic: "am" };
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
            AI reads text in small pieces called{" "}
            <a href="https://en.wikipedia.org/wiki/Byte-pair_encoding">tokens</a>, learned from a
            large collection of text. Common languages get long pieces and rare ones get short
            pieces: in Amharic, many are smaller than a letter.
          </p>
          <p>Companies charge per token, so more blocks mean a higher price.</p>
          <p>
            Other companies cut text differently: for the whole Declaration, Amharic needs{" "}
            {Number(amharic.ratio.openai.toFixed(1))} times as many tokens as English with OpenAI,
            but {amharic.ratio.mistral.toFixed(1)} times with Mistral.
          </p>
        </>
      }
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
        ],
        terms:
          "We ran each text through OpenAI's tokenizer, the program that cuts text into tokens.",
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
