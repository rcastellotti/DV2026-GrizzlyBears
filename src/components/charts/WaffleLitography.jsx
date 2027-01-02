import { Chart } from "@/components/Chart";

const companies = [
  { name: "Nikon", percentage: "2.5%", tiles: 3, color: "var(--color-amber)" },
  { name: "Canon", percentage: "3.4%", tiles: 3, color: "var(--color-oxide)" },
  { name: "ASML", percentage: "94.1%", tiles: 94, color: "var(--color-blue)" },
];

const tiles = companies.flatMap(({ name, color, tiles: count }) =>
  Array.from({ length: count }, (_, index) => ({
    key: `${name}-${index}`,
    name,
    color,
  })),
);

export function WaffleLitography({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="wafer-lithography"
      class={className}
      title="Wafer lithography market share: ASML’s dominance"
      description="Estimated share by equipment supplier on 2024."
      figureClass="items-center gap-5"
      captionClass="flex flex-wrap justify-center gap-x-5 gap-y-2"
      caption={
        <>
          {companies.map((company) => (
            <span key={company.name} class="inline-flex items-center gap-2">
              <span class="size-3 rounded-sm" style={{ backgroundColor: company.color }} />
              <span>{company.name}</span>
              <strong class="font-bold text-ink">{company.percentage}</strong>
            </span>
          ))}
        </>
      }
      details={
        <>
          <p>
            The chart represents the value of lithography machines sold in 2024 across the entire lithography market, 
            not only EUV machines, broken down by company.
          </p>
          <p>
            In the 1990s, Japan’s Nikon and Canon were ahead of ASML. The Dutch company overtook them in 2002
            and later became the only maker of EUV machines.
          </p>
          <p>
            ASML’s lead comes from sustained innovation and close cooperation with a global network of suppliers, research centers and chipmakers.
            Japan can buy EUV machines, but Nikon and Canon have not managed to produce them commercially.
          </p>
          <p>
            SMEE is also worth mentioning as part of China’s effort to build lithography machines domestically,
            although it is not included in the chart because comparable sales data are not available.
          </p>
        </>
      }
      source={
        <>
          {" "}
          Takashi Yunogami, EE Times Japan, elaboration on Morgan Stanley Securities data (2024),{" "}
          <a
            href="https://eetimes.itmedia.co.jp/ee/articles/2508/26/news015_3.html"
            target="_blank"
            rel="noreferrer"
          >
            article
          </a>
          .{" "}
        </>
      }
      sourceNote="Each tile represents 1%; values are rounded to whole tiles for display."
    >
      <div class="grid w-full max-w-md grid-cols-10 gap-1">
        {tiles.map((tile) => (
          <span
            key={tile.key}
            class="aspect-square rounded-[2px]"
            style={{ backgroundColor: tile.color }}
          />
        ))}
      </div>
    </Chart>
  );
}
