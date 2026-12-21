import { CvesByYear } from "@/components/charts/CvesByYear";
import { CdsSpreads } from "@/components/charts/CdsSpreads";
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

      <Topic title="Impact on consumer prices">
        <p class="text-sm leading-relaxed text-ink-soft">
          The same chips and memory that data centers need are also sold to consumers. Competition
          for supply can push GPU and DRAM prices higher for everyone else.
        </p>
        <ConsumerPrices class="w-full" />
      </Topic>
    </Chapter>
  );
}
