import { CriticalMineralsHeatmap } from "@/components/charts/CriticalMineralsHeatmap";
import { MineralPrices } from "@/components/charts/MineralPrices";
import { WaffleLitography } from "@/components/charts/WaffleLitography";
import { Chapter, Topic } from "@/components/Chapter";

export function SupplyChain() {
  return (
    <Chapter
      number={2}
      title="Supply chain: from mines to lithography"
      current="supply-chain/"
      lede="Every GPU depends on a long and highly concentrated supply chain. This chapter follows the physical inputs: critical minerals, their prices and the machinery needed to turn silicon into chips."
    >
      <Topic title="Mineral extraction and refining">
        <p class="text-sm leading-relaxed text-ink-soft">
          Batteries, power equipment and chip manufacturing all rely on critical minerals whose
          production is often dominated by a single country or region. Refining is even more
          concentrated than mining.
        </p>
        <CriticalMineralsHeatmap class="w-full" />
      </Topic>

      <Topic title="What the minerals cost">
        <p class="text-sm leading-relaxed text-ink-soft">
          Prices show how tight these markets become as demand for electrification and data centers
          grows together.
        </p>
        <MineralPrices class="w-full" />
      </Topic>

      <Topic title="Chip production and lithography">
        <p class="text-sm leading-relaxed text-ink-soft">
          At the top of the chip supply chain sits a near-monopoly in extreme ultraviolet
          lithography, the equipment that prints the most advanced processors.
        </p>
        <WaffleLitography class="w-full" />
      </Topic>
    </Chapter>
  );
}
