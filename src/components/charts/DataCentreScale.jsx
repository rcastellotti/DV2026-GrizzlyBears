import { useEffect, useId, useMemo, useRef, useState } from "preact/hooks";
import { Chart } from "@/components/Chart";
import { usePower } from "@/components/PowerProvider";
import { useChartWidth } from "@/lib/useChartWidth";
import { prefersReducedMotion } from "@/lib/power";

const IEA_REPORT = "https://www.iea.org/reports/energy-and-ai";
const IEA_KEY_QUESTIONS = "https://www.iea.org/reports/key-questions-on-energy-and-ai";
const EMBER_DATA = "https://ember-energy.org/data/yearly-electricity-data/";

const TT = {
  head: "tt-head mb-[7px] flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5",
  name: "tt-name min-w-0 font-mono text-[13px] leading-[1.25] font-bold tracking-[-0.01em] text-ink",
  tag: "tt-cont inline-flex flex-none items-center gap-[5px] text-[10px] whitespace-nowrap text-graphite",
  grid: "tt-grid grid grid-cols-2 gap-2 border-y border-ink/15 py-[7px]",
  cellLabel:
    "tt-cell-label mb-0.5 block text-[9px] font-bold tracking-[0.08em] text-graphite uppercase",
  cellVal:
    "tt-cell-val block font-mono text-[13px] leading-[1.2] font-bold whitespace-nowrap tabular-nums",
  unit: "ml-0.5 font-sans text-[9.5px] font-medium text-graphite",
  foot: "tt-foot text-[10.5px] leading-[1.5] text-graphite [&_b]:font-bold [&_b]:text-ink",
};

function statTip({ title, tag, l1, v1, l2, v2, body, tone = "text-amber-dark" }) {
  return `
    <div class="${TT.head}">
      <span class="${TT.name}">${title}</span>
      <span class="${TT.tag}">${tag}</span>
    </div>
    <div class="${TT.grid}">
      <div>
        <span class="${TT.cellLabel}">${l1}</span>
        <span class="${TT.cellVal} ${tone}">${v1}</span>
      </div>
      <div>
        <span class="${TT.cellLabel}">${l2}</span>
        <span class="${TT.cellVal}">${v2}</span>
      </div>
    </div>
    <div class="${TT.foot} mt-[7px]">${body}</div>`;
}

/* 2025 snapshot for the nested proportional squares (TWh) */
const SCALE = {
  world: 31985, // Ember, Yearly Electricity Data: 2025 world demand (31,984.5 TWh)
  dataCentres: 485, // IEA (2026), Key questions on energy and AI, Table A.4
  ai: 155, // IEA (2026), Key questions on energy and AI, Figure 1.5
  otherDc: 330, // residual conventional data centres, IEA (2026), Figure 1.5
  oneAi: 0.876, // 100 MW × 8,760 h = 876 GWh (derived full-output example)
};
const SHARE = {
  dcWorld: ((SCALE.dataCentres / SCALE.world) * 100).toFixed(1),
  aiWorld: ((SCALE.ai / SCALE.world) * 100).toFixed(1),
  aiDc: Math.round((SCALE.ai / SCALE.dataCentres) * 100),
  oneAi: ((SCALE.oneAi / SCALE.ai) * 100).toFixed(1),
};
const OTHER_DC_SHARE = 100 - SHARE.aiDc;
const ONE_IN = Math.round(SCALE.ai / SCALE.oneAi);
const OTHER_AI = SCALE.ai - SCALE.oneAi;
const OTHER_AI_SHARE = ((OTHER_AI / SCALE.ai) * 100).toFixed(1);
const CORNER_RATIO = 0.032;
const cornerRadius = (side) => +(side * CORNER_RATIO).toFixed(3);

const ZOOM_LEVELS = [
  { key: "world", label: "World" },
  { key: "dc", label: "Data centres" },
  { key: "ai", label: "AI-focused" },
];
const ZOOM_ANNOUNCE = {
  world:
    "World view: the largest square contains data centres, which contain AI-focused data centres and one illustrative 100 MW centre. Activate a nested square or connected label to zoom in; Reset zoom, the background or Escape returns to this view.",
  dc: "Zoomed into data centres (485 TWh): the AI-focused data centres square is nested inside, with one illustrative 100 MW centre inside it. Activate the AI-focused square or label to zoom further; Reset zoom, the background or Escape returns to the world view.",
  ai: "Zoomed into AI-focused data centres (155 TWh): one illustrative 100 MW centre is shown at its true relative area. Reset zoom, the background or Escape returns to the world view.",
};
const ZOOM_DESC = {
  world:
    "Current view: the world electricity square contains data centres, which contain AI-focused data centres and one illustrative 100 MW centre.",
  dc: "Current view: zoomed into data centres, with AI-focused data centres and one illustrative 100 MW centre nested inside.",
  ai: "Current view: zoomed into AI-focused data centres, with one illustrative 100 MW centre shown at its true relative area.",
};

