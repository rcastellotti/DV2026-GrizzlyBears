function ExternalLink(props) {
  return <a {...props} target="_blank" rel="noopener noreferrer" />;
}

export function About() {
  return (
    <section class="px-[72px] max-[1120px]:px-[52px] max-[920px]:px-[30px] max-[620px]:px-[18px] flex-1 py-8 sm:py-10">
      <div class="mb-4 border-b border-ink/25 pb-2 sm:mb-6">
        <h1 id="about-title" class="text-2xl font-bold">
          About
        </h1>
      </div>
      <div class="space-y-5 text-xs leading-relaxed text-ink-soft sm:text-sm">
        <p>
          A{" "}
          <ExternalLink class="text-ink-soft" href="https://corsi.unige.it/en/off.f/2025/ins/83997">
            Data Visualization
          </ExternalLink>{" "}
          project by <b>GrizzlyBears</b> — Academic Year 2026/2027.
        </p>

        <section class="space-y-2 [&_a]:text-ink-soft">
          <h2 class="text-base font-bold text-ink">Research methodology</h2>
          <p>
            Getting hold of good data on the AI supply chain is even harder than we expected. Plenty
            of data is available for investors behind paywalls or paid services such as{" "}
            <b>Bloomberg</b> and <b>Morgan Stanley Research</b>, or specialist publications like{" "}
            <b>SemiAnalysis</b>. A notable exception is{" "}
            <ExternalLink href="https://epoch.ai/data">
              <b>Epoch AI</b>
            </ExternalLink>
            , a research institute publishing free-access datasets.
          </p>
          <p>
            We consulted <b>U.S. Census Bureau</b>, <b>FRED</b> from the{" "}
            <b>Federal Reserve Bank of St. Louis</b>, reports from the <b>OECD</b>, the{" "}
            <b>International Energy Agency (IEA)</b>, and the{" "}
            <b>Bank for International Settlements (BIS)</b> for overviews and in some cases to
            access datasets published (U.S. Census).
          </p>
          <p>
            We found a plethora of low-effort AI-generated websites and github repositories with
            defective data citing dubious sources. Newspaper articles in well-known publication,such
            as the <b>Financial Times</b> help understand phenomena and trends, but unfortunately do
            not provide datasets.{" "}
          </p>
          <p>
            Public company filings are, obviously, easier to get hold of. Figuring out what’s behind
            the headline numbers takes a bit more digging. A data center joint venture can take on
            the debt while the company using the facility commits to a long-term lease or provides a
            guarantee. <i>Shadow borrowing</i>, as experts in the field refer to it and{" "}
            <i>circular financing</i> further muddy the waters. A brief overview of our
            understanding of these practices can be found in{" "}
            <ExternalLink href="https://github.com/rcastellotti/DV2026-GrizzlyBears/issues/40">
              issue #40
            </ExternalLink>{" "}
            (TODO cleanup).
          </p>
          <p>
            We work with the data we can get hold of and link to the sources, which we additionally
            report below, for every visualization.
          </p>
          <p class="font-bold text-ink">Resources</p>
          <ul class="list-disc space-y-1 pl-5">
            <li>
              <ExternalLink href="https://example.com/lorem-ipsum">
                Lorem ipsum dolor sit amet
              </ExternalLink>
            </li>
            <li>
              <ExternalLink href="https://example.com/consectetur">
                Consectetur adipiscing elit
              </ExternalLink>
            </li>
            <li>
              <ExternalLink href="https://example.com/eiusmod">Sed do eiusmod tempor</ExternalLink>
            </li>
            <li>
              <ExternalLink href="https://example.com/incididunt">
                Incididunt ut labore et dolore
              </ExternalLink>
            </li>
          </ul>
        </section>
        <h3 class="text-sm font-bold text-ink">AI Usage Disclosure</h3>
        <p>
          We used <a href="https://api-docs.deepseek.com/news/news261017/">Deepseek v4.1-flash</a>{" "}
          via an <a href="https://opencode.ai/console/go">OpenCode Go</a> subscription, to help with
          styling, elaborate data extraction scripts, extract data from PDFs, create d3.js chart
          components and to help spot typos and mistakes, all content has been reviewed by us and
          copy was entirely written by us.
        </p>
        <section class="space-y-2 [&_a]:text-ink-soft">
          <h2 class="text-base font-bold text-ink">Technical details</h2>
          <p>
            The data extractors live in the{" "}
            <ExternalLink href={`${__REPO__}/tree/HEAD/extractors`}>
              <code>extractors</code>
            </ExternalLink>{" "}
            folder (for example{" "}
            <ExternalLink href={`${__REPO__}/blob/HEAD/extractors/capexes.py`}>
              <code>capexes.py</code>
            </ExternalLink>{" "}
            for quarterly capex and{" "}
            <ExternalLink href={`${__REPO__}/blob/HEAD/extractors/bond_issuance.py`}>
              <code>bond_issuance.py</code>
            </ExternalLink>{" "}
            for bond issuance) and in the{" "}
            <ExternalLink href={`${__REPO__}/blob/HEAD/main.ipynb`}>
              <code>main.ipynb</code> notebook
            </ExternalLink>
            , and the <ExternalLink href={`${__REPO__}/blob/HEAD/README.md`}>README</ExternalLink>{" "}
            explains how to run the project. The scripts and the rest of the project’s code are
            released under the{" "}
            <ExternalLink href={`${__REPO__}/blob/HEAD/LICENSE`}>MIT license</ExternalLink>.
          </p>
          <p>
            We encourage you to reproduce our experiments. Start with <code>nix develop</code>. The{" "}
            <ExternalLink href={`${__REPO__}/blob/HEAD/flake.nix`}>project flake</ExternalLink> pins
            the tools and dependencies so you can use the very same environment we do. See the{" "}
            <ExternalLink href="https://nix.dev/concepts/flakes.html">
              Nix flake documentation
            </ExternalLink>{" "}
            for more on how that works.
          </p>
          <p>
            The site uses <ExternalLink href="https://preactjs.com/">Preact</ExternalLink> for its
            pages and <ExternalLink href="https://d3js.org/">D3.js</ExternalLink> for the charts, it
            is styled with <ExternalLink href="https://tailwindcss.com">Tailwind CSS</ExternalLink>,
            our build tool of choice is <ExternalLink href="https://vite.dev/">Vite</ExternalLink>,
            and we are using the <ExternalLink href="https://bun.com/">Bun</ExternalLink> runtime.
            The data extraction scripts are in{" "}
            <ExternalLink href="https://www.python.org/">Python</ExternalLink>. The website is
            hosted by{" "}
            <ExternalLink href="https://docs.github.com/en/pages">GitHub Pages</ExternalLink>, but
            you probably already knew that. We stand on the shoulder of giants and incredible
            open-source communities.
          </p>
          <p>
            We welcome pull requests, issues, remarks and feedback in our{" "}
            <ExternalLink href="https://github.com/rcastellotti/DV2026-GrizzlyBears">
              GitHub
            </ExternalLink>{" "}
            repository, where you can also ask questions should you decide to extend or remix our
            work.
          </p>
        </section>

        <p>
          <b>Happy Hacking</b> 🧸 🐻
          <br />
          GB, RC, VP, ES
        </p>
      </div>
    </section>
  );
}
