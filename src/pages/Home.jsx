import { PageNav } from "@/components/PageNav";

const basePath = import.meta.env.BASE_URL;

export function Home() {
  return (
    <section class="px-[72px] max-[1120px]:px-[52px] max-[920px]:px-[30px] max-[620px]:px-[18px] relative isolate flex flex-1 flex-col py-4">
      <div class="flex justify-end">
        <div class="text-right text-xs text-ink-soft">
          <p class="text-ink-faint">a project by:</p>
          <ul class="font-bold text-ink">
            <li>Gianluca Bottiglieri</li>
            <li>Roberto Castellotti</li>
            <li>Virginia Passalacqua</li>
            <li>Edoardo Siri</li>
          </ul>
          <p class="text-ink-faint">assisted by Deepseek v4.1-flash</p>
        </div>
      </div>

      <div class="flex min-h-80 flex-1 flex-col items-center justify-center py-10 text-center sm:min-h-104 sm:py-24">
        <h1 class=" max-w-4xl text-3xl leading-tight font-bold tracking-tight text-ink text-balance sm:text-5xl">
          AI: an industry of bottlenecks
        </h1>

        <p class="mt-5 max-w-2xl text-sm leading-relaxed text-justify text-ink-soft">
          What makes the AI boom possible, and what could slow it down? We use data and
          visualizations to explore where the AI supply chain depends on specialized equipment,
          critical minerals, and electricity.
        </p>

        <div class="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <a
            class="inline-block border border-ink bg-ink px-4 py-2 tracking-[0.04em] text-paper uppercase hover:bg-blue hover:text-ink text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-graphite"
            href={`${basePath}introduction/`}
          >
            Start reading
          </a>
          <a
            class="inline-block border border-ink bg-paper px-4 py-2 tracking-[0.04em] text-ink uppercase hover:bg-amber text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-graphite"
            href="#present"
          >
            View as deck
          </a>
          <p class="text-xs text-ink-faint">
            or{" "}
            <a class="text-ink-soft" href={`${basePath}about/`}>
              learn about the project
            </a>
          </p>
        </div>
      </div>
      <PageNav current="" class="mt-4" />
    </section>
  );
}
