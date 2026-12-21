import Link from "next/link";
import AnimeSearchRow, { SearchAnime } from "@/components/AnimeSearchRow";
import Genres from "@/components/Genres";
import Top10 from "@/components/Top10";
import { getHomeData } from "@/actions/home-data";
import SearchFilters, {
  FILTER_KEYS,
  FilterKey,
} from "@/components/SearchFilters";
import { ScrapedAnimeSearchResult } from "@/types/scrapper/animeSearch";

type SearchParams = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

async function getResults(
  params: SearchParams,
): Promise<ScrapedAnimeSearchResult | null> {
  const q = one(params.q);

  const qs = new URLSearchParams({ q, page: one(params.page) || "1" });
  for (const key of FILTER_KEYS) {
    const v = one(params[key]);
    if (v) qs.set(key, v);
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/narutogaming/search?${qs.toString()}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const json = await res.json();
    return (json.data as ScrapedAnimeSearchResult) ?? null;
  } catch {
    return null;
  }
}

/** Page numbers to show: first, last, and a window around the current page. */
function pageWindow(current: number, total: number): (number | "…")[] {
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export default async function SearchPage(props: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await props.searchParams;
  const q = one(params.q);
  const page = Math.max(1, Number(one(params.page)) || 1);
  const data = await getResults(params);
  const home = await getHomeData();
  const genres = home?.data?.genres;
  const top10 = home?.data?.top10Animes;

  const values: Partial<Record<FilterKey, string>> = {};
  for (const key of FILTER_KEYS) {
    const v = one(params[key]);
    if (v) values[key] = v;
  }

  const hrefFor = ({
    q,
    values,
    page = 1,
  }: {
    q: string;
    values: Partial<Record<FilterKey, string>>;
    page?: number;
  }) => {
    const qs = new URLSearchParams();
    if (q) qs.set("q", q);
    if (page > 1) qs.set("page", String(page));
    for (const key of FILTER_KEYS) {
      if (values[key]) qs.set(key, values[key]!);
    }
    const query = qs.toString();
    return query ? `/search?${query}` : "/search";
  };
  const buildHref = (targetPage: number) =>
    hrefFor({ q, values, page: targetPage });

  return (
    <div className="min-h-[calc(100dvh-56px)] pt-[56px] text-white sm:pt-[70px]">
      <div className="page-container grid gap-8 py-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <header className="space-y-1">
            <h1 className="text-2xl font-bold text-[#f97316]">
              {q ? (
                <>
                  Search results for:{" "}
                  <em className="not-italic text-white">{q}</em>
                </>
              ) : (
                "Browse Anime"
              )}
            </h1>
            {data && (
              <p className="text-sm text-zinc-400">
                Page {data.currentPage}
                {data.totalPages ? ` of ${data.totalPages}` : ""}
              </p>
            )}
          </header>

          <SearchFilters q={q} values={values} hrefFor={hrefFor} />

          {!data && (
            <p className="py-16 text-center text-zinc-400">
              Search is unavailable right now. Please try again.
            </p>
          )}

          {data && data.animes.length === 0 && (
            <p className="py-16 text-center text-zinc-400">
              {q ? (
                <>
                  No anime matched <span className="text-white">{q}</span> with
                  these filters.
                </>
              ) : (
                "No anime matches these filters."
              )}
            </p>
          )}

          {data && data.animes.length > 0 && (
            <ul className="divide-y divide-white/5">
              {(data.animes as SearchAnime[]).map((anime, idx) => (
                <AnimeSearchRow key={`${anime.id}-${idx}`} anime={anime} />
              ))}
            </ul>
          )}

          {data && data.totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex flex-wrap items-center justify-center gap-2 pt-4"
            >
              {page > 1 && (
                <Link
                  href={buildHref(page - 1)}
                  className="rounded-md bg-white/10 px-3 py-2 text-sm hover:bg-white/20"
                >
                  ‹ Prev
                </Link>
              )}
              {pageWindow(page, data.totalPages).map((p, i) =>
                p === "…" ? (
                  <span key={`gap-${i}`} className="px-2 text-zinc-500">
                    …
                  </span>
                ) : (
                  <Link
                    key={p}
                    href={buildHref(p)}
                    aria-current={p === page ? "page" : undefined}
                    className={`rounded-md px-3 py-2 text-sm ${
                      p === page
                        ? "bg-[#f97316] font-semibold text-white"
                        : "bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    {p}
                  </Link>
                ),
              )}
              {data.hasNextPage && (
                <Link
                  href={buildHref(page + 1)}
                  className="rounded-md bg-white/10 px-3 py-2 text-sm hover:bg-white/20"
                >
                  Next ›
                </Link>
              )}
            </nav>
          )}
        </div>
        <aside className="min-w-0 space-y-8 xl:sticky xl:top-20 xl:self-start">
          {genres && genres.length > 0 && <Genres genresData={genres} />}
          {top10 && <Top10 top10Data={top10} />}
        </aside>
      </div>
    </div>
  );
}
