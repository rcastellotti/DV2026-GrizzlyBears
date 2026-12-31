import { render } from "preact";
import { useState } from "preact/hooks";
import { LocationProvider, Route, Router } from "preact-iso";
import { Home } from "./pages/Home";
import { Introduction } from "./pages/Introduction";
import { SupplyChain } from "./pages/SupplyChain";
import { RealWorld } from "./pages/RealWorld";
import { Access } from "./pages/Access";
import { Conclusion } from "./pages/Conclusion";
import { About } from "./pages/About";
import { ChartDialog } from "@/components/ChartDialog";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PowerProvider } from "@/components/PowerProvider";
import { OpenChart } from "./openChart";
import { rememberScroll, restoreScroll } from "./scrollPosition";
import "d3-transition";
import "./styles.css";

const basePath = import.meta.env.BASE_URL;

function App() {
  const [enlarged, setEnlarged] = useState(null);
  const close = () => setEnlarged(null);
  const onRouteChange = () => {
    close();
    restoreScroll();
  };

  return (
    <LocationProvider>
      <PowerProvider>
        <OpenChart.Provider value={setEnlarged}>
          <div class="px-[22px] pt-7 pb-[52px] max-[920px]:px-4 max-[920px]:pt-[18px] max-[920px]:pb-10 max-[620px]:p-0">
            <main class="relative mx-auto flex min-h-[calc(100svh-86px)] w-full max-w-[1240px] flex-col border border-ink bg-paper shadow-[6px_6px_0_rgba(24,24,24,0.14)] max-[920px]:min-h-[calc(100svh-58px)] max-[620px]:min-h-svh max-[620px]:border-x-0 max-[620px]:shadow-none">
              <Header />
              <Router onRouteChange={onRouteChange}>
                <Route path={basePath} component={Home} />
                <Route path={`${basePath}introduction/`} component={Introduction} />
                <Route path={`${basePath}supply-chain/`} component={SupplyChain} />
                <Route path={`${basePath}real-world/`} component={RealWorld} />
                <Route path={`${basePath}access/`} component={Access} />
                <Route path={`${basePath}conclusion/`} component={Conclusion} />
                <Route path={`${basePath}about/`} component={About} />
              </Router>
              <Footer />
              {enlarged && <ChartDialog slug={enlarged} onClose={close} />}
            </main>
          </div>
        </OpenChart.Provider>
      </PowerProvider>
    </LocationProvider>
  );
}

rememberScroll();
render(<App />, document.getElementById("app"));
restoreScroll();
