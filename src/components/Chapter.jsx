import { PageNav } from "@/components/PageNav";

export function Chapter({ number, title, lede, current, children }) {
  return (
    <section class="px-[72px] max-[1120px]:px-[52px] max-[920px]:px-[30px] max-[620px]:px-[18px] py-8 sm:py-10">
      <header class="mb-6 border-b border-ink/25 pb-4 sm:mb-8">
        <p class="text-xs font-bold tracking-[0.12em] text-ink-faint uppercase">
          Chapter {number}
        </p>
        <h1 class="mt-1 text-2xl font-bold sm:text-3xl">{title}</h1>
        {lede && <p class="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft">{lede}</p>}
      </header>
      <div class="mx-auto flex w-full max-w-4xl flex-col gap-10">
        {children}
        <PageNav current={current} />
      </div>
    </section>
  );
}

export function Topic({ title, children }) {
  return (
    <section class="space-y-4">
      <h2 class="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}
