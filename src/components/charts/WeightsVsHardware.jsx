import { useEffect, useRef } from "preact/hooks";
import { axisBottom, axisLeft, scaleLinear, scaleLog, select } from "d3";
import { CcBy } from "@/components/DataSource";
import { Chart } from "@/components/Chart";
import dataset from "@/data/weights-vs-hardware.json";
import { formatDay, usePlotWidth } from "./access";
import { CompanyMark, companyOf, drawMarks } from "./companies";
import { AbilityScore } from "./AbilityScore";
import { CompanyFilter, useCompanies } from "./Filters";
import { pointTooltip } from "./pointTooltip";
import { Waffle } from "./Waffle";

const { models, steam } = dataset;

const modelNamed = (name) => models.find(({ model }) => model === name);
const pcsWith = (gb) =>
  Math.round(steam.bins.filter((bin) => bin.gb >= gb).reduce((sum, bin) => sum + bin.share, 0));
const examples = [
  { ...modelNamed("Muse Glimmer 1.5"), kind: "Best small free model" },
  { ...modelNamed("Kimi K3.1 Pro"), kind: "Best free model" },
].map((model) => ({ ...model, pcs: pcsWith(model.memoryGb) }));

// The quadrants. GPT-5 is fixed at 150 on the index, and no card in the survey
// has more memory than the last class.
const powerfulFrom = 150;
const largestCard = steam.bins.at(-1).gb;
const isPowerful = ({ eci }) => eci >= powerfulFrom;
const isEfficient = ({ memoryGb }) => memoryGb <= largestCard;
const quadrants = [
  { words: ["Powerful", "and efficient"], powerful: true, efficient: true },
  { words: ["Powerful", "and heavy"], powerful: true, efficient: false },
  { words: ["Simple", "and efficient"], powerful: false, efficient: true },
  { words: ["Simple", "and heavy"], powerful: false, efficient: false },
];
const countIn = ({ powerful, efficient }, shown) =>
  shown.filter((model) => isPowerful(model) === powerful && isEfficient(model) === efficient)
    .length;

const height = 500;
const shortName = (name) => name.replace(" Preview", "");
const formatMemory = (gb) => `${Math.round(gb).toLocaleString("en-US")} GB`;
const labels = new Map([
  ["Muse Glimmer 1.5", { dx: 8, dy: -10, anchor: "end", always: true }],
  ["Inkling 2 Mini", { dx: -11, dy: 4, anchor: "end" }],
  ["Qwen 3.8 27B", { dx: 4, dy: -12, anchor: "end" }],
  ["Qwen4-35B-A3B", { dx: 9, dy: -27, anchor: "end" }],
  ["Gemma 4 31B IT", { dx: -11, dy: 4, anchor: "end" }],
  ["Qwen3.5-9B", { dx: 11, dy: 4, anchor: "start", always: true }],
  ["Kimi K3.1 Pro", { dx: 8, dy: -10, anchor: "end", always: true }],
  ["Tencent Hy4", { dx: 0, dy: -10, anchor: "start" }],
  ["Mistral 5 Flash Preview", { dx: 6, dy: -10, anchor: "end" }],
  ["Amazon Ergo", { dx: 10, dy: 4, anchor: "start" }],
  ["Beam 1.0", { dx: 0, dy: -11, anchor: "middle" }],
  ["Nemotron 3 Ultra", { dx: 18, dy: 20, anchor: "end" }],
  ["Mistral 5 Nano Preview", { dx: 0, dy: -10, anchor: "middle" }],
  ["Mistral Medium 3.5", { dx: 11, dy: 4, anchor: "start", always: true }],
]);
// These two have almost the same score and memory, so they are drawn side by side.
const nudges = new Map([
  ["Inkling 2 Mini", -7],
  ["Qwen 3.8 27B", 7],
]);
const describe = (model) => {
  const pcs = pcsWith(model.memoryGb);
  return [
    shortName(model.model),
    `${model.organization.replace(",", " and ")}, ${formatDay(model.date)}`,
    `Ability score ${Math.round(model.eci)}, needs ${formatMemory(model.memoryGb)}`,
    pcs > 0 ? `Fits on ${pcs} in 100 gaming PCs` : "Too big for the gaming PCs in the survey",
  ];
};

