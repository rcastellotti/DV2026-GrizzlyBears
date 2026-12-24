// The color code of the Access chapter:
// - color says where a company or an institution is from: blues and purples for
//   the United States, reds and oranges for China, green for Europe;
// - in charts of models the symbol says it too: circle, diamond, triangle;
// - each company has its own shade, the same in every chart;
// - everything else is black, grey or beige.
// The three base colors stay apart for readers with color-vision deficiency.
// Shades of a region were picked to be as far apart as possible (OKLab). The
// closest ones belong to companies with a single model, which has its name on it.
export const regionColors = { us: "#1f5fa8", china: "#b3261e", eu: "#4aa564" };
export const regionNames = { us: "American", china: "Chinese", eu: "European" };
export const neutrals = { strong: "#181818", middle: "#96935f", light: "#c4c3b5" };

const polygon = (points) => (r) =>
  `M${points.map(([x, y]) => `${(x * r).toFixed(2)},${(y * r).toFixed(2)}`).join("L")}Z`;
const regionShapes = {
  us: (r) => `M${-r},0A${r},${r} 0 1 1 ${r},0A${r},${r} 0 1 1 ${-r},0Z`,
  china: polygon([
    [0, -1.3],
    [1.3, 0],
    [0, 1.3],
    [-1.3, 0],
  ]),
  eu: polygon([
    [0, -1.3],
    [1.25, 0.9],
    [-1.25, 0.9],
  ]),
};

// `ids` are the names of the company in Epoch's data.
const companies = [
  { name: "OpenAI", region: "us", color: "#131c5e", ids: ["OpenAI"] },
  { name: "Anthropic", region: "us", color: "#0f73dc", ids: ["Anthropic"] },
  {
    name: "Google",
    region: "us",
    color: "#25bfe0",
    ids: ["Google DeepMind", "Google", "Google DeepMind,Google"],
  },
  { name: "Meta", region: "us", color: "#7a2bcb", ids: ["Meta AI"] },
  { name: "Microsoft", region: "us", color: "#3f8f9c", ids: ["Microsoft", "Microsoft Research"] },
  { name: "Amazon", region: "us", color: "#7d8fc4", ids: ["Amazon"] },
  { name: "Nvidia", region: "us", color: "#085d61", ids: ["Nvidia"] },
  { name: "Thinking Machines", region: "us", color: "#a070f5", ids: ["Thinking Machines"] },
  { name: "Reflection", region: "us", color: "#3a3fd0", ids: ["Reflection"] },
  { name: "xAI", region: "us", color: "#60007e", ids: ["xAI"] },
  { name: "DeepSeek", region: "china", color: "#dd2418", ids: ["DeepSeek"] },
  { name: "Alibaba", region: "china", color: "#f3861c", ids: ["Alibaba"] },
  { name: "Moonshot", region: "china", color: "#5c0a1e", ids: ["Moonshot"] },
  { name: "Z.ai", region: "china", color: "#f285aa", ids: ["Z.ai (Zhipu AI)"] },
  { name: "Tencent", region: "china", color: "#94501f", ids: ["Tencent"] },
  { name: "MiniMax", region: "china", color: "#e6b72c", ids: ["MiniMax"] },
  { name: "ByteDance", region: "china", color: "#b5146c", ids: ["ByteDance"] },
  { name: "01.AI", region: "china", color: "#7a4a2a", ids: ["01.AI"] },
  {
    name: "Mistral",
    region: "eu",
    color: regionColors.eu,
    // Epoch lists Mistral 5 as joint work with Nvidia.
    ids: ["Mistral AI", "Mistral AI,Nvidia"],
  },
];
const byId = new Map(companies.flatMap((company) => company.ids.map((id) => [id, company])));

export function companyOf(organization) {
  const company = byId.get(organization);
  if (!company) throw new Error(`No color for ${organization}`);
  return company;
}

// The companies behind these names, in the order of the list above.
export function companiesOf(organizations) {
  const wanted = new Set(organizations.map(companyOf));
  return companies.filter((company) => wanted.has(company));
}

function Mark({ region, color, size = 14, hollow = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-8 -8 16 16"
      class="inline-block shrink-0 align-[-0.15em]"
      aria-hidden="true"
    >
      <path
        d={regionShapes[region](hollow ? 5 : 5.6)}
        fill={hollow ? "var(--color-paper)" : color}
        stroke={hollow ? color : "none"}
        stroke-width="1.75"
      />
    </svg>
  );
}

export function CompanyMark({ organization, hollow }) {
  const { region, color } = companyOf(organization);
  return <Mark region={region} color={color} hollow={hollow} />;
}

// What the symbols and the colors mean, for the top of the chapter.
export function RegionMarks() {
  return Object.entries(regionNames).map(([region, name]) => (
    <span key={region} class="inline-flex items-center gap-1">
      <Mark region={region} color={regionColors[region]} />
      {name}
    </span>
  ));
}

export const regionKey = (regions, names = regionNames) =>
  regions.map((region) => ({ color: regionColors[region], label: names[region] }));

// Draws one symbol per model. `at` gives its position, `describe` its lines of text.
export function drawMarks(parent, models, { at, r, describe, tooltip, focusable, hollow }) {
  const marks = parent
    .append("g")
    .selectAll("g")
    .data(models)
    .join("g")
    .attr("transform", (model) => `translate(${at(model)})`)
    .attr("role", "img")
    .attr("aria-label", (model) => describe(model).join(", "));
  if (focusable) marks.attr("tabindex", 0);
  if (tooltip) {
    marks
      .on("pointerenter focus", (_, model) => tooltip.show(...at(model), describe(model)))
      .on("pointerleave blur", () => tooltip.hide());
  }
  marks
    .append("circle")
    .attr("r", r + 4)
    .attr("fill", "transparent");
  const isHollow = hollow ?? (() => false);
  const colorOf = ({ organization }) => companyOf(organization).color;
  marks
    .append("path")
    .attr("d", (model) => regionShapes[companyOf(model.organization).region](r))
    .attr("fill", (model) => (isHollow(model) ? "var(--color-paper)" : colorOf(model)))
    .attr("stroke", (model) => (isHollow(model) ? colorOf(model) : "var(--color-paper)"))
    .attr("stroke-width", (model) => (isHollow(model) ? 1.75 : 1))
    .attr("paint-order", (model) => (isHollow(model) ? null : "stroke"));
  return marks;
}