const WORLD_TIP = statTip({
  title: "World electricity demand",
  tag: "2025 · Ember",
  l1: "Electricity demand",
  v1: '≈32,000<small class="ml-0.5 font-sans text-[9.5px] font-medium text-graphite">TWh</small>',
  l2: "Data-centre share",
  v2: `${SHARE.dcWorld}%`,
  body: `The world consumed about <b>31,985 TWh</b> of electricity in 2025. Data centres used <b>485 TWh</b> (${SHARE.dcWorld}%) and AI-focused data centres <b>155 TWh</b> (${SHARE.aiWorld}% of world electricity).`,
});
const WORLD_ARIA = `2025 world electricity demand: about 31,985 terawatt-hours; data centres use ${SHARE.dcWorld}% and AI-focused data centres ${SHARE.aiWorld}%`;

const DC_TIP = statTip({
  title: "Data-centre electricity demand",
  tag: "2025 · IEA",
  l1: "Electricity use",
  v1: '485<small class="ml-0.5 font-sans text-[9.5px] font-medium text-graphite">TWh</small>',
  l2: "Share of world electricity",
  v2: `≈${SHARE.dcWorld}%`,
  body: `Data centres used about <b>485 TWh</b> in 2025, up <b>17%</b> from 2024. That includes <b>155 TWh</b> at AI-focused data centres (${SHARE.aiDc}%) and <b>330 TWh</b> at other data centres (${OTHER_DC_SHARE}%).`,
});
const DC_ARIA = `2025 data-centre electricity demand: 485 terawatt-hours, about ${SHARE.dcWorld}% of world electricity`;

const AI_TIP = statTip({
  title: "AI-focused data centres",
  tag: "2025 · IEA",
  l1: "Electricity use",
  v1: '155<small class="ml-0.5 font-sans text-[9.5px] font-medium text-graphite">TWh</small>',
  l2: "Share of data centres",
  v2: `${SHARE.aiDc}%`,
  body: `AI-focused data centres — those with large numbers of servers using specialised accelerators for AI training and inference — used about <b>155 TWh</b> in 2025: <b>${SHARE.aiDc}%</b> of data-centre demand and <b>${SHARE.aiWorld}%</b> of world electricity. Consumption grew <b>50%</b> in 2025; the IEA Base Case reaches about <b>465 TWh</b> by 2030.`,
});
const AI_ARIA = `2025 AI-focused data-centre electricity demand: about 155 terawatt-hours, ${SHARE.aiDc}% of data-centre demand and ${SHARE.aiWorld}% of world electricity`;

const ONE_AI_TIP = statTip({
  title: "One AI-focused data centre",
  tag: "Illustrative · 100 MW",
  l1: "Annual electricity",
  v1: '≈0.9<small class="ml-0.5 font-sans text-[9.5px] font-medium text-graphite">TWh</small>',
  l2: "Of AI-focused demand",
  v2: `≈${SHARE.oneAi}%`,
  body: `A 100 MW hyperscale AI-focused data centre uses about <b>0.9 TWh</b> a year at full output (100 MW × 8,760 h = 876 GWh) — about <b>${SHARE.oneAi}%</b> of 2025 AI-focused demand, or 1 in ~${ONE_IN} such facilities. At world scale its square is only about a pixel wide; the ring marks its position, and zooming in shows it at true relative area. The IEA compares a typical AI-focused centre with <b>100,000 households</b>; the largest under construction are far bigger, and actual use depends on utilisation.`,
});
const ONE_AI_ARIA = `One illustrative 100 MW AI-focused data centre: about 0.9 terawatt-hours a year at full output, ${SHARE.oneAi}% of AI-focused demand`;

