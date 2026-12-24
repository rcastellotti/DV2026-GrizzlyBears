import { PlainTable } from "./PlainTable";

// Common names that differ from the ones in the data.
const aliases = {
  ARE: "uae emirates",
  CZE: "czech republic",
  GBR: "uk great britain england",
  NLD: "holland",
  TUR: "türkiye",
  USA: "usa us america",
};
// "Cote" also finds "Côte d'Ivoire".
const plain = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

export function findCountries(rows, query) {
  const wanted = plain(query);
  return rows.filter(({ iso3, name }) => plain(`${name} ${aliases[iso3] ?? ""}`).includes(wanted));
}

export function SearchBox({ query, onQuery }) {
  return (
    <label class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold text-ink">
      Find a country
      <input
        type="search"
        value={query}
        onInput={(event) => onQuery(event.currentTarget.value)}
        class="min-w-0 flex-1 border border-ink bg-paper px-2 py-1 font-normal sm:max-w-64"
      />
    </label>
  );
}

export function CountryTable({ rows, columns, label }) {
  return rows.length ? (
    <PlainTable class="max-h-96" rows={rows} columns={columns} label={label} />
  ) : (
    <p class="border border-ink/25 p-2 text-xs">No country with this name in the data.</p>
  );
}
