import { BarChart } from "./BarChart";
import dataset from "@/data/bond-issuance.json";

const formatBillions = (value) => `$${value}B`;

export function BondIssuance({ class: className = "", detailed = false }) {
  return (
    <BarChart
      detailed={detailed}
      id="bond-issuance"
      class={className}
      title="Hyperscalers turn to bond markets"
      description="Annual bond issuance by major hyperscalers (USD billions)."
      data={dataset.series}
      categoryKey="year"
      valueKey="amountUsdBillions"
      valueFormat={formatBillions}
      colorFor={(datum) => (Number(datum.year) >= 2024 ? "var(--color-amber)" : "var(--color-blue)")}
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
