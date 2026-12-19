"use server";

export type SearchPreviewItem = {
  id: string | null;
  name: string | null;
  jname: string | null;
  poster: string | null;
  type: string | null;
  duration: string | null;
  episodes: { sub: number | null; dub: number | null };
};

/** Top matches for the navbar dropdown. Uses the working search API. */
export async function getSearchPreview(
  q: string,
): Promise<SearchPreviewItem[]> {
  const query = q.trim();
  if (!query) return [];

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/narutogaming/search?q=${encodeURIComponent(query)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return [];
    const json = await res.json();
    return ((json.data?.animes ?? []) as SearchPreviewItem[]).slice(0, 6);
  } catch {
    return [];
  }
}
