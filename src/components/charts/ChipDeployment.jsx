
import { Chart } from "@/components/Chart";
import { WorldMap } from "./WorldMap";

const groupColors = {
  "Server and networking": "#7c3aed",
  "Data centers": "#2563eb",
  "AI model developers": "#d97706",
};

const companies = [
  {
    name: "Quanta (Manufacturing)",
    city: "Taoyuan",
    country: "Taiwan",
    lon: 121.3,
    lat: 25.05,
    group: "Server and networking",
  },
  {
    name: "Wiwynn (Manufacturing)",
    city: "Senai, Johor",
    country: "Malaysia",
    lon: 103.67,
    lat: 1.6,
    group: "Server and networking",
  },
  {
    name: "Wistron (Manufacturing)",
    city: "Hsinchu",
    country: "Taiwan",
    lon: 120.97,
    lat: 24.8,
    group: "Server and networking",
  },
  {
    name: "Inventec (Manufacturing)",
    city: "Brno",
    country: "Czech Republic",
    lon: 16.61,
    lat: 49.2,
    group: "Server and networking",
  },
  {
    name: "Oracle (Data center)",
    city: "Abilene, Texas",
    country: "USA",
    lon: -99.73,
    lat: 32.45,
    group: "Data centers",
  },
  {
    name: "Microsoft (Data center)",
    city: "Boydton, Virginia",
    country: "USA",
    lon: -78.37,
    lat: 36.67,
    group: "Data centers",
  },
  {
    name: "Google (Data center)",
    city: "Council Bluffs, Iowa",
    country: "USA",
    lon: -95.86,
    lat: 41.26,
    group: "Data centers",
  },
  {
    name: "Meta (Data center)",
    city: "Prineville, Oregon",
    country: "USA",
    lon: -120.85,
    lat: 44.3,
    group: "Data centers",
  },
  {
    name: "Equinix (Data center)",
    city: "Ashburn, Virginia",
    country: "USA",
    lon: -77.49,
    lat: 39.04,
    group: "Data centers",
  },
  {
    name: "Digital Realty (Data center)",
    city: "Ashburn, Virginia",
    country: "USA",
    lon: -77.5,
    lat: 39.05,
    group: "Data centers",
  },
  {
    name: "OpenAI (HQ)",
    city: "San Francisco, California",
    country: "USA",
    lon: -122.42,
    lat: 37.77,
    group: "AI model developers",
  },
  {
    name: "Anthropic (HQ)",
    city: "San Francisco, California",
    country: "USA",
    lon: -122.4,
    lat: 37.79,
    group: "AI model developers",
  },
  {
    name: "Google DeepMind (HQ)",
    city: "London",
    country: "United Kingdom",
    lon: -0.126,
    lat: 51.535,
    group: "AI model developers",
  },
  {
    name: "Meta (HQ)",
    city: "Menlo Park, California",
    country: "USA",
    lon: -122.18,
    lat: 37.45,
    group: "AI model developers",
  },
  {
    name: "xAI (HQ)",
    city: "Palo Alto, California",
    country: "USA",
    lon: -122.14,
    lat: 37.44,
    group: "AI model developers",
  },
  {
    name: "Mistral AI (HQ)",
    city: "Paris",
    country: "France",
    lon: 2.35,
    lat: 48.86,
    group: "AI model developers",
  },
  {
    name: "DeepSeek (HQ)",
    city: "Hangzhou",
    country: "China",
    lon: 120.16,
    lat: 30.27,
    group: "AI model developers",
  },
];

