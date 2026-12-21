import { BarChart } from "./BarChart";
import dataset from "@/data/datacenter-development.json";

const formatBillions = (value) => `$${value}B`;

export function DatacenterDevelopment({ class: className = "", detailed = false }) {
  return (
    <BarChart
      detailed={detailed}
      id="datacenter-development"
      class={className}
      title="Data centers under construction"
      description="US private data center construction spending, 2019–2026 (USD billions)."
      data={dataset.series}
      categoryKey="year"
      valueKey="amountUsdBillions"
      valueFormat={formatBillions}
      colorFor={(datum) => (Number(datum.year) >= 2023 ? "var(--color-oxide)" : "var(--color-blue)")}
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