/* Connected label blocks for the nested-square view (world / dc / ai). */
function squareLabels(level, compact) {
  const INK = "var(--color-ink)";
  const SOFT = "var(--color-ink-soft)";
  const MUT = "var(--color-graphite)";
  const L = (t, size, weight, fill) => ({ t, size, weight, fill });

  if (compact) {
    if (level === "world") {
      return [
        {
          key: "world",
          tip: "world",
          zoomTo: null,
          lines: [
            L("World electricity demand", 9.4, 700, INK),
            L("≈32,000 TWh", 10.2, 700, INK),
            L("31,985 TWh · Ember 2025", 8.4, 400, MUT),
          ],
        },
        {
          key: "dc",
          tip: "dc",
          zoomTo: "dc",
          lines: [
            L("Data centres", 9.4, 700, INK),
            L("485 TWh · 1.5% of world", 8.6, 600, SOFT),
            L("IEA 2026 · click to zoom", 8.2, 400, MUT),
          ],
        },
        {
          key: "ai",
          tip: "ai",
          zoomTo: "ai",
          lines: [
            L("AI-focused data centres", 9.4, 700, INK),
            L("155 TWh", 9.2, 600, SOFT),
            L("32% of data centres", 8.4, 400, SOFT),
            L("0.5% of world · IEA 2026", 8.2, 400, MUT),
          ],
        },
        {
          key: "one",
          tip: "one",
          zoomTo: "ai",
          lines: [
            L("One 100 MW centre", 9.4, 700, INK),
            L("≈0.9 TWh/yr", 9.2, 600, SOFT),
            L("at full output", 8.4, 400, SOFT),
            L("0.6% of AI-focused demand", 8.2, 400, MUT),
          ],
        },
      ];
    }
    if (level === "dc") {
      return [
        {
          key: "dc-root",
          tip: "dc",
          zoomTo: null,
          lines: [
            L("Data centres — zoomed in", 9.4, 700, INK),
            L("485 TWh · 1.5% of world", 8.8, 600, SOFT),
            L("square fills the view", 8.2, 400, MUT),
          ],
        },
        {
          key: "other-dc",
          tip: null,
          zoomTo: null,
          lines: [
            L("Non AI data centres", 9.4, 700, SOFT),
            L("330 TWh · 68% of data centres", 8.0, 400, MUT),
          ],
        },
        {
          key: "ai",
          tip: "ai",
          zoomTo: "ai",
          lines: [
            L("AI-focused data centres", 9.4, 700, INK),
            L("155 TWh", 9.0, 600, SOFT),
            L("32% of data centres", 8.4, 400, SOFT),
            L("click to zoom", 8.2, 400, MUT),
          ],
        },
        {
          key: "one",
          tip: "one",
          zoomTo: "ai",
          lines: [
            L("One 100 MW centre", 9.4, 700, INK),
            L("≈0.9 TWh/yr", 9.0, 600, SOFT),
            L("at full output", 8.4, 400, SOFT),
            L("click to zoom", 8.2, 400, MUT),
          ],
        },
      ];
    }
    return [
      {
        key: "ai-root",
        tip: "ai",
        zoomTo: null,
        lines: [
          L("AI-focused data centres", 9.4, 700, INK),
          L("155 TWh", 9.6, 700, INK),
          L("32% of data centres", 8.4, 400, SOFT),
          L("0.5% of world · IEA 2026", 8.2, 400, MUT),
        ],
      },
      {
        key: "other-ai",
        tip: null,
        zoomTo: null,
        lines: [
          L("Other AI-focused", 9.4, 700, SOFT),
          L("centres", 9.4, 700, SOFT),
          L("≈154 TWh · 99.4%", 8.4, 400, MUT),
          L("(derived)", 8.2, 400, MUT),
        ],
      },
      {
        key: "one",
        tip: "one",
        zoomTo: null,
        lines: [
          L("One 100 MW centre", 9.4, 700, INK),
          L("≈0.9 TWh/yr", 9.2, 600, SOFT),
          L("at full output", 8.4, 400, SOFT),
          L("0.6% of AI-focused demand", 8.2, 400, MUT),
          L("100 MW × 8,760 h", 8.2, 400, MUT),
        ],
      },
    ];
  }

  if (level === "world") {
    return [
      {
        key: "world",
        tip: "world",
        zoomTo: null,
        lines: [
          L("World electricity demand ≈32,000 TWh", 10.4, 700, INK),
          // L("", 12, 700, INK),
          L("31,985 TWh · Ember 2025", 8.9, 400, MUT),
        ],
      },
      {
        key: "dc",
        tip: "dc",
        zoomTo: "dc",
        lines: [
          L("1.5% of world is ≈ 485 TWh is used from Datacentres", 10.4, 700, INK),
          // L("", 9.8, 600, SOFT),
          L("IEA 2026 · click to zoom", 8.9, 400, MUT),
        ],
      },
      {
        key: "ai",
        tip: "ai",
        zoomTo: "ai",
        lines: [
          L("32% of data centres ≈ 155TWh are AI-focused", 10.4, 700, INK),
          // L("155 TWh · 32% of data centres", 9.8, 600, SOFT),
          L("≈0.5% of world · IEA 2026", 8.9, 400, MUT),
        ],
      },
      {
        key: "one",
        tip: "one",
        zoomTo: "ai",
        lines: [
          L("1 Hyperscale AI-focused Data centre ≈100 MW", 10.4, 700, INK),
          // L("≈0.9 TWh/yr at full output", 9.8, 600, SOFT),
          L("0.6% of AI-focused demand", 8.9, 400, MUT),
        ],
      },
    ];
  }
  if (level === "dc") {
    return [
      {
        key: "dc-root",
        tip: "dc",
        zoomTo: null,
        lines: [
          L("World data centres", 10.4, 700, INK),
          // L("", 12, 700, INK),
        ],
      },
      {
        key: "other-dc",
        tip: null,
        zoomTo: null,
        lines: [
          L("Non AI data centres", 9.8, 700, SOFT),
          L("330 TWh · 68% of data centres", 8.9, 400, MUT),
        ],
      },
      {
        key: "ai",
        tip: "ai",
        zoomTo: "ai",
        lines: [
          L("32% of data centres ≈ 155TWh are AI-focused", 10.4, 700, INK),
          // L("155 TWh · 32% of data centres", 9.8, 600, SOFT),
          L("≈0.5% of world · IEA 2026", 8.9, 400, MUT),
        ],
      },
      {
        key: "one",
        tip: "one",
        zoomTo: "ai",
        lines: [
          L("1 Hyperscale AI-focused Data centre ≈100 MW", 10.4, 700, INK),
          // L("≈0.9 TWh/yr at full output", 9.8, 600, SOFT),
          L("0.6% of AI-focused demand", 8.9, 400, MUT),
        ],
      },
    ];
  }
  return [
    {
      key: "ai-root",
      tip: "ai",
      zoomTo: null,
      lines: [
        L("AI-focused data centres — zoomed in", 10.4, 700, INK),
        L("155 TWh · 32% of data centres", 12, 700, INK),
        L("≈0.5% of world · IEA 2026", 8.9, 400, MUT),
      ],
    },
    {
      key: "other-ai",
      tip: null,
      zoomTo: null,
      lines: [
        L("Other AI-focused centres", 9.8, 700, SOFT),
        L("≈154 TWh · 99.4% of AI-focused demand (derived)", 8.9, 400, MUT),
      ],
    },
    {
      key: "one",
      tip: "one",
      zoomTo: null,
      lines: [
        L("One 100 MW AI-focused centre", 10.4, 700, INK),
        L("≈0.9 TWh/yr at full output", 9.8, 600, SOFT),
        L("100 MW × 8,760 h = 876 GWh · 0.6% of AI-focused demand", 8.9, 400, MUT),
      ],
    },
  ];
}

