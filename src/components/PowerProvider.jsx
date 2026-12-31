import { createContext } from "preact";
import { useCallback, useContext, useEffect, useRef, useState } from "preact/hooks";
import {
  Y_DEFAULT,
  Y_MAX,
  Y_MIN,
  countryTooltipHTML,
  noDataTooltipHTML,
  yearRowMap,
} from "@/lib/power";

const PowerContext = createContext(null);

const TOOLTIP_CLASS =
  "power-tooltip pointer-events-none fixed top-0 left-0 z-[100] max-h-[calc(100vh-24px)] w-max max-w-[min(300px,calc(100vw-24px))] min-w-[240px] overflow-hidden border border-ink bg-paper px-3 pt-2.5 pb-[9px] text-[11px] leading-[1.4] text-ink opacity-0 shadow-[4px_4px_0_rgba(24,24,24,0.16)] transition-[opacity,transform] duration-[120ms] ease-[ease] [transform:translateY(5px)] [&.is-visible]:opacity-100 [&.is-visible]:[transform:translateY(0)]";

export function usePower() {
  const value = useContext(PowerContext);
  if (!value) throw new Error("usePower must be used inside <PowerProvider>");
  return value;
}

export function PowerProvider({ children }) {
  const [year, setYearState] = useState(Y_DEFAULT);
  const [metric, setMetricState] = useState("generation");
  const [scale, setScaleState] = useState("log");
  const [continent, setContinentState] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [playing, setPlaying] = useState(false);

  const yearRef = useRef(Y_DEFAULT);
  const hoveredRef = useRef(null);
  const stateRef = useRef({ year, metric, scale, continent });
  const timerRef = useRef(null);
  const defaultTooltipRef = useRef(null);
  const activeTooltipRef = useRef(null);

  yearRef.current = year;
  stateRef.current = { year, metric, scale, continent };

  /* ───────────────────────────── Tooltip ───────────────────────────── */

  const setDefaultTooltip = useCallback((element) => {
    defaultTooltipRef.current = element;
    if (!activeTooltipRef.current && element) activeTooltipRef.current = element;
  }, []);

  const registerTooltipHost = useCallback((element) => {
    const current = activeTooltipRef.current;
    if (current) {
      current.classList.remove("is-visible");
      current.setAttribute("aria-hidden", "true");
    }
    activeTooltipRef.current = element || defaultTooltipRef.current;
  }, []);

  const positionTooltip = useCallback((event) => {
    const element = activeTooltipRef.current;
    if (!element) return;
    const pad = 12;
    const rect = element.getBoundingClientRect();
    let x = event.clientX + 18;
    let y = event.clientY + 18;
    if (x + rect.width > window.innerWidth - pad) x = event.clientX - rect.width - 18;
    if (y + rect.height > window.innerHeight - pad) y = event.clientY - rect.height - 18;
    element.style.left = `${Math.max(pad, Math.min(x, window.innerWidth - rect.width - pad))}px`;
    element.style.top = `${Math.max(pad, Math.min(y, window.innerHeight - rect.height - pad))}px`;
  }, []);

  const showTooltip = useCallback(
    (html, event) => {
      const element = activeTooltipRef.current;
      if (!element || !event) return;
      element.innerHTML = html;
      element.classList.add("is-visible");
      element.setAttribute("aria-hidden", "false");
      positionTooltip(event);
    },
    [positionTooltip],
  );

  const moveTooltip = useCallback(
    (event) => {
      const element = activeTooltipRef.current;
      if (!element || !event || !element.classList.contains("is-visible")) return;
      positionTooltip(event);
    },
    [positionTooltip],
  );

  const hideTooltip = useCallback(() => {
    const element = activeTooltipRef.current;
    if (!element) return;
    element.classList.remove("is-visible");
    element.setAttribute("aria-hidden", "true");
  }, []);

  /* ───────────────────────────── Hover sync ───────────────────────────── */

  const clearHover = useCallback(() => {
    if (hoveredRef.current !== null) {
      hoveredRef.current = null;
      setHovered(null);
    }
    hideTooltip();
  }, [hideTooltip]);

  useEffect(() => {
    let timer = null;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(clearHover, 140);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") clearHover();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [clearHover]);

  const hoverCountry = useCallback(
    (iso3, event) => {
      if (!iso3) return;
      const row = yearRowMap(yearRef.current).get(iso3);
      if (!row) return;
      if (hoveredRef.current !== iso3) {
        hoveredRef.current = iso3;
        setHovered(iso3);
      }
      showTooltip(countryTooltipHTML(row), event);
    },
    [showTooltip],
  );

  const leaveCountry = useCallback(
    (iso3) => {
      if (iso3 && hoveredRef.current && hoveredRef.current !== iso3) return;
      clearHover();
    },
    [clearHover],
  );

  /* ───────────────────────────── Year & playback ───────────────────────────── */

  const stopPlayback = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPlaying(false);
  }, []);

  const commitYear = useCallback(
    (next) => {
      clearHover();
      yearRef.current = next;
      setYearState(next);
    },
    [clearHover],
  );

  const setYear = useCallback(
    (value) => {
      stopPlayback();
      const next = Math.max(Y_MIN, Math.min(Y_MAX, Number(value)));
      if (!Number.isFinite(next) || next === yearRef.current) return;
      commitYear(next);
    },
    [stopPlayback, commitYear],
  );

  const startPlayback = useCallback(() => {
    if (timerRef.current) return;
    if (yearRef.current >= Y_MAX) commitYear(Y_MIN);
    setPlaying(true);
    timerRef.current = setInterval(() => {
      if (yearRef.current >= Y_MAX) {
        stopPlayback();
        return;
      }
      commitYear(yearRef.current + 1);
      if (yearRef.current >= Y_MAX) stopPlayback();
    }, 760);
  }, [commitYear, stopPlayback]);

  const togglePlayback = useCallback(() => {
    if (timerRef.current) stopPlayback();
    else startPlayback();
  }, [startPlayback, stopPlayback]);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );

  /* ───────────────────────────── Filters ───────────────────────────── */

  const setMetric = useCallback(
    (next) => {
      if (next === stateRef.current.metric) return;
      clearHover();
      setMetricState(next);
    },
    [clearHover],
  );

  const setScale = useCallback(
    (next) => {
      if (next === stateRef.current.scale) return;
      clearHover();
      setScaleState(next);
    },
    [clearHover],
  );

  const selectContinent = useCallback(
    (name) => {
      stopPlayback();
      const value = name || null;
      const current = stateRef.current.continent;
      const next = value !== null && value === current ? null : value;
      if (next === current) return;
      clearHover();
      setContinentState(next);
    },
    [stopPlayback, clearHover],
  );

  const value = {
    year,
    metric,
    scale,
    continent,
    hovered,
    playing,
    setYear,
    setMetric,
    setScale,
    selectContinent,
    togglePlayback,
    stopPlayback,
    hoverCountry,
    leaveCountry,
    clearHover,
    showTooltip,
    moveTooltip,
    hideTooltip,
    registerTooltipHost,
  };

  return (
    <PowerContext.Provider value={value}>
      {children}
      <div
        ref={setDefaultTooltip}
        class={TOOLTIP_CLASS}
        role="status"
        aria-live="polite"
        aria-hidden="true"
      />
    </PowerContext.Provider>
  );
}

// The enlarged chart opens in a modal <dialog>, which sits in the browser's
// top layer. Its charts need a tooltip inside the dialog so it paints above it.
export function PowerTooltipHost() {
  const { registerTooltipHost, clearHover } = usePower();
  const ref = useRef(null);

  useEffect(() => {
    registerTooltipHost(ref.current);
    return () => {
      registerTooltipHost(null);
      clearHover();
    };
  }, [registerTooltipHost, clearHover]);

  return <div ref={ref} class={TOOLTIP_CLASS} role="status" aria-live="polite" aria-hidden="true" />;
}

export function useCountryTooltip() {
  const { hoverCountry, leaveCountry, moveTooltip } = usePower();
  return { hoverCountry, leaveCountry, moveTooltip };
}

export { countryTooltipHTML, noDataTooltipHTML };