function QuadrantPlot({ shown }) {
  const [plot, width] = usePlotWidth();
  const viewport = useRef(null);

  useEffect(() => {
    if (width <= 80) return;

    const svg = select(plot.current);
    const wide = width >= 620;
    const left = 36;
    const right = width - 8;
    const top = 26;
    const bottom = height - 46;
    // Every step to the right is four times the memory: the models go from 5 GB
    // to 1,400 GB, and an even axis would pile up all the small ones.
    const x = scaleLog([3, 2000], [left, right]).base(2);
    const y = scaleLinear([135, 166], [bottom, top]);
    const middleX = x(largestCard);
    const middleY = y(powerfulFrom);
    svg.attr("viewBox", `0 0 ${width} ${height}`);

    quadrants.forEach(({ words, powerful, efficient }) => {
      const count = countIn({ powerful, efficient }, shown);
      const total = `${count} ${count === 1 ? "model" : "models"}`;
      const x0 = efficient ? left : middleX;
      const x1 = efficient ? middleX : right;
      const y0 = powerful ? top : middleY;
      const y1 = powerful ? middleY : bottom;
      svg
        .append("rect")
        .attr("x", x0)
        .attr("y", y0)
        .attr("width", x1 - x0)
        .attr("height", y1 - y0)
        .attr("fill", "var(--color-beige)")
        .attr("fill-opacity", powerful && efficient ? 0.4 : 0.1);
      const lines = wide ? [words.join(" "), total] : [...words, total];
      const title = svg
        .append("text")
        .attr("x", x0 + 10)
        .attr("y", powerful ? y0 + 20 : y1 - 10 - (lines.length - 1) * 16)
        .attr("fill", "currentColor")
        .attr("font-size", wide ? 15 : 13);
      title
        .selectAll("tspan")
        .data(lines)
        .join("tspan")
        .attr("x", x0 + 10)
        .attr("dy", (_, index) => (index ? 16 : 0))
        .attr("font-weight", (_, index) => (index < lines.length - 1 ? 700 : 400))
        .attr("font-size", (_, index) => (index < lines.length - 1 ? null : 12))
        .text((text) => text);
    });

    svg
      .append("g")
      .attr("transform", `translate(${left},0)`)
      .call(axisLeft(y).tickValues([140, 150, 160]).tickSize(0).tickPadding(6))
      .call((axis) => axis.select(".domain").remove());
    svg
      .append("g")
      .attr("transform", `translate(0,${bottom})`)
      .call(
        axisBottom(x)
          .tickValues([4, 16, 64, 256, 1024])
          .tickFormat((gb) => (gb === 1024 ? "1,000 GB" : `${gb} GB`))
          .tickSizeOuter(0),
      );
    const note = (text, atX, atY, anchor = "start") =>
      svg
        .append("text")
        .attr("x", atX)
        .attr("y", atY)
        .attr("text-anchor", anchor)
        .attr("fill", "currentColor")
        .attr("font-size", 12)
        .text(text);
    note("Ability score (many benchmarks combined)", left, 14);
    note(
      wide
        ? "Graphics memory the model needs (each mark is 4 times the one before)"
        : "Graphics memory needed (each mark is 4 times more)",
      (left + right) / 2,
      height - 6,
      "middle",
    );

    [
      [middleX, middleX, top, bottom],
      [left, right, middleY, middleY],
    ].forEach(([x1, x2, y1, y2]) =>
      svg
        .append("line")
        .attr("x1", x1)
        .attr("x2", x2)
        .attr("y1", y1)
        .attr("y2", y2)
        .attr("stroke", "currentColor")
        .attr("stroke-width", 1.25),
    );

    const tooltip = pointTooltip(svg, viewport.current, height);
    const dots = drawMarks(svg, shown, {
      at: ({ model, memoryGb, eci }) => [x(memoryGb) + (nudges.get(model) ?? 0), y(eci)],
      r: wide ? 7 : 5.5,
      describe,
      tooltip,
      focusable: true,
    });
    dots
      .filter(({ model }) => labels.has(model) && (wide || labels.get(model).always))
      .append("text")
      .attr("x", ({ model }) => labels.get(model).dx)
      .attr("y", ({ model }) => labels.get(model).dy)
      .attr("text-anchor", ({ model }) => labels.get(model).anchor)
      .attr("fill", "currentColor")
      .attr("font-size", 11)
      .text(({ model }) => shortName(model));

    return () => svg.selectAll("*").remove();
  }, [width, shown]);

  return (
    <div ref={viewport} class="min-w-0">
      <svg ref={plot} class="block w-full" height={height} />
    </div>
  );
}