const LABEL_TIPS = {
  world: WORLD_TIP,
  dc: DC_TIP,
  ai: AI_TIP,
  one: ONE_AI_TIP,
};
const SQUARE_FILL = {
  world: "#e9e7e0",
  dc: "var(--color-amber)",
  ai: "var(--color-blue-dark)",
  one: "var(--color-amber)",
};
const CLIP_PREFIX = "data-centre-scale-clip";

function buildChild(parent, ratio, gapFrac) {
  const s = parent.s * Math.sqrt(ratio);
  const gap = parent.s * gapFrac;
  return { x: parent.x + parent.s - gap - s, y: parent.y + parent.s - gap - s, s };
}

export function DataCentreScale({ class: className = "", detailed = false }) {
  const { showTooltip, moveTooltip, hideTooltip } = usePower();
  const clipId = `${CLIP_PREFIX}-${useId()}`;
  const frameRef = useRef(null);
  const svgRef = useRef(null);
  const width = useChartWidth(frameRef, 250);
  const [zoomKey, setZoomKey] = useState("world");
  const [oneHovered, setOneHovered] = useState(false);
  const [oneFocused, setOneFocused] = useState(false);
  const focusRootRef = useRef(false);
  const skipFocusTipRef = useRef(false);
  const reduced = prefersReducedMotion();

  const layout = useMemo(() => {
    if (width <= 0) return null;
    const compact = width < 560;
    const sqWide = !compact;
    const sqX = sqWide ? 2 : 0;
    const sqSide = sqWide
      ? Math.min(320, Math.floor(width * 0.42))
      : Math.max(96, Math.floor(width * 0.4));
    const sqTop = sqWide ? 14 : 10;
    const sqLabelX = sqX + sqSide + (sqWide ? 44 : 22);
    const sqLineGap = sqWide ? 3.2 : 2.8;
    const sqBlockGap = sqWide ? 15 : 10;

    const world = { x: sqX, y: sqTop, s: sqSide };
    const dc = buildChild(world, SCALE.dataCentres / SCALE.world, 0.05);
    const ai = buildChild(dc, SCALE.ai / SCALE.dataCentres, 0.055);
    const one = buildChild(ai, SCALE.oneAi / SCALE.ai, 0.055);

    const labelLayouts = {};
    for (const level of ZOOM_LEVELS) {
      const blocks = squareLabels(level.key, compact);
      let cursor = sqWide ? 26 : 24;
      for (const block of blocks) {
        block.top = cursor;
        let base = block.top;
        block.baselines = block.lines.map((line) => {
          const y = base + line.size;
          base = y + sqLineGap;
          return y;
        });
        block.height = base - sqLineGap - block.top;
        cursor = block.top + block.height + sqBlockGap;
      }
      labelLayouts[level.key] = { blocks, bottom: cursor - sqBlockGap };
    }

    const contentBottom = Math.max(
      sqTop + sqSide,
      ...Object.values(labelLayouts).map((entry) => entry.bottom),
    );
    const height = Math.ceil(contentBottom + (sqWide ? 16 : 14));

    return {
      compact,
      sqWide,
      sqX,
      sqSide,
      sqTop,
      sqLabelX,
      labels: labelLayouts,
      world,
      dc,
      ai,
      one,
      height,
    };
  }, [width]);

  useEffect(() => {
    if (!focusRootRef.current) return;
    focusRootRef.current = false;
    const node = svgRef.current?.querySelector('[data-root="true"]');
    if (!node) return;
    skipFocusTipRef.current = true;
    node.focus({ preventScroll: true });
    skipFocusTipRef.current = false;
  }, [zoomKey, width]);

  useEffect(() => {
    hideTooltip();
    setOneHovered(false);
    setOneFocused(false);
  }, [zoomKey, hideTooltip]);

  useEffect(() => () => hideTooltip(), [hideTooltip]);

  useEffect(() => {
    if (zoomKey === "world") return;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      const active = document.activeElement;
      focusRootRef.current = !!(
        active &&
        svgRef.current &&
        svgRef.current.contains(active)
      );
      setZoomKey("world");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomKey]);

  if (!layout) {
    return (
      <Chart
        id="data-centre-scale"
        detailed={detailed}
        class={className}
        title="The scale of data-centre demand"
      >
        <div ref={frameRef} class="mx-auto min-w-0 w-full max-w-[760px]" />
      </Chart>
    );
  }

  const {
    sqWide,
    sqX,
    sqSide,
    sqTop,
    sqLabelX,
    labels,
    world,
    dc,
    ai,
    one,
    height,
  } = layout;
  const zoomed = zoomKey !== "world";
  const rootKey = zoomKey;

  const zoom = (() => {
    if (zoomKey === "world") return { x: 0, y: 0, k: 1 };
    const target = zoomKey === "dc" ? dc : ai;
    const k = sqSide / target.s;
    return {
      k,
      x: sqX - target.x * k,
      y: sqTop - target.y * k,
    };
  })();
  const project = (geo) => ({
    x: zoom.x + geo.x * zoom.k,
    y: zoom.y + geo.y * zoom.k,
    s: geo.s * zoom.k,
  });
  const pDc = project(dc);
  const pAi = project(ai);
  const pOne = project(one);
  const oneCx = pOne.x + pOne.s / 2;
  const oneCy = pOne.y + pOne.s / 2;
  const ringR = zoomKey === "world"
    ? (sqWide ? 5.8 : 4.8)
    : zoomKey === "dc"
      ? Math.max(7, pOne.s * 0.75)
      : pOne.s * 0.5 + (sqWide ? 4.5 : 3.2);
  const ringActive = oneHovered || oneFocused;

  const resetZoom = () => {
    focusRootRef.current = false;
    hideTooltip();
    setZoomKey("world");
  };

  const zoomToKey = (next, viaDiagram = false) => {
    if (next === "world" || next === zoomKey) {
      focusRootRef.current = viaDiagram;
      hideTooltip();
      setZoomKey("world");
      return;
    }
    if (viaDiagram) focusRootRef.current = true;
    hideTooltip();
    setZoomKey(next);
  };

  const transition = reduced
    ? "none"
    : "transform 620ms cubic-bezier(0.65, 0, 0.35, 1)";

  const pointerTipProps = (html, extra = {}) => ({
    onPointerEnter: (event) => {
      if (extra.onEnter) extra.onEnter();
      showTooltip(html, event);
    },
    onPointerMove: (event) => moveTooltip(event),
    onPointerLeave: () => {
      if (extra.onLeave) extra.onLeave();
      hideTooltip();
    },
  });
  const focusTipProps = (html, extra = {}) => ({
    onFocus: (event) => {
      if (extra.onFocus) extra.onFocus();
      if (skipFocusTipRef.current) return;
      const box = event.currentTarget.getBoundingClientRect();
      showTooltip(html, {
        clientX: box.left + box.width / 2,
        clientY: box.top + box.height / 2,
      });
    },
    onBlur: () => {
      if (extra.onBlur) extra.onBlur();
      hideTooltip();
    },
  });
  const activateKeys = (handler) => ({
    onKeyDown: (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      event.stopPropagation();
      handler();
    },
  });
  const focusClass =
    "outline-none focus-visible:stroke-ink focus-visible:[stroke-width:2.4px] focus-visible:[stroke-opacity:1]";

  const worldActive = zoomKey === "world";
  const dcFocusable = zoomKey === "world" || zoomKey === "dc";
  const aiFocusable = true;
  const oneIsLeaf = zoomKey === "ai";

  const dcAria = zoomKey === "world"
    ? `${DC_ARIA}. Activate to zoom into data centres.`
    : `${DC_ARIA}. Current zoom view: data centres. Activate to zoom back out.`;
  const aiAria = zoomKey === "ai"
    ? `${AI_ARIA}. Current zoom view: AI-focused data centres. Activate to zoom back out.`
    : `${AI_ARIA}. Activate to zoom into AI-focused data centres.`;
  const oneAria = `${ONE_AI_ARIA}. Fully zoomed in — this illustrative centre has no smaller square inside it.`;

  const activeBlocks = labels[zoomKey].blocks;
  const cornerAnchor = (box) => {
    const inset = cornerRadius(box.s) * (1 - Math.SQRT1_2);
    return [box.x + box.s - inset, box.y + inset];
  };
  const anchorFor = (key) => {
    switch (key) {
      case "world":
      case "dc-root":
      case "ai-root":
        return cornerAnchor({ x: sqX, y: sqTop, s: sqSide });
      case "dc":
        return cornerAnchor(pDc);
      case "ai":
        return cornerAnchor(pAi);
      case "other-dc":
        return [sqX + sqSide * 0.24, sqTop + sqSide * 0.28];
      case "other-ai":
        return [sqX + sqSide * 0.24, sqTop + sqSide * 0.3];
      default:
        return zoomKey === "ai"
          ? cornerAnchor(pOne)
          : [oneCx + ringR * 0.72, oneCy - ringR * 0.72];
    }
  };

  const svgLabel = `2025 nested proportional-square comparison of electricity demand. World electricity demand is about 31,985 terawatt-hours; data centres use 485 terawatt-hours (1.5%), including AI-focused data centres at 155 terawatt-hours (32% of data centres) and one illustrative 100 MW centre at about 0.9 terawatt-hours a year. ${ZOOM_DESC[zoomKey]}`;

  const handleOneEnter = () => setOneHovered(true);
  const handleOneLeave = () => setOneHovered(false);
  const handleOneFocus = () => setOneFocused(true);
  const handleOneBlur = () => setOneFocused(false);

  return (
    <Chart
      id="data-centre-scale"
      detailed={detailed}
      class={className}
      title="How much energy does a datacentre consume?"
      description="Click any nested square or its connected label to zoom in."
      details={
        <>
          <p>
            <b>How to read the squares.</b> Each square is nested inside its parent at one shared
            area scale, so square area is proportional to electricity use: the world square
            contains data centres, which contain AI-focused data centres, which contain one
            illustrative 100 MW AI-focused centre. Connected labels are joined to their squares
            by leader lines. Click a nested square or connected label — or press Enter or Space on
            a focused square — to zoom into it and see its subsquares at the same scale. Click the
            zoomed square again, click the background, use <b>Reset zoom</b>, or press Escape while
            focused in the chart to return to the world view. At world scale the 100 MW square is
            only about a pixel wide, so a ring marks its position; at the AI-focused zoom level it
            is shown at its true relative area.
          </p>
          <p>
            <b>What the 2025 values show.</b> The world consumed about <b>31,985 TWh</b> of
            electricity in 2025 (Ember’s published world series). Nested inside it, the IEA
            estimates data centres used <b>485 TWh</b> — about 1.5% of world electricity — of
            which <b>155 TWh</b> (32%) was used by AI-focused data centres and 330 TWh (68%) by
            other data centres. Nested inside AI-focused demand, an illustrative 100 MW hyperscale
            AI-focused data centre uses about <b>0.9 TWh</b> a year at full output — roughly 0.6%
            of AI-focused demand, so about 177 such facilities would match today’s AI-focused
            total (other AI-focused centres ≈154 TWh, derived).
          </p>
          <p>
            At the IEA’s 2025 world-average data-centre capacity factor of <b>48%</b>, a 100 MW
            centre would use about <b>0.4 TWh</b> a year. The largest facilities under construction
            are around 2,000 MW, and some planned projects are around 5,000 MW; actual use depends
            on utilisation. “AI-focused” data centres are those with large numbers of servers using
            specialised accelerators for AI training and inference. Data-centre electricity
            consumption covers IT equipment plus cooling and other infrastructure. Shares are
            rounded. This chart is separate from Ember’s country dataset and ignores the
            dashboard’s year, metric and continent filters.
          </p>
        </>
      }
      source={
        <>
          IEA (2026),{" "}
          <a href={IEA_KEY_QUESTIONS} target="_blank" rel="noreferrer">
            <i>Key questions on energy and AI</i>
          </a>
          ; IEA (2025),{" "}
          <a href={IEA_REPORT} target="_blank" rel="noreferrer">
            <i>Energy and AI</i>
          </a>
          ; Ember,{" "}
          <a href={EMBER_DATA} target="_blank" rel="noreferrer">
            Yearly Electricity Data
          </a>{" "}
          (2025 world total)
        </>
      }
      sourceNote={`IEA (2026), Key questions on energy and AI, IEA, Paris, ${IEA_KEY_QUESTIONS}: 2025 data-centre demand (485 TWh) is from Table A.4; AI-focused data-centre demand (~155 TWh in 2025; ~465 TWh in 2030), conventional data-centre demand (~330 TWh in 2025) and 2025 growth rates (17% and 50%) are from Figure 1.5 and its discussion in the Executive Summary. IEA (2025), Energy and AI, IEA, Paris, ${IEA_REPORT}: the 100 MW AI-focused data centre example comes from Chapter 1 / Figure 1.12; its ~0.9 TWh/year is a derived full-output estimate (100 MW × 8,760 h = 876 GWh). IEA's 2025 world average data-centre capacity factor is 48% (IEA 2026, Table A.3), which would imply ~0.4 TWh/year for a 100 MW centre; actual use depends on utilisation. World electricity demand for 2025 (31,985 TWh) is Ember's world series from Yearly Electricity Data. Data-centre electricity consumption covers IT equipment plus cooling and other infrastructure; AI-focused data centres are those with large numbers of servers using specialised accelerators for AI training and inference. Shares are rounded. The nested squares are a zoomable view at one shared area scale: child square area is proportional to its parent's area, so each nested square's side scales with the square root of its value ratio. The other-AI-focused figure (≈154 TWh) is derived as 155 minus the illustrative 0.876 TWh centre. The zoom interaction and the connected labels are presentation only; values do not change. This chart ignores the dashboard's year, metric and continent filters.`}
    >
      <div ref={frameRef} class="mx-auto min-w-0 w-full max-w-[760px]">
        <div class="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] text-graphite">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span
              class="inline-flex items-center gap-1.5"
              title="World electricity demand, 2025 (Ember)"
            >
              <span
                class="inline-block size-2 rounded-full border border-ink/30 bg-[#e9e7e0]"
                aria-hidden="true"
              />
              World{" "}
              <b class="font-mono font-bold text-ink">31,985 TWh</b>
            </span>
            <span
              class="inline-flex items-center gap-1.5"
              title="Data-centre electricity demand, 2025 (IEA 2026)"
            >
              <span class="inline-block size-2 rounded-full bg-amber" aria-hidden="true" />
              Data centres{" "}
              <b class="font-mono font-bold text-amber-dark">485 TWh</b>
            </span>
            <span
              class="inline-flex items-center gap-1.5"
              title="AI-focused data-centre electricity demand, 2025 (IEA 2026)"
            >
              <span class="inline-block size-2 rounded-full bg-blue-dark" aria-hidden="true" />
              AI-focused{" "}
              <b class="font-mono font-bold text-blue-dark">155 TWh</b>
            </span>
          </div>
          <span class="inline-flex items-center gap-2">
            <span>Click to zoom</span>
            <button
              type="button"
              onClick={resetZoom}
              disabled={!zoomed}
              class={`border px-2 py-0.5 text-[10px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                zoomed
                  ? "border-ink bg-paper text-ink hover:bg-desk"
                  : "cursor-default border-ink/25 text-graphite/50"
              }`}
            >
              Reset zoom
            </button>
          </span>
        </div>

        <p class="sr-only" aria-live="polite">
          {ZOOM_ANNOUNCE[zoomKey]}
        </p>

        <svg
          ref={svgRef}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          class="power-chart scale-squares block h-auto w-full overflow-hidden"
          role="group"
          aria-label={svgLabel}
        >
          <rect
            class={zoomed ? "cursor-zoom-out" : "cursor-default"}
            x="0"
            y="0"
            width={width}
            height={height}
            fill="var(--color-paper)"
            onClick={resetZoom}
          />

          <defs>
            <clipPath id={clipId}>
              <rect
                x={sqX}
                y={sqTop}
                width={sqSide}
                height={sqSide}
                rx={cornerRadius(sqSide)}
              />
            </clipPath>
          </defs>

          <g clip-path={`url(#${clipId})`}>
            <g
              class="scale-zoom-layer"
              style={{
                transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.k})`,
                transformOrigin: "0px 0px",
                transition,
              }}
            >
              <rect
                data-sq="world"
                data-root={rootKey === "world" ? "true" : undefined}
                x={world.x}
                y={world.y}
                width={world.s}
                height={world.s}
                rx={cornerRadius(world.s)}
                fill={SQUARE_FILL.world}
                stroke="var(--color-ink)"
                stroke-width="1"
                stroke-opacity="0.45"
                vector-effect="non-scaling-stroke"
                class={`${worldActive ? "cursor-default" : "pointer-events-none"} ${focusClass}`}
                tabindex={worldActive ? 0 : undefined}
                aria-label={worldActive ? `${WORLD_ARIA}. Current zoom view: world.` : undefined}
                {...(worldActive
                  ? {
                      ...pointerTipProps(WORLD_TIP),
                      ...focusTipProps(WORLD_TIP),
                    }
                  : {})}
              />

              <rect
                data-sq="dc"
                data-root={rootKey === "dc" ? "true" : undefined}
                data-zoom-to={dcFocusable ? "dc" : undefined}
                x={dc.x}
                y={dc.y}
                width={dc.s}
                height={dc.s}
                rx={cornerRadius(dc.s)}
                fill={SQUARE_FILL.dc}
                stroke="var(--color-ink)"
                stroke-width="0.9"
                stroke-opacity="0.55"
                vector-effect="non-scaling-stroke"
                class={`${
                  dcFocusable
                    ? `${zoomKey === "dc" ? "cursor-zoom-out" : "cursor-pointer"} ${focusClass}`
                    : "pointer-events-none"
                }`}
                role={dcFocusable ? "button" : undefined}
                tabindex={dcFocusable ? 0 : undefined}
                aria-label={dcFocusable ? dcAria : undefined}
                {...(dcFocusable
                  ? {
                      ...pointerTipProps(DC_TIP),
                      ...focusTipProps(DC_TIP),
                      onClick: (event) => {
                        event.stopPropagation();
                        zoomToKey("dc", true);
                      },
                      ...activateKeys(() => zoomToKey("dc", true)),
                    }
                  : {})}
              />

              <rect
                data-sq="ai"
                data-root={rootKey === "ai" ? "true" : undefined}
                data-zoom-to={aiFocusable ? "ai" : undefined}
                x={ai.x}
                y={ai.y}
                width={ai.s}
                height={ai.s}
                rx={cornerRadius(ai.s)}
                fill={SQUARE_FILL.ai}
                stroke="var(--color-ink)"
                stroke-width="0.9"
                stroke-opacity="0.6"
                vector-effect="non-scaling-stroke"
                class={`${
                  zoomKey === "ai" ? "cursor-zoom-out" : "cursor-pointer"
                } ${focusClass}`}
                role="button"
                tabindex={aiFocusable ? 0 : undefined}
                aria-label={aiAria}
                {...pointerTipProps(AI_TIP)}
                {...focusTipProps(AI_TIP)}
                onClick={(event) => {
                  event.stopPropagation();
                  zoomToKey("ai", true);
                }}
                {...activateKeys(() => zoomToKey("ai", true))}
              />

              <rect
                data-sq="one"
                data-leaf={oneIsLeaf ? "true" : undefined}
                x={one.x}
                y={one.y}
                width={one.s}
                height={one.s}
                rx={cornerRadius(one.s)}
                fill={SQUARE_FILL.one}
                stroke="var(--color-ink)"
                stroke-width="0.8"
                stroke-opacity="0.7"
                vector-effect="non-scaling-stroke"
                class={`${oneIsLeaf ? "cursor-default" : "pointer-events-none"} ${
                  oneIsLeaf ? focusClass : ""
                }`}
                tabindex={oneIsLeaf ? 0 : undefined}
                aria-label={oneIsLeaf ? oneAria : undefined}
                {...(oneIsLeaf
                  ? {
                      ...pointerTipProps(ONE_AI_TIP, {
                        onEnter: handleOneEnter,
                        onLeave: handleOneLeave,
                      }),
                      ...focusTipProps(ONE_AI_TIP, {
                        onFocus: handleOneFocus,
                        onBlur: handleOneBlur,
                      }),
                    }
                  : {})}
              />
            </g>
          </g>

          <circle
            data-ring="true"
            cx={oneCx}
            cy={oneCy}
            r={ringR}
            fill="none"
            stroke={ringActive ? "var(--color-ink)" : "var(--color-graphite)"}
            stroke-width={ringActive ? 2.1 : 1.1}
            stroke-opacity={ringActive ? 1 : 0.8}
            pointer-events="none"
          />

          {zoomKey === "dc" && (
            <circle
              data-sq="one"
              data-hit="one-centre"
              data-zoom-to="ai"
              cx={oneCx}
              cy={oneCy}
              r={ringR}
              fill="transparent"
              stroke="transparent"
              stroke-width="1.5"
              pointer-events="all"
              role="button"
              tabindex={0}
              aria-label={`${ONE_AI_ARIA}. Activate to zoom into AI-focused data centres.`}
              class={`cursor-pointer outline-none focus-visible:stroke-ink focus-visible:[stroke-width:2px]`}
              {...pointerTipProps(ONE_AI_TIP, {
                onEnter: handleOneEnter,
                onLeave: handleOneLeave,
              })}
              {...focusTipProps(ONE_AI_TIP, {
                onFocus: handleOneFocus,
                onBlur: handleOneBlur,
              })}
              onClick={(event) => {
                event.stopPropagation();
                zoomToKey("ai", true);
              }}
              {...activateKeys(() => zoomToKey("ai", true))}
            />
          )}

          {activeBlocks.map((block) => {
            const [ax, ay] = anchorFor(block.key);
            const labelEndY = block.baselines[0] - block.lines[0].size * 0.32;
            const tipHtml = LABEL_TIPS[block.tip];
            return (
              <g key={block.key}>
                <line
                  class="scale-leader"
                  data-leader={block.key}
                  x1={ax}
                  y1={ay}
                  x2={sqLabelX - 7}
                  y2={labelEndY}
                  stroke="var(--color-graphite)"
                  stroke-width="0.9"
                  stroke-opacity="0.55"
                  pointer-events="none"
                />
                <circle
                  data-anchor={block.key}
                  cx={ax}
                  cy={ay}
                  r="1.5"
                  fill="var(--color-graphite)"
                  fill-opacity="0.75"
                  pointer-events="none"
                />
                <g data-label={block.key} pointer-events="none">
                  {block.lines.map((line, index) => (
                    <text
                      key={index}
                      x={sqLabelX}
                      y={block.baselines[index]}
                      font-size={line.size}
                      font-weight={line.weight}
                      fill={line.fill}
                      pointer-events="none"
                    >
                      {line.t}
                    </text>
                  ))}
                </g>
                {tipHtml && (
                  <rect
                    class={`scale-label-hit ${
                      block.zoomTo !== null ? "cursor-pointer" : "cursor-default"
                    }`}
                    data-label-hit={block.key}
                    x={sqLabelX - 6}
                    y={block.top - 2}
                    width={Math.max(1, width - (sqLabelX - 6) - 4)}
                    height={block.height + 4}
                    fill="transparent"
                    pointer-events="all"
                    {...pointerTipProps(tipHtml)}
                    {...(block.zoomTo !== null
                      ? {
                          onClick: (event) => {
                            event.stopPropagation();
                            zoomToKey(block.zoomTo, true);
                          },
                        }
                      : {})}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </Chart>
  );
}
