"use client";
import { Loader2, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatusTabs<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div role="tablist" className="inline-flex rounded-full bg-white/[0.06] p-1">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-8 rounded-full px-4 text-xs font-semibold transition",
            value === o.value ? "bg-[#f97316] text-white shadow" : "text-zinc-400 hover:text-white"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10">
        <Inbox size={24} className="text-zinc-500" />
      </div>
      <p className="mt-4 text-base font-semibold text-white">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-zinc-500">{text}</p>}
    </div>
  );
}

export function LoadMore({ show, loading, onClick }: { show: boolean; loading: boolean; onClick: () => void }) {
  if (!show) return null;
  return (
    <div className="flex justify-center pt-2">
      <button
        onClick={onClick}
        disabled={loading}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-medium transition hover:bg-white/10 disabled:opacity-60"
      >
        {loading && <Loader2 size={14} className="animate-spin" />} Load more
      </button>
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
      <span>{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="rounded-full bg-red-500/80 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500">
          Try again
        </button>
      )}
    </div>
  );
}

export function Reasons({ items }: { items: string[] }) {
  if (!items?.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {items.map((r, i) => (
        <li key={i} className="max-w-full truncate rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-300" title={r}>
          {r}
        </li>
      ))}
    </ul>
  );
}