function FullPlot() {
  const companies = useCompanies(models);
  const shown = models.filter(companies.isOn);
  return (
    <>
      <QuadrantPlot shown={shown} />
      <CompanyFilter companies={companies} drawn={shown} />
    </>
  );
}

function SimplePlot() {
  return (
    <div class="grid grid-cols-2 gap-x-5 py-2 sm:gap-x-10">
      {examples.map(({ model, organization, kind, memoryGb, pcs }) => (
        <div key={model} class="flex flex-col gap-2">
          <p class="flex-1 text-sm">
            <span class="block">{kind}</span>
            <span class="block font-bold text-ink">
              <CompanyMark organization={organization} /> {model}
            </span>
            Needs {memoryGb.toLocaleString("en-US")} GB of graphics memory
          </p>
          <Waffle
            label={`${pcs} of 100 gaming PCs have enough memory`}
            parts={[{ count: pcs, color: companyOf(organization).color }]}
          />
          <p class="text-lg font-bold text-ink">{pcs} in 100 gaming PCs</p>
        </div>
      ))}
    </div>
  );
}

export function WeightsVsHardware({ class: className = "", detailed = false }) {
  return (
    <Chart
      detailed={detailed}
      id="weights-vs-hardware"
      class={className}
      title="Few gaming PCs can run the best free AI"
      description="Each square is one gaming PC out of 100. Colored squares have enough graphics memory for the model. November 2026."
      details={
        <>
          <p>
            The weights of a model are the numbers it learned in training. To run a model on your
            own computer, its weights have to fit in the memory of the graphics card.
          </p>
          <AbilityScore />
          <p>
            The plot shows how many gaming PCs out of 100 have enough graphics memory for two
            models: the best of the small free ones, and the best free one. The PCs are those in
            Valve's survey of Steam users.
          </p>
          <p>
            The chart at the end has all the free models of 2026, by the memory they need and by
            their score. The vertical line is at {largestCard} GB, the most graphics memory in the
            survey. The horizontal line is at {powerfulFrom}, the score of GPT-5.
          </p>
          <p>
            Only {countIn(quadrants[0], models)} of {models.length} models are both powerful and
            efficient. Scores have a margin of error of about 2 to 3 points, and three of the four
            are within one point of the line, so they could fall on either side of it. The best paid
            model scores {Math.round(dataset.bestPublic.eci)}.
          </p>
          <p>
            Memory is the number of parameters times half a byte. Storing each parameter in 4 bits
            is a common{" "}
            <a href="https://huggingface.co/docs/optimum/concept_guides/quantization">
              quantization
            </a>{" "}
            level for running models at home, and Epoch assumes it too. It is a lower bound: the
            context a model is working on needs memory on top of the weights. As published by
            Moonshot, Kimi K3.1 Pro takes 1.56 TB, against 1.4 TB here.
          </p>
          <p>
            Steam users are people who play games on a PC, so they own better graphics cards than
            the average household. Another {steam.otherShare}% of them fall in Valve's "Other"
            memory class, with no size given, and are not counted. The survey is voluntary and Valve
            does not publish its sample size.
          </p>
        </>
      }
      more={{
        title: `Only ${countIn(quadrants[0], models)} of ${models.length} free models are powerful and efficient`,
        description: `Each mark is a free model released in 2026, in the color of the company that made it. Efficient means that it fits in ${largestCard} GB, the most graphics memory in a survey of gaming PCs. Powerful means that it scores at least ${powerfulFrom}, like GPT-5 in August 2025.`,
        chart: <FullPlot />,
      }}
      source={{
        items: [
          {
            name: "Epoch AI, AI models",
            href: "https://epoch.ai/data/ai-models",
            use: "scores and parameters",
          },
          {
            name: "Valve, Steam Hardware Survey",
            href: "https://store.steampowered.com/hwsurvey/",
            use: "November 2026",
          },
          {
            name: "NVIDIA, DGX H100 server",
            href: "https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html",
            use: "memory of an AI server",
          },
        ],
        terms: (
          <>
            Epoch AI data: <CcBy />.
          </>
        ),
      }}
      sourceNote={
        <>
          Extracted from <code>data/access</code> by <code>extractors/access.py</code>. Compressed
          re-releases of a model already shown are left out. Inkling 2 Mini and Qwen 3.8 27B would
          overlap, so they are drawn side by side.
        </>
      }
    >
      <SimplePlot />
    </Chart>
  );
}
