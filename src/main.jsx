import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { LocationProvider, Route, Router } from "preact-iso";
import { Home } from "./pages/Home";
import { Introduction } from "./pages/Introduction";
import { SupplyChain } from "./pages/SupplyChain";
import { RealWorld } from "./pages/RealWorld";
import { Conclusion } from "./pages/Conclusion";
import { ChartPage } from "./pages/ChartPage";
import { About } from "./pages/About";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PresentMode } from "@/components/Deck";
import "./styles.css";

const basePath = import.meta.env.BASE_URL;
const presentHash = /^#present(?:-(\d+))?$/;

function App() {
  const [hash, setHash] = useState(() => window.location.hash);
  const shellRef = useRef(null);
  const deckOpen = presentHash.test(hash);

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    if (!deckOpen) return;

    const previousOverflow = document.documentElement.style.overflow;
    shell.inert = true;
    shell.setAttribute("aria-hidden", "true");
    document.documentElement.style.overflow = "hidden";
    return () => {
      shell.inert = false;
      shell.removeAttribute("aria-hidden");
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [deckOpen]);

  const match = presentHash.exec(hash);
  const startSlide = match ? Math.max(0, Number(match[1] ?? 1) - 1) : 0;

  return (
    <LocationProvider>
      <div
        ref={shellRef}
        class="px-[22px] pt-7 pb-[52px] max-[920px]:px-4 max-[920px]:pt-[18px] max-[920px]:pb-10 max-[620px]:p-0"
      >
        <main class="relative mx-auto flex min-h-[calc(100svh-86px)] w-full max-w-[1240px] flex-col border border-ink bg-paper shadow-[6px_6px_0_rgba(24,24,24,0.14)] max-[920px]:min-h-[calc(100svh-58px)] max-[620px]:min-h-svh max-[620px]:border-x-0 max-[620px]:shadow-none">
          <Header />
          <Router>
            <Route path={basePath} component={Home} />
            <Route path={`${basePath}introduction/`} component={Introduction} />
            <Route path={`${basePath}supply-chain/`} component={SupplyChain} />
            <Route path={`${basePath}real-world/`} component={RealWorld} />
            <Route path={`${basePath}conclusion/`} component={Conclusion} />
            <Route path={`${basePath}charts/:slug/`} component={ChartPage} />
            <Route path={`${basePath}about/`} component={About} />
          </Router>
          <Footer />
        </main>
      </div>
      {deckOpen && <PresentMode key={hash} start={startSlide} />}
    </LocationProvider>
  );
}

render(<App />, document.getElementById("app"));
