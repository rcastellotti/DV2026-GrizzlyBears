import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { deckSlides } from "@/deck";

const WIDTH = 1280;
const HEIGHT = 720;
const basePath = import.meta.env.BASE_URL;
const NEXT_KEYS = new Set(["ArrowRight", "ArrowDown", " ", "PageDown"]);
const PREVIOUS_KEYS = new Set(["ArrowLeft", "ArrowUp", "PageUp"]);
const TOTAL = deckSlides.length;

const parts = deckSlides.flatMap((slide, at) =>
  slide.kind === "summary" || slide.kind === "section"
    ? [{ label: slide.kind === "summary" ? "Overview" : slide.heading, at }]
    : [],
);

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function leaveDeck() {
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}`,
  );
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

function ChevronLeftIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
      <path d="M10 3.5 5.5 8l4.5 4.5" stroke-linecap="square" stroke-linejoin="miter" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
      <path d="m6 3.5 4.5 4.5L6 12.5" stroke-linecap="square" stroke-linejoin="miter" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
      <path d="m3.5 6 4.5 4.5L12.5 6" stroke-linecap="square" stroke-linejoin="miter" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
      <path d="m3.5 3.5 9 9m0-9-9 9" stroke-linecap="square" />
    </svg>
  );
}

function TitleSlide({ slide }) {
  return (
    <div class="deck-title-slide">
      <p class="deck-eyebrow">{slide.eyebrow}</p>
      <h1 class="deck-title-heading">{slide.heading}</h1>
      <p class="deck-title-lede">{slide.lede}</p>
      <p class="deck-title-byline">{slide.byline}</p>
    </div>
  );
}

function SummarySlide({ slide }) {
  return (
    <div class="deck-summary-slide">
      <span class="deck-tag">{slide.eyebrow}</span>
      <h1 class="deck-summary-lead">{slide.lead}</h1>
      <ol class="deck-points">
        {slide.points.map((point, index) => (
          <li key={point}>
            <span class="deck-point-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>{point}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SectionSlide({ slide }) {
  return (
    <div class="deck-section-slide">
      <span class="deck-tag">{slide.eyebrow}</span>
      <h1 class="deck-section-heading">{slide.heading}</h1>
      {slide.lede && <p class="deck-section-lede">{slide.lede}</p>}
    </div>
  );
}

function MemorialSlide({ slide }) {
  return (
    <div class="deck-memorial-slide">
      <figure class="deck-memorial-figure">
        <img class="deck-memorial-image" src={slide.image} alt={slide.alt} />
        <figcaption class="deck-memorial-caption">
          {slide.caption}
          {slide.links.map((part, index) =>
            part.href ? (
              <a key={index} href={part.href} target="_blank" rel="noopener noreferrer">
                {part.text}
              </a>
            ) : (
              <span key={index}>{part.text}</span>
            ),
          )}
        </figcaption>
      </figure>
      <p class="deck-memorial-more">
        Still hungry for more?{" "}
        <a href={`${basePath}about/`}>Here is more about the project</a>.
      </p>
    </div>
  );
}

function FigureSlide({ slide }) {
  const Chart = slide.chart;
  const fitRef = useRef(null);
  const hostRef = useRef(null);
  const [layout, setLayout] = useState({ fitWidth: 0, hostHeight: 0, scale: 1 });

  useLayoutEffect(() => {
    const fit = fitRef.current;
    const host = hostRef.current;
    if (!fit || !host) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const fitWidth = fit.clientWidth;
      const fitHeight = fit.clientHeight;
      const hostHeight = host.offsetHeight;
      if (!fitWidth || !fitHeight || !hostHeight) return;
      const scale = Math.min(1, fitHeight / hostHeight);
      setLayout((previous) => {
        if (
          Math.abs(previous.fitWidth - fitWidth) < 0.5 &&
          Math.abs(previous.hostHeight - hostHeight) < 0.5 &&
          Math.abs(previous.scale - scale) < 0.002
        ) {
          return previous;
        }
        return { fitWidth, hostHeight, scale };
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(fit);
    observer.observe(host);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={fitRef} class="deck-figure-fit">
      <div
        class="deck-figure-box"
        style={{
          width: layout.fitWidth ? `${layout.fitWidth * layout.scale}px` : "100%",
          height: layout.hostHeight ? `${layout.hostHeight * layout.scale}px` : undefined,
        }}
      >
        <div
          ref={hostRef}
          class="deck-figure-host"
          style={{
            width: layout.fitWidth ? `${layout.fitWidth}px` : "100%",
            transform: layout.scale < 1 ? `scale(${layout.scale})` : undefined,
          }}
        >
          <Chart class="w-full" />
        </div>
      </div>
    </div>
  );
}

function Slide({ slide }) {
  switch (slide.kind) {
    case "title":
      return <TitleSlide slide={slide} />;
    case "summary":
      return <SummarySlide slide={slide} />;
    case "section":
      return <SectionSlide slide={slide} />;
    case "figure":
      return <FigureSlide slide={slide} />;
    case "memorial":
      return <MemorialSlide slide={slide} />;
    default:
      return null;
  }
}

export function PresentMode({ start = 0 }) {
  const [current, setCurrent] = useState(() => clamp(start, 0, TOTAL - 1));
  const currentRef = useRef(current);
  const [stageScale, setStageScale] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);
  const dialogRef = useRef(null);
  const stageRef = useRef(null);
  const partRef = useRef(null);

  const goTo = useCallback((index) => {
    const next = clamp(index, 0, TOTAL - 1);
    currentRef.current = next;
    setCurrent(next);
    window.history.replaceState(null, "", `#present-${next + 1}`);
  }, []);

  const next = useCallback(() => goTo(currentRef.current + 1), [goTo]);
  const previous = useCallback(() => goTo(currentRef.current - 1), [goTo]);

  const slide = deckSlides[current];
  const currentPart =
    parts.filter((part) => part.at <= current).at(-1) ?? parts[0] ?? { label: "Cover" };

  // Scale the fixed 16:9 stage to fit the viewport, like a slide canvas.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const update = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      setStageScale(Math.min(width / WIDTH, height / HEIGHT));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  // Keep keyboard focus inside the presentation dialog.
  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus({ preventScroll: true });
    return () => {
      if (previousFocus?.isConnected) {
        requestAnimationFrame(() => previousFocus.focus({ preventScroll: true }));
      }
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "Escape") {
        event.preventDefault();
        if (menuOpen) setMenuOpen(false);
        else leaveDeck();
        return;
      }

      if (
        event.target instanceof Element &&
        event.target.closest('input, select, textarea, [contenteditable], [role="slider"]')
      ) {
        return;
      }

      const onButton =
        event.target instanceof Element && event.target.closest('button, [role="button"]');
      if (event.key === " " && onButton) return;

      if (NEXT_KEYS.has(event.key)) {
        event.preventDefault();
        next();
      } else if (PREVIOUS_KEYS.has(event.key)) {
        event.preventDefault();
        previous();
      } else if (event.key === "Home") {
        event.preventDefault();
        goTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goTo(TOTAL - 1);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, menuOpen, next, previous]);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(event) {
      if (event.target instanceof Node && !partRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen]);

  return (
    <div
      ref={dialogRef}
      class="deck"
      data-chrome={chromeHidden ? "hidden" : undefined}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Presentation"
    >
      <header class="deck-head">
        <div class="deck-title">
          <span class="deck-name">
            AI: an industry of bottlenecks
            <span class="deck-dot" aria-hidden="true" />
          </span>
          <div ref={partRef} class="deck-part">
            <button
              type="button"
              class="deck-part-toggle"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`Jump to a part (current: ${currentPart.label})`}
              title={currentPart.label}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span class="deck-part-label">{currentPart.label}</span>
              <ChevronDownIcon />
            </button>
            {menuOpen && (
              <div class="deck-part-menu" role="menu" aria-label="Deck parts">
                {parts.map((part) => (
                  <button
                    key={part.at}
                    type="button"
                    role="menuitem"
                    data-active={part.at === currentPart.at || undefined}
                    onClick={() => {
                      goTo(part.at);
                      setMenuOpen(false);
                    }}
                  >
                    {part.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          class="deck-close"
          aria-label="Exit presentation"
          title="Exit (Esc)"
          onClick={leaveDeck}
        >
          <span class="deck-close-label">Exit (Esc)</span>
          <CloseIcon />
        </button>
      </header>

      <div ref={stageRef} class="deck-stage">
        <div
          class="deck-frame"
          style={{ "--deck-scale": stageScale }}
          data-kind={slide.kind}
          onClick={(event) => {
            const interactive =
              event.target instanceof Element
                ? event.target.closest(
                    'a, button, input, select, label, [role="button"], [tabindex="0"]',
                  )
                : null;
            if (!interactive) setChromeHidden((hidden) => !hidden);
          }}
        >
          <Slide key={current} slide={slide} />
        </div>
      </div>

      <footer class="deck-foot">
        <nav class="deck-nav" aria-label="Slide navigation">
          <button
            type="button"
            class="deck-nav-button"
            onClick={previous}
            disabled={current === 0}
            aria-label="Previous slide"
            title="Previous (←)"
          >
            <ChevronLeftIcon />
          </button>
          <span class="deck-count" aria-live="polite" aria-atomic="true">
            {current + 1} / {TOTAL}
          </span>
          <button
            type="button"
            class="deck-nav-button"
            onClick={next}
            disabled={current === TOTAL - 1}
            aria-label="Next slide"
            title="Next (→)"
          >
            <ChevronRightIcon />
          </button>
        </nav>
      </footer>
    </div>
  );
}
