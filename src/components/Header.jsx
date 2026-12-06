import { SupplyChainFigure } from "@/components/SupplyChainFigure.jsx";

const basePath = import.meta.env.BASE_URL;

export function Header() {
  return (
    <nav class="bg-paper border-b border-ink px-[72px] max-[1120px]:px-[52px] max-[920px]:px-[30px] max-[620px]:px-[18px] pt-2 pb-3">
      <div class="relative flex flex-wrap items-center justify-between gap-4 sm:gap-8">
        <div class="flex items-center gap-3">
          <SupplyChainFigure />
          <a
            class="font-bold text-ink underline decoration-graphite underline-offset-4 hover:no-underline"
            href={basePath}
          >
            AI: an industry of bottlenecks
          </a>
        </div>
        <div class="flex flex-wrap items-center gap-4 sm:gap-8">
          <a
            class="font-bold text-ink underline decoration-graphite underline-offset-4 hover:no-underline"
            href={`${basePath}assignment1/`}
          >
            Assignment 1
          </a>
          <a
            class="font-bold text-ink underline decoration-graphite underline-offset-4 hover:no-underline"
            href={`${basePath}assignment2/`}
          >
            Assignment 2
          </a>
        </div>
      </div>
    </nav>
  );
}