export function ChipDeployment({
  class: className = "",
  detailed = false,
}) {
  return (
    <Chart
      id="chip-deployment"
      class={className}
      detailed={detailed}
      title="Chip deployment and AI computing"
      description="Selected server manufacturing sites, data center campuses and headquarters of AI model developers."
      details={
        <>
          <p>
            Server and networking: These companies assemble servers and racks by integrating
            processors, memory, storage, networking components and power systems. High-speed
            networks connect servers to operate as large computing systems.
          </p>

          <p>
            Data centers: These facilities host, power and cool thousands of servers.
            Electrical infrastructure, cooling systems and network connections allow them
            to operate continuously and make computing capacity available to customers.
          </p>

          <p>
            AI model developers: These companies develop and train AI models using
            large-scale computing infrastructure. Training requires substantial resources
            to adjust model parameters, while inference uses trained models to respond
            to user requests.
          </p>

          <p>
            Key vulnerabilities: AI computing depends on a geographically concentrated
            network of server manufacturers, data center operators and infrastructure
            suppliers. Expanding AI workloads drives demand for electricity, grid
            connections, transformers and cooling equipment; constraints in any of
            these can limit new computing capacity.
          </p>
        </>
      }

      source={
        <>
          <a
            href="https://www.moea.gov.tw/Mns/main/content/wHandEditorFile.ashx?file_id=15507"
            target="_blank"
            rel="noreferrer"
          >
            Taiwan Ministry of Economic Affairs – ICT Hardware Industry
          </a>
          {" · "}
          <a
            href="https://www.oracle.com/news/announcement/blog/oracle-ai-infrastructure-in-2026-and-our-commitment-to-local-communities-2026-01-26/"
            target="_blank"
            rel="noreferrer"
          >
            Oracle – AI infrastructure in 2026
          </a>
          {" · "}
          <a
            href="https://www.datacenters.google/locations/"
            target="_blank"
            rel="noreferrer"
          >
            Google – Data center locations
          </a>
          {" · borders: "}
          <a
            href="https://github.com/topojson/world-atlas"
            target="_blank"
            rel="noreferrer"
          >
            world-atlas
          </a>{" "}
          (Natural Earth, 1:110m, public domain)
        </>
      }

      sourceNote={
        <>
          <p>
            Server and networking:{" "}
            <a href="https://www.quantatw.com/Quanta/english/esg/ESG2025/Quanta_ESG_EN_2025.pdf" target="_blank" rel="noreferrer">Quanta – Manufacturing locations</a>{" · "}
            <a href="https://www.wiwynn.com/news/wiwynn-unveils-milestone-server-plant-in-johor-malaysia-initiates-rack-integration-for-hyperscale-data-centers" target="_blank" rel="noreferrer">Wiwynn – Johor server plant</a>{" · "}
            <a href="https://www.wistron.com/en/" target="_blank" rel="noreferrer">Wistron – Official website</a>{" · "}
            <a href="https://www.inventec.com/en/" target="_blank" rel="noreferrer">Inventec – Official website</a>
          </p>

          <p>
            Data centers:{" "}
            <a href="https://www.oracle.com/data-centers/abilene/" target="_blank" rel="noreferrer">Oracle – Abilene data center</a>{" · "}
            <a href="https://www.deq.virginia.gov/home/showpublisheddocument/23469/638499721368730000" target="_blank" rel="noreferrer">Microsoft – Boydton data center</a>{" · "}
            <a href="https://www.datacenters.google/locations/iowa/" target="_blank" rel="noreferrer">Google – Iowa data centers</a>{" · "}
            <a href="https://datacenters.atmeta.com/prineville-15-years-of-investment/" target="_blank" rel="noreferrer">Meta – Prineville data center</a>{" · "}
            <a href="https://www.equinix.com/data-centers/americas-colocation/united-states-colocation/washington-dc-data-centers/dc11" target="_blank" rel="noreferrer">Equinix – Ashburn DC11</a>{" · "}
            <a href="https://www.digitalrealty.com/data-centers/americas/northern-virginia" target="_blank" rel="noreferrer">Digital Realty – Northern Virginia</a>
          </p>

          <p>
            AI model developers:{" "}
            <a href="https://openai.com/" target="_blank" rel="noreferrer">OpenAI</a>{" · "}
            <a href="https://www.anthropic.com/" target="_blank" rel="noreferrer">Anthropic</a>{" · "}
            <a href="https://deepmind.google/" target="_blank" rel="noreferrer">Google DeepMind</a>{" · "}
            <a href="https://about.fb.com/" target="_blank" rel="noreferrer">Meta</a>{" · "}
            <a href="https://x.ai/" target="_blank" rel="noreferrer">xAI</a>{" · "}
            <a href="https://mistral.ai/" target="_blank" rel="noreferrer">Mistral AI</a>{" · "}
            <a href="https://www.deepseek.com/" target="_blank" rel="noreferrer">DeepSeek</a>
          </p>

          <p>
            Map locations: Server manufacturing plants and data center campuses are represented by selected facilities, 
            while AI model developers are represented by their headquarters (HQ). These headquarters do not necessarily 
            indicate where models are trained or hosted.
          </p>
        </>
      }
    >
      <WorldMap companies={companies} groupColors={groupColors} />
    </Chart>
  );
}
