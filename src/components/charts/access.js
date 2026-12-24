import { utcFormat } from "d3";
import { useEffect, useRef, useState } from "preact/hooks";

export function usePlotWidth() {
  const plot = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(plot.current);
    return () => observer.disconnect();
  }, []);

  return [plot, width];
}

const dayMonthYear = utcFormat("%-d %B %Y");
export const formatDay = (isoDate) => dayMonthYear(new Date(isoDate));
