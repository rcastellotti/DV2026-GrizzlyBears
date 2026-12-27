import { useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "preact/hooks";
import { OpenChart } from "@/openChart";

// Round dots with wide gaps. The browser's own dotted underline is too tight to tell
// from a plain one, and CSS cannot space it, so the dots are a background.
export const dotted =
  "bg-[radial-gradient(circle,var(--color-ink)_1.1px,transparent_1.4px)] bg-[length:6px_4px] bg-bottom-left bg-repeat-x pb-[3px] no-underline";

const openDelay = 120;
const closeDelay = 180;

// A link to a source that also shows the answer in a small note, for words that make
// the reader ask "which one?". Dotted, so that it differs from a plain link.
// With `chart` instead of `href`, the link enlarges the chart with that id.
// With a mouse the note opens on hover and a click follows the link. On a touch screen
// the first tap opens the note and the second follows the link. Focus works like hover.
export function QuickAnswer({ href, chart, answer, children }) {
  const id = useId();
  const openChart = useContext(OpenChart);
  const link = useRef(null);
  const note = useRef(null);
  const timer = useRef(null);
  const pointerY = useRef(null);
  const firstTap = useRef(false);
  const [open, setOpen] = useState(false);

  const set = (value, delay = 0) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(value), delay);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  // The note goes above the line that was pointed at, over text already read. It goes
  // below when there is no room.
  useLayoutEffect(() => {
    if (!open) return;
    const box = note.current;
    const parent = box.offsetParent.getBoundingClientRect();
    const lines = [...link.current.getClientRects()];
    const line = lines.find(({ bottom }) => pointerY.current <= bottom) ?? lines[0];
    const left = Math.min(line.left - parent.left, parent.width - box.offsetWidth);
    const above = line.top - box.offsetHeight;
    box.style.left = `${Math.max(0, left)}px`;
    box.style.top = `${(above >= 0 ? above : line.bottom) - parent.top}px`;

    const onPointerDown = ({ target }) => {
      if (!link.current.contains(target) && !box.contains(target)) set(false);
    };
    const onKeyDown = ({ key }) => key === "Escape" && set(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <span
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        if (!open) pointerY.current = event.clientY;
        set(true, openDelay);
      }}
      onPointerLeave={(event) => event.pointerType === "mouse" && set(false, closeDelay)}
    >
      <a
        ref={link}
        href={chart ? `#${chart}` : href}
        aria-describedby={id}
        class={dotted}
        onPointerDown={(event) => {
          firstTap.current = event.pointerType !== "mouse" && !open;
          pointerY.current = event.clientY;
        }}
        onClick={(event) => {
          if (firstTap.current) {
            firstTap.current = false;
            event.preventDefault();
            event.stopPropagation(); // the router follows links on its own
            set(true);
          } else if (chart) {
            event.preventDefault();
            set(false);
            openChart(chart);
          }
        }}
        onFocus={() => {
          if (firstTap.current || !link.current.matches(":focus-visible")) return;
          pointerY.current = null;
          set(true);
        }}
        onBlur={() => set(false)}
      >
        {children}
      </a>
      <span
        ref={note}
        id={id}
        role="tooltip"
        class={`absolute z-20 w-max max-w-[min(20rem,100%)] py-1 ${open ? "block" : "hidden"}`}
      >
        <span class="block border border-ink bg-paper px-2.5 py-1.5 text-left text-xs leading-snug font-normal text-ink shadow-[3px_3px_0_rgb(0_0_0/0.12)]">
          {answer}
          <span class="mt-1 hidden text-ink-soft pointer-coarse:block">
            Tap the words again to open the {chart ? "chart" : "source"}.
          </span>
        </span>
      </span>
    </span>
  );
}
