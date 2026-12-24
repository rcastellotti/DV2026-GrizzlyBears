// Returns the reader to where they were when they press "back".
//
// The browser does this by itself on ordinary sites. Here it scrolls before the
// new page is drawn, then keeps the footer in view while a longer page appears
// above it, so the reader ends up at the bottom. We save the position in each
// history entry and scroll to it once the page is there.
const settleTime = 1000; // Charts take a moment to reach their final height.
const readerMoves = ["wheel", "touchstart", "pointerdown", "keydown"];

let saveTimer;
let stopRestoring = () => {};

function save() {
  clearTimeout(saveTimer);
  history.replaceState({ ...history.state, scrollY: window.scrollY }, "");
}

export function restoreScroll() {
  stopRestoring();
  const target = history.state?.scrollY;
  if (target === undefined) return;

  const scroll = () => window.scrollTo({ top: target, behavior: "instant" });
  const resized = new ResizeObserver(scroll);
  const stop = () => {
    resized.disconnect();
    clearTimeout(timer);
    readerMoves.forEach((type) => removeEventListener(type, stop, true));
  };
  const timer = setTimeout(stop, settleTime);
  readerMoves.forEach((type) => addEventListener(type, stop, true));
  resized.observe(document.body);
  stopRestoring = stop;
  scroll();
}

export function rememberScroll() {
  history.scrollRestoration = "manual";
  addEventListener("scroll", () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 150);
  });
  // Before a link opens another page, and before the reader leaves the site.
  addEventListener("click", save, true);
  addEventListener("pagehide", save);
  // The entry has already changed here, so a save now would go to the wrong one.
  addEventListener("popstate", () => clearTimeout(saveTimer));
}
