"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal } from "lucide-react";
import { getSearchPreview } from "@/actions/search-preview";

export function SearchBar({ className }: { className?: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  // wait for a pause in typing before asking the API
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value.trim()), 300);
    return () => clearTimeout(t);
  }, [value]);

  const { data, isFetching } = useQuery({
    queryKey: ["searchPreview", debounced],
    queryFn: () => getSearchPreview(debounced),
    enabled: debounced.length > 1,
    staleTime: 60_000,
  });
  const items = debounced.length > 1 ? (data ?? []) : [];

  // Ctrl/⌘ + K or "/" focuses the search box
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (
        (e.key === "k" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "/" && !typing)
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // close the dropdown on any click outside the search box
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const openAnime = (id: string) => {
    setOpen(false);
    inputRef.current?.blur();
    router.push(`/anime/${id}`);
  };

  const openResults = (q: string) => {
    setOpen(false);
    inputRef.current?.blur();
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const picked = active >= 0 ? items[active] : undefined;
      if (picked?.id) openAnime(picked.id);
      else if (value.trim()) openResults(value.trim());
    }
  };

  const showDropdown = open && debounced.length > 1;

  return (
    <div ref={boxRef} className={`relative w-full ${className ?? ""}`}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) openResults(value.trim());
        }}
        className="flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 pl-4 pr-1.5 backdrop-blur-md transition-colors focus-within:border-[#f97316]/70 focus-within:bg-white/10"
      >
        <Search size={16} className="shrink-0 text-zinc-500" />
        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search anime…"
          aria-label="Search anime"
          aria-expanded={showDropdown}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd className="hidden shrink-0 rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 md:inline-block">
          ⌘K
        </kbd>
        <Link
          href="/search"
          aria-label="Browse with filters"
          title="Browse with filters"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-zinc-200 transition-colors hover:bg-[#f97316] hover:text-white"
        >
          <SlidersHorizontal size={14} />
        </Link>
      </form>

      {showDropdown && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-xl border border-white/10 bg-[#171726]/95 shadow-2xl backdrop-blur-md"
        >
          {items.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-zinc-400">
              {isFetching ? "Searching…" : `No matches for “${debounced}”`}
            </p>
          ) : (
            <ul className="max-h-[420px] overflow-y-auto py-1">
              {items.map((a, i) => (
                <li
                  key={`${a.id}-${i}`}
                  role="option"
                  aria-selected={i === active}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => a.id && openAnime(a.id)}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${
                      i === active ? "bg-white/10" : "hover:bg-white/5"
                    }`}
                  >
                    <span className="h-14 w-10 shrink-0 overflow-hidden rounded bg-white/10">
                      {a.poster && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={a.poster}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">
                        {a.name}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-400">
                        {a.type && <span>{a.type}</span>}
                        {a.type && a.duration && (
                          <span className="text-zinc-600">•</span>
                        )}
                        {a.duration && <span>{a.duration}</span>}
                        {a.episodes?.sub ? (
                          <span className="rounded bg-green-600/80 px-1 text-[10px] font-semibold text-white">
                            SUB {a.episodes.sub}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => openResults(debounced)}
            className="flex w-full items-center justify-between border-t border-white/10 px-4 py-2.5 text-sm text-[#fdba74] transition-colors hover:bg-white/5"
          >
            <span>See all results for “{debounced}”</span>
            <span aria-hidden>↵</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default SearchBar;
