import { useEffect, useState } from "preact/hooks";

/**
 * Measure a chart frame and keep the width in sync with container resizes.
 * Resizes are debounced by 140 ms so dragging a window does not rebuild the
 * D3 scenes on every frame; charts treat a width change as a resize and
 * redraw without animation.
 */
export function useChartWidth(frameRef, minWidth = 250) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;

    let timer = null;
    const apply = (value) => {
      const next = Math.max(minWidth, Math.floor(value));
      setWidth((previous) => (previous === next ? previous : next));
    };

    const initial = element.getBoundingClientRect().width;
    if (initial > 0) apply(initial);

    const observer = new ResizeObserver(([entry]) => {
      clearTimeout(timer);
      timer = setTimeout(() => apply(entry.contentRect.width), 140);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [frameRef, minWidth]);

  return width;
}
