import Link from "next/link";
import { ChevronDown, Search, X } from "lucide-react";

export const FILTER_KEYS = [
  "type",
  "status",
  "rated",
  "score",
  "season",
  "language",
  "sort",
] as const;

export type FilterKey = (typeof FILTER_KEYS)[number];
type Option = [value: string, label: string];

export const FILTERS: { name: FilterKey; label: string; options: Option[] }[] =
  [
    {
      name: "type",
      label: "Type",
      options: [
        ["tv", "TV"],
        ["movie", "Movie"],
        ["ova", "OVA"],
        ["ona", "ONA"],
        ["special", "Special"],
        ["music", "Music"],
      ],
    },
    {
      name: "status",
      label: "Status",
      options: [
        ["completed", "Finished Airing"],
        ["releasing", "Currently Airing"],
        ["not_yet_aired", "Not yet aired"],
      ],
    },
    {
      name: "rated",
      label: "Rating",
      options: [
        ["g", "G"],
        ["pg", "PG"],
        ["pg_13", "PG-13"],
        ["r_17", "R"],
        ["r_plus", "R+"],
        ["rx", "Rx"],
      ],
    },
    {
      name: "score",
      label: "Score",
      options: [
        ["10", "10 · Masterpiece"],
        ["9", "9 · Great"],
        ["8", "8 · Very Good"],
        ["7", "7 · Good"],
        ["6", "6 · Fine"],
        ["5", "5 · Average"],
        ["4", "4 · Bad"],
        ["3", "3 · Very Bad"],
        ["2", "2 · Horrible"],
        ["1", "1 · Appalling"],
      ],
    },
    {
      name: "season",
      label: "Season",
      options: [
        ["spring", "Spring"],
        ["summer", "Summer"],
        ["fall", "Fall"],
        ["winter", "Winter"],
      ],
    },
    {
      name: "language",
      label: "Language",
      options: [
        ["sub", "Subbed"],
        ["dub", "Dubbed"],
      ],
    },
    {
      name: "sort",
      label: "Sort by",
      options: [
        ["updated_date", "Recently Updated"],
        ["added_date", "Recently Added"],
        ["release_date", "Released Date"],
        ["trending", "Trending"],
        ["title_az", "Name A-Z"],
        ["avg_score", "Score"],
        ["mal_score", "MAL Score"],
        ["most_viewed", "Most Watched"],
        ["most_followed", "Most Followed"],
        ["episode_count", "Number of Episodes"],
      ],
    },
  ];

const selectClass =
  "h-10 w-full cursor-pointer appearance-none rounded-lg border border-white/10 bg-[#13131f] pl-3 pr-9 text-sm text-white transition-colors hover:border-white/20 focus:border-[#f97316] focus:outline-none focus:ring-1 focus:ring-[#f97316]";

type Props = {
  q: string;
  values: Partial<Record<FilterKey, string>>;
  /** Builds a /search URL for the given query and filters (page resets to 1). */
  hrefFor: (next: {
    q: string;
    values: Partial<Record<FilterKey, string>>;
  }) => string;
};

/** Keyword + filter panel. Works as a plain GET form, so it needs no JavaScript. */
export default function SearchFilters({ q, values, hrefFor }: Props) {
  const active = FILTERS.filter((f) => values[f.name]);

  return (
    <section className="space-y-4 rounded-2xl border border-white/5 bg-[#171726] p-4 sm:p-5">
      <form method="get" action="/search" className="space-y-4">
        <label className="relative block">
          <span className="sr-only">Search by title</span>
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search by title…"
            className="h-11 w-full rounded-lg border border-white/10 bg-[#13131f] pl-10 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#f97316] focus:outline-none focus:ring-1 focus:ring-[#f97316]"
          />
        </label>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 xl:grid-cols-4">
          {FILTERS.map((f) => (
            <label key={f.name} className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                {f.label}
              </span>
              <span className="relative block">
                <select
                  name={f.name}
                  defaultValue={values[f.name] ?? ""}
                  className={selectClass}
                >
                  <option value="">Any</option>
                  {f.options.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />
              </span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/5 pt-4">
          <Link
            href={hrefFor({ q, values: {} })}
            className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
          >
            Reset
          </Link>
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#f97316] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#f94f31]"
          >
            <Search size={15} />
            Apply filters
          </button>
        </div>
      </form>

      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-white/5 pt-4">
          <span className="text-xs text-zinc-500">Active:</span>
          {active.map((f) => {
            const label =
              f.options.find(([v]) => v === values[f.name])?.[1] ??
              values[f.name];
            const rest = { ...values };
            delete rest[f.name];
            return (
              <Link
                key={f.name}
                href={hrefFor({ q, values: rest })}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f97316]/15 py-1 pl-3 pr-2 text-xs font-medium text-[#fdba74] transition-colors hover:bg-[#f97316]/25"
              >
                <span className="text-zinc-400">{f.label}:</span> {label}
                <X size={13} />
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
