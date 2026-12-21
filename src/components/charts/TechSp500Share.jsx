import { BarChart } from "./BarChart";
import dataset from "@/data/tech-sp500-share.json";

const formatShare = (value) => `${value.toFixed(0)}%`;

export function TechSp500Share({ class: className = "", detailed = false }) {
  return (
    <BarChart
      detailed={detailed}
      id="tech-sp500-share"
      class={className}
      title="Technology’s share of the S&P 500"
      description="Share of S&P 500 market capitalization held by technology companies, before and after ChatGPT."
      data={dataset.series}
      categoryKey="period"
      valueKey="share"
      valueFormat={formatShare}
      colorFor={(_, index) => (index === 0 ? "var(--color-blue)" : "var(--color-amber)")}
      caption={
        <span class="text-graphite">
          Placeholder values — illustrative only, to be replaced with sourced data.
        </span>
      }
      source="Illustrative placeholder data"
      sourceNote={dataset.note}
    />
  );
}
