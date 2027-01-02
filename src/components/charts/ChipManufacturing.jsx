import { Chart } from "@/components/Chart";
import { WorldMap } from "./WorldMap";

const wafer = "Wafer fabrication";
const hbm = "HBM memory";
const packaging = "Packaging and testing";
const substrates = "Substrate manufacturing";
const multi = "Multiple stages";

const groupColors = {
  [wafer]: "#7c3aed",
  [hbm]: "#2563eb",
  [packaging]: "#d97706",
  [substrates]: "#16a34a",
  [multi]: "#e11d48",
};

const company = (name, city, country, lon, lat, group) => ({
  name,
  city,
  country,
  lon,
  lat,
  group,
});

// One representative production site per company; coordinates are approximate.
const companies = [
  company("TSMC (Wafer fab + Packaging)", "Hsinchu", "Taiwan", 120.97, 24.8, multi),
  company("Samsung (Foundry + HBM)", "Pyeongtaek", "South Korea", 127.05, 37.03, multi),
  company("Intel (Foundry)", "Chandler, Arizona", "USA", -111.88, 33.25, wafer),
  company("SMIC", "Shanghai", "China", 121.47, 31.23, wafer),
  company("GlobalFoundries", "Malta, New York", "USA", -73.79, 42.98, wafer),
  company("SK hynix", "Icheon", "South Korea", 127.44, 37.27, hbm),
  company("Micron", "Taichung", "Taiwan", 120.63, 24.18, hbm),
  company("CXMT", "Hefei", "China", 117.23, 31.82, hbm),
  company("ASE", "Kaohsiung", "Taiwan", 120.3, 22.63, packaging),
  company("Amkor", "Gwangju", "South Korea", 126.85, 35.16, packaging),
  company("JCET", "Jiangyin", "China", 120.28, 31.91, packaging),
  company("Ibiden", "Ogaki", "Japan", 136.62, 35.36, substrates),
  company("Unimicron", "Guishan, Taoyuan", "Taiwan", 121.3, 25.05, substrates),
  company("Shinko Electric", "Nagano", "Japan", 138.18, 36.65, substrates),
  company("AT&S", "Kulim", "Malaysia", 100.56, 5.43, substrates),
  company("Kinsus", "Xinwu, Taoyuan", "Taiwan", 121.08, 24.97, substrates),
];

const externalLink = (href, label) => (
  <a href={href} target="_blank" rel="noreferrer">
    {label}
  </a>
);

const sites = {
  "Wafer fabrication": [
    ["https://www.tsmc.com/english/aboutTSMC/TSMC_Fabs", "TSMC – Fab locations"],
    ["https://semiconductor.samsung.com/about-us/global-network/", "Samsung – Global sites"],
    ["https://www.intel.com/content/www/us/en/corporate-responsibility/intel-in-arizona.html", "Intel – Arizona"],
    ["https://www.sse.com.cn/star/en/marketdata/snapshot/c/5481443.shtml", "SMIC – Profile"],
    ["https://gf.com/manufacturing/malta/", "GlobalFoundries – Malta"],
  ],
  "HBM memory": [
    ["https://news.skhynix.com/semiconductor-101-sk-hynix-on-where-chips-are-made-and-used/", "SK hynix – Where chips are made"],
    ["https://semiconductor.samsung.com/about-us/global-network/", "Samsung – Global sites"],
    ["https://english.taichung.gov.tw/3405998/post", "Micron – Taichung HBM facility"],
    ["https://en.wikipedia.org/wiki/ChangXin_Memory_Technologies", "CXMT – Overview (Wikipedia)"],
  ],
  "Packaging and testing": [
    ["https://www.tsmc.com/english/aboutTSMC/TSMC_Fabs", "TSMC – Fab locations"],
    ["https://ase.aseglobal.com/about-ase/manufacturing-facilities/", "ASE – Facilities"],
    ["https://amkor.com/blog/amkor-breaks-ground-on-expansion-in-gwangju/", "Amkor – Gwangju"],
    ["https://en.wikipedia.org/wiki/JCET_(company)", "JCET – Overview (Wikipedia)"],
  ],
  "Substrate manufacturing": [
    ["https://www.ibiden.com/company/profile/globalization-japan-ibiden/ogaki/", "Ibiden – Ogaki Plant"],
    ["https://www.unimicron.com/", "Unimicron"],
    ["https://www.shinko.co.jp/english/sustainability/docs/ISO9001_2605_E.pdf", "Shinko – Sites"],
    ["https://ats.net/en/company/ats-worldwide/", "AT&S – Production locations"],
    ["https://www.linkedin.com/company/kinsus-interconnect-technology-corp.", "Kinsus – LinkedIn"],
  ],
};

export function ChipManufacturing({ class: className = "", detailed = false }) {
  return (
    <Chart
      id="chip-manufacturing"
      class={className}
      detailed={detailed}
      title="Chip manufacturing, packaging and testing"
      description="One representative production site per company for chip fabrication, HBM memory, packaging, testing and substrates."
      details={
        <>
          <p>
            Wafer fabrication: Fabs manufacture integrated circuits on silicon wafers
            in cleanrooms through successive deposition, lithography and etching steps.
            Each finished wafer holds many chips (dies), still joined together.
          </p>
          <p>
            HBM memory: Manufacturers stack DRAM dies vertically and connect them with
            through-silicon vias (TSVs) to make high-bandwidth memory for AI accelerators.
          </p>
          <p>
            Packaging and testing: Wafers are tested and diced into individual dies, which are
            assembled into packages and tested again. Advanced methods, such as TSMC’s CoWoS,
            place processors and HBM side by side on an interposer.
          </p>
          <p>
            Substrate manufacturing: Suppliers make the multilayer substrates, often using ABF
            insulating film, that support the dies and connect them to the main circuit board.
          </p>
          <p>
            Multiple stages: TSMC combines wafer fabrication and advanced packaging, while
            Samsung makes both foundry chips and HBM.
          </p>
          <p>
            Key vulnerabilities: Leading-edge fabrication and advanced packaging are concentrated
            in Taiwan, and CoWoS (Chip-on-Wafer-on-Substrate) capacity has been a major bottleneck for AI chips.
            HBM is supplied mainly by SK hynix, Samsung and Micron, while China’s CXMT is only beginning
            to produce it. SMIC, China’s leading foundry, has no access to EUV lithography.
          </p>
        </>
      }
      source={
        <>
          {externalLink(
            "https://www.oecd.org/content/dam/oecd/en/publications/reports/2025/06/mapping-the-semiconductor-value-chain_5ba52971/4154cdbf-en.pdf",
            "OECD – Mapping the Semiconductor Value Chain (2025)",
          )}
          {" · "}
          {externalLink(
            "https://news.sbs.co.kr/english/article.do?news_id=N1008881713",
            "SBS News – CXMT and HBM3E (2026)",
          )}
          {" · borders: "}
          {externalLink("https://github.com/topojson/world-atlas", "world-atlas")} (Natural Earth,
          1:110m, public domain)
        </>
      }
      sourceNote={
        <>
          <p>
            Locations are based on company facility pages and documents. Map coordinates are
            approximate, not surveyed positions of individual buildings.
          </p>
          {Object.entries(sites).map(([stage, links]) => (
            <p key={stage}>
              <span class="text-ink">{stage}:</span>{" "}
              {links.map(([href, label], index) => (
                <span key={label}>
                  {index > 0 && " · "}
                  {externalLink(href, label)}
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