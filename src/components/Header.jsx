import { SupplyChainFigure } from "./SupplyChainFigure.jsx";

const basePath = import.meta.env.BASE_URL;

export function Header() {
  return (
    <nav class="notebook-footer page-pad border-b border-ink/25 pt-2 pb-3">
      <div class="relative flex flex-wrap items-center justify-between gap-4 sm:gap-8">
        <div class="flex items-center gap-3">
          <SupplyChainFigure />
          <a
            class="font-bold text-ink underline decoration-(--notebook-blue) underline-offset-4 hover:no-underline"
            href={basePath}
          >
            ~/home
          </a>
        </div>
        <div class="flex flex-wrap items-center gap-4 sm:gap-8">
        <a
          class="font-bold text-ink underline decoration-(--notebook-blue) underline-offset-4 hover:no-underline"
          href={`${basePath}assignment1/`}
        >
          Assignment 1
        </a>
        <a
          class="font-bold text-ink underline decoration-(--notebook-blue) underline-offset-4 hover:no-underline"
          href={`${basePath}assignment2/`}
        >
          Assignment 2
        </a>
        </div>
      </div>
    </nav>
  );
}
