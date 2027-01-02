import { Chart } from "@/components/Chart";
import { WorldMap } from "./WorldMap";

const equipment = "Equipment manufacturing";
const design = "Chip design, EDA and IP";
const masks = "Photomask blanks";

const groupColors = {
  [equipment]: "#7c3aed",
  [design]: "#2563eb",
  [masks]: "#16a34a",
};

const company = (name, city, country, lon, lat, group, url) => ({
  name,
  city,
  country,
  lon,
  lat,
  group,
  url,
});

const companies = [
  company("ASML", "Veldhoven", "Netherlands", 5.4, 51.42, equipment, "https://www.asml.com/"),
  company("Zeiss SMT", "Oberkochen", "Germany", 10.1, 48.78, equipment, "https://www.zeiss.com/semiconductor-manufacturing-technology/home.html"),
  company("Applied Materials", "Santa Clara", "USA", -121.96, 37.35, equipment, "https://www.appliedmaterials.com/"),
  company("Lam Research", "Fremont", "USA", -121.99, 37.55, equipment, "https://www.lamresearch.com/"),
  company("Tokyo Electron", "Tokyo", "Japan", 139.74, 35.67, equipment, "https://www.tel.com/"),
  company("KLA", "Milpitas", "USA", -121.9, 37.43, equipment, "https://www.kla.com/"),
  company("Lasertec", "Yokohama", "Japan", 139.64, 35.45, equipment, "https://www.lasertec.co.jp/en/"),
  company("NVIDIA", "Santa Clara", "USA", -121.97, 37.37, design, "https://www.nvidia.com/"),
  company("Broadcom", "Palo Alto", "USA", -122.14, 37.44, design, "https://www.broadcom.com/"),
  company("Google", "Mountain View", "USA", -122.08, 37.42, design, "https://about.google/"),
  company("AMD", "Santa Clara", "USA", -121.98, 37.38, design, "https://www.amd.com/"),
  company("Synopsys", "Sunnyvale", "USA", -122.04, 37.37, design, "https://www.synopsys.com/"),
  company("Cadence", "San Jose", "USA", -121.89, 37.34, design, "https://www.cadence.com/"),
  company("Arm", "Cambridge", "United Kingdom", 0.12, 52.21, design, "https://www.arm.com/"),
  company("Hoya", "Tokyo", "Japan", 139.7, 35.69, masks, "https://www.hoya.com/en/"),
  company("AGC", "Tokyo", "Japan", 139.76, 35.68, masks, "https://www.agc.com/en/"),
  company("Canon", "Tokyo", "Japan", 139.69, 35.57, equipment, "https://global.canon/en/"),
  company("Nikon", "Tokyo", "Japan", 139.72, 35.6, equipment, "https://www.nikon.com/"),
];

const externalLink = (href, label) => (
  <a href={href} target="_blank" rel="noreferrer">
    {label}
  </a>
);

export function EquipmentDesign({ class: className = "", detailed = false }) {
  return (
    <Chart
      id="equipment-design"
      class={className}
      detailed={detailed}
      title="Semiconductor equipment and chip design companies"
      description="Key companies in semiconductor equipment, chip design and photomask blanks."
      details={
        <>
          <p>
            Equipment manufacturing: These companies build highly specialised machines and components
            required in the next stage of semiconductor production, including lithography, deposition,
            etching, cleaning and inspection equipment.
          </p>
          <p>
            Chip design, EDA and IP: Companies develop chip architectures and circuits using EDA software
            (such as Synopsys and Cadence), licensed IP blocks (such as those provided by Arm) and the
            foundry's process design kit (PDK). Designs are simulated and verified before being sent
            to foundries for manufacturing. Advanced chip design can take more than a year.
          </p>
          <p>
            Photomask blanks: These companies manufacture specialised glass substrates used to produce
            photomasks. Mask manufacturers write and process circuit patterns onto these blanks to create
            the templates used during chip fabrication, with each chip layer requiring its own mask.
          </p>
          <p>
            Key vulnerabilities: The industry is highly concentrated, with ASML being the only supplier of
            EUV lithography systems and the five largest equipment manufacturers accounting for approximately
            80% of global wafer fab equipment revenue in 2025. Chip design is also dominated by a few players,
            with fabless companies outsourcing production to specialised foundries, creating interdependencies
            across the supply chain.
          </p>
        </>
      }
      source={
        <>
          {externalLink(
            "https://counterpointresearch.com/en/insights/WFE-Revenue-Up-12-percentage-YoY-in-2025-Driven-by-Increased-Memory-Advanced-Node-Foundry-Investments",
            "Counterpoint Research – Wafer fab equipment revenue in 2025",
          )}
          {" · "}
          {externalLink(
            "https://arxiv.org/abs/2402.08797",
            "Sastry et al. – Computing Power and the Governance of AI (2024)",
          )}
          {" · "}
          {externalLink(
            "https://www.asml.com/en/products/euv-lithography-systems",
            "ASML – EUV lithography systems",
          )}
          {" · "}
          {externalLink(
            "https://www.lasertec.co.jp/en/ir/individuals",
            "Lasertec – Mask inspection systems",
          )}
          {" · borders: "}
          {externalLink("https://github.com/topojson/world-atlas", "world-atlas")} (Natural Earth,
          1:110m, public domain)
        </>
      }
      sourceNote={
        <>
          {Object.keys(groupColors).map((group) => (
            <p key={group}>
              <span class="text-ink">{group}:</span>{" "}
              {companies
                .filter((c) => c.group === group)
                .map((c, index) => (
                  <span key={c.name}>
                    {index > 0 && " · "}
                    {externalLink(c.url, c.name)}
                  </span>
                ))}
            </p>
          ))}
        </>
      }
    >
      <WorldMap companies={companies} groupColors={groupColors} />
    </Chart>
  );
}