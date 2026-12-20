"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

/** "Find a member by username" box. Navigates to `${basePath}?u=<name>`. */
export default function MemberLookup({ basePath, initial = "" }: { basePath: string; initial?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const clean = value.trim().replace(/^@/, "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (clean) router.push(`${basePath}?u=${encodeURIComponent(clean)}`);
      }}
      className="flex w-full max-w-lg gap-2"
    >
      <div className="relative flex-1">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="Username"
          placeholder="Find a member by username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#f97316]/70 focus:outline-none focus:ring-4 focus:ring-[#f97316]/10"
        />
      </div>
      <button
        type="submit"
        disabled={!clean}
        className="h-11 rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-6 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
      >
        Look up
      </button>
    </form>
  );
}
