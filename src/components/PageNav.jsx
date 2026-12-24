const basePath = import.meta.env.BASE_URL;

const pages = [
  { label: "Home", href: "" },
  { label: "Introduction", href: "introduction/" },
  { label: "Supply chain", href: "supply-chain/" },
  { label: "Real world", href: "real-world/" },
  { label: "Access", href: "access/" },
  { label: "Conclusion", href: "conclusion/" },
];

export function PageNav({ current, class: className = "" }) {
  const index = pages.findIndex((page) => page.href === current);
  const previous = index > 0 ? pages[index - 1] : null;
  const next = index >= 0 && index < pages.length - 1 ? pages[index + 1] : null;

  if (!previous && !next) return null;

  return (
    <nav
      aria-label="Chapter navigation"
      class={`flex items-center justify-between gap-4 border-t border-ink/25 pt-5 ${className}`}
    >
      {previous ? (
        <a
          class="inline-flex items-center gap-3 border border-ink bg-paper px-3 py-2 text-sm font-bold text-ink shadow-[3px_3px_0_rgba(24,24,24,0.12)] transition-colors hover:bg-desk"
          href={`${basePath}${previous.href}`}
        >
          <span aria-hidden="true" class="text-lg leading-none">
            ←
          </span>
          <span class="text-left">
            <span class="block text-[0.625rem] font-bold tracking-wide text-ink-faint uppercase">
              Previous
            </span>
            {previous.label}
          </span>
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a
          class="inline-flex items-center gap-3 border border-ink bg-paper px-3 py-2 text-sm font-bold text-ink shadow-[3px_3px_0_rgba(24,24,24,0.12)] transition-colors hover:bg-desk"
          href={`${basePath}${next.href}`}
        >
          <span class="text-right">
            <span class="block text-[0.625rem] font-bold tracking-wide text-ink-faint uppercase">
              Next
            </span>
            {next.label}
          </span>
          <span aria-hidden="true" class="text-lg leading-none">
            →
          </span>
        </a>
      ) : (
        <span />
      )}
    </nav>
  );
}
