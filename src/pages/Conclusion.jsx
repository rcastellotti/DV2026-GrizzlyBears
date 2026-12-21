import { CvesByYear } from "@/components/charts/CvesByYear";
import { CdsSpreads } from "@/components/charts/CdsSpreads";
import { TechSp500Share } from "@/components/charts/TechSp500Share";
import { ConsumerPrices } from "@/components/charts/ConsumerPrices";
import { Chapter, Topic } from "@/components/Chapter";

export function Conclusion() {
  return (
    <Chapter
      number={4}
      title="Conclusion: impact on the real world"
      current="conclusion/"
      lede="The build-out does not stay inside the data center. It shows up in security, in credit markets and in the prices consumers pay. This chapter looks at the consequences and asks whether this is a bubble."
    >
      <Topic title="Security: the CVE flood">
        <p class="text-sm leading-relaxed text-ink-soft">
          As more software is written, tested and attacked with AI assistance, vulnerability
          disclosures have accelerated. The number of non-rejected CVEs published each year is one
          way to see the pressure on software security.
        </p>
        <CvesByYear class="w-full" />
      </Topic>

      <Topic title="Credit markets: are we in a bubble?">
        <p class="text-sm leading-relaxed text-ink-soft">
          Credit default swap spreads show what investors are willing to pay to insure against
          default. Rising spreads for AI-adjacent companies suggest growing nervousness about the
          debt behind the boom.
        </p>
        <CdsSpreads class="w-full" />
      </Topic>

      <Topic title="Concentration in the S&P 500">
        <p class="text-sm leading-relaxed text-ink-soft">
          The boom has also changed the composition of the US stock market. Technology companies now
          account for a larger share of the S&P 500 than they did before ChatGPT.
        </p>
        <TechSp500Share class="w-full" />
      </Topic>

      <Topic title="Impact on consumer prices">
        <p class="text-sm leading-relaxed text-ink-soft">
          The same chips and memory that data centers need are also sold to consumers. Competition
          for supply can push GPU and DRAM prices higher for everyone else.
        </p>
        <ConsumerPrices class="w-full" />
      </Topic>

      <figure class="space-y-3">
        <img
          class="w-full border border-ink/25"
          src="https://static.wixstatic.com/media/272e08_41a912588242430fb0befaa09a353fef~mv2.jpeg/v1/fill/w_650,h_366,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/272e08_41a912588242430fb0befaa09a353fef~mv2.jpeg"
          alt="In loving memory of Warren Buffett"
          loading="lazy"
        />
        <figcaption class="text-sm leading-relaxed text-ink-soft">
          In loving memory of Warren Buffett, who passed away while we were still trying to
          understand the financials, and who reminded the world that{" "}
          <a
            href="https://www.berkshirehathaway.com/letters/2008ltr.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            price is what you pay and value is what you get
          </a>
          , and that{" "}
          <a
            href="https://www.berkshirehathaway.com/letters/2002pdf.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            derivatives are financial weapons of mass destruction
          </a>
          .
        </figcaption>
      </figure>
    </Chapter>
  );
}
