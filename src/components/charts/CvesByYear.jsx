import { BarChart } from "./BarChart";
import dataset from "@/data/cves-by-year.json";

const formatCount = new Intl.NumberFormat("en-US").format;
const axisCount = new Intl.NumberFormat("en-US", { notation: "compact" }).format;
const releaseMarker = { category: "2023", label: "ChatGPT first release" };

export function CvesByYear({ class: className = "", detailed = false }) {
  return (
    <BarChart
      detailed={detailed}
      id="cves-by-year"
      class={className}
      title="Non-rejected CVEs published per year"
      description="Number of non-rejected Common Vulnerabilities and Exposures published each year, 1988–2026."
      data={dataset.series}
      categoryKey="year"
      valueKey="count"
      valueFormat={formatCount}
      tickFormat={axisCount}
      colorFor={(datum) =>
        Number(datum.year) >= 2023 ? "var(--color-oxide)" : "var(--color-blue)"
      }
      marker={releaseMarker}
      captionClass="flex flex-wrap justify-center gap-x-4 gap-y-1"
      caption={
        <>
          <span class="inline-flex items-center gap-1.5">
            <span class="size-2.5 rounded-xs" style={{ backgroundColor: "var(--color-blue)" }} />
            Before 2023
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="size-2.5 rounded-xs" style={{ backgroundColor: "var(--color-oxide)" }} />
            From 2023
          </span>
        </>
      }
      source="CVE Program"
      sourceNote={dataset.note}
      details={
        <>
          <p>
            A CVE is a publicly disclosed vulnerability in software or hardware. Publishing volume
            is shaped by how many organisations act as CVE Numbering Authorities, so growth in the
            count is not the same thing as growth in vulnerabilities.
          </p>
          <p>
            The chart should be read alongside AI-driven security research and the rise of agentic
            systems that can discover and exploit software flaws.
          </p>
        </>
      }
    />
  );
}
