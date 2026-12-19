import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Proxies the quick-info (qtip) data for the hover cards.
 * GET /api/anime/info?id=<anime-id>  ->  { anime: { name, malscore, quality, episodes, type, description, aired, status, genres, ... } }
 */
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const apiBase = process.env.NEXT_PUBLIC_API_URL;
  if (!apiBase) {
    return NextResponse.json(
      { error: "NEXT_PUBLIC_API_URL is not configured" },
      { status: 500 }
    );
  }

  try {
    const upstream = await fetch(
      `${apiBase}/narutogaming/qtip/${encodeURIComponent(id)}`,
      { cache: "no-store" }
    );
    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Failed to load anime info" },
        { status: upstream.status === 404 ? 404 : 502 }
      );
    }

    const json = await upstream.json();
    return NextResponse.json(json.data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch {
    return NextResponse.json({ error: "API unreachable" }, { status: 502 });
  }
}
