import { useState } from "preact/hooks";
import { companiesOf, companyOf, CompanyMark, regionNames } from "./companies";

// Every dense chart uses these buttons. One that is on has a solid border. One
// that is off is faded and starts with a plus, because pressing it adds something.
export function Toggle({ on, onToggle, class: className = "", children }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      class={`inline-flex cursor-pointer items-center gap-1 border border-ink/50 px-1.5 py-0.5 text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 aria-[pressed=false]:border-dashed aria-[pressed=false]:text-ink-soft ${className}`}
    >
      {!on && <span aria-hidden="true">+</span>}
      <span class={`inline-flex items-center gap-1 ${on ? "" : "opacity-60"}`}>{children}</span>
    </button>
  );
}

export function ToggleRow({ title, children }) {
  return (
    <div role="group" aria-label={title} class="flex items-start gap-1.5 text-xs">
      <span class="w-20 shrink-0 border border-transparent py-0.5 font-bold text-ink">{title}</span>
      <div class="flex min-w-0 flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

// A set of names that are switched on.
export function useChoices(initial) {
  const [chosen, setChosen] = useState(() => new Set(initial));
  const toggle = (id) =>
    setChosen((previous) => {
      const next = new Set(previous);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  return { has: (id) => chosen.has(id), toggle, set: (ids) => setChosen(new Set(ids)) };
}

// Which companies the reader has switched off, out of those in `models`.
export function useCompanies(models) {
  const all = companiesOf(models.map(({ organization }) => organization));
  const [off, setOff] = useState(() => new Set());
  const inRegion = (region) => all.filter((company) => company.region === region);
  const isOff = (company) => off.has(company.name);

  return {
    all,
    isOff,
    isOn: ({ organization }) => !isOff(companyOf(organization)),
    regionIsOn: (region) => inRegion(region).some((company) => !isOff(company)),
    toggle: ({ name }) =>
      setOff((previous) => {
        const next = new Set(previous);
        if (!next.delete(name)) next.add(name);
        return next;
      }),
    toggleRegion: (region) =>
      setOff((previous) => {
        const next = new Set(previous);
        const members = inRegion(region);
        const hide = members.some(({ name }) => !next.has(name));
        members.forEach(({ name }) => (hide ? next.add(name) : next.delete(name)));
        return next;
      }),
    showAll: () => setOff(new Set()),
    hideAll: () => setOff(new Set(all.map(({ name }) => name))),
    changed: off.size > 0,
  };
}

// The key of the companies, where each name is a button. `drawn` are the models on
// the chart. A company without any is left out, unless the reader switched it off.
export function CompanyFilter({ companies, drawn, children }) {
  const visible = new Set(companiesOf(drawn.map(({ organization }) => organization)));
  const regions = Object.entries(regionNames).filter(([region]) =>
    companies.all.some((company) => company.region === region),
  );

  return (
    <div class="mt-3 space-y-1.5 text-xs text-ink-soft">
      {children}
      {regions.map(([region, name]) => (
        <div
          key={region}
          role="group"
          aria-label={`${name} companies`}
          class="flex items-start gap-1.5"
        >
          <span class="w-20 shrink-0">
            <Toggle
              on={companies.regionIsOn(region)}
              onToggle={() => companies.toggleRegion(region)}
              class="font-bold"
            >
              {name}
            </Toggle>
          </span>
          <div class="flex min-w-0 flex-wrap gap-1.5">
            {companies.all
              .filter(
                (company) =>
                  company.region === region && (visible.has(company) || companies.isOff(company)),
              )
              .map((company) => (
                <Toggle
                  key={company.name}
                  on={!companies.isOff(company)}
                  onToggle={() => companies.toggle(company)}
                >
                  <CompanyMark organization={company.ids[0]} />
                  {company.name}
                </Toggle>
              ))}
          </div>
        </div>
      ))}
      <p class="flex flex-wrap gap-x-4 gap-y-1 pt-1">
        <span>Press a name to add or remove it.</span>
        <button type="button" class="cursor-pointer underline" onClick={companies.hideAll}>
          Remove all companies
        </button>
        {companies.changed && (
          <button type="button" class="cursor-pointer underline" onClick={companies.showAll}>
            Show all companies
          </button>
        )}
      </p>
    </div>
  );
}
