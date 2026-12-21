import { render } from "preact";
import { LocationProvider, Route, Router } from "preact-iso";
import { Home } from "./pages/Home";
import { AssignmentOne } from "./pages/AssignmentOne";
import { AssignmentTwo } from "./pages/AssignmentTwo";
import { AssignmentThree } from "./pages/AssignmentThree";
import { ChartPage } from "./pages/ChartPage";
import { About } from "./pages/About";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "./styles.css";

const basePath = import.meta.env.BASE_URL;

function App() {
  return (
    <LocationProvider>
      <div class="px-[22px] pt-7 pb-[52px] max-[920px]:px-4 max-[920px]:pt-[18px] max-[920px]:pb-10 max-[620px]:p-0">
        <main class="relative mx-auto flex min-h-[calc(100svh-86px)] w-full max-w-[1240px] flex-col border border-ink bg-paper shadow-[6px_6px_0_rgba(24,24,24,0.14)] max-[920px]:min-h-[calc(100svh-58px)] max-[620px]:min-h-svh max-[620px]:border-x-0 max-[620px]:shadow-none">
          <Header />
          <Router>
            <Route path={basePath} component={Home} />
            <Route path={`${basePath}assignment1/`} component={AssignmentOne} />
            <Route path={`${basePath}assignment2/`} component={AssignmentTwo} />
            <Route path={`${basePath}assignment3/`} component={AssignmentThree} />
            <Route path={`${basePath}charts/:slug/`} component={ChartPage} />
            <Route path={`${basePath}about/`} component={About} />
          </Router>
          <Footer />
        </main>
      </div>
    </LocationProvider>
  );
}

render(<App />, document.getElementById("app"));
