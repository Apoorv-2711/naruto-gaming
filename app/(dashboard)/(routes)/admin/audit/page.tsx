"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import AuditRow from "@/components/staff/AuditRow";
import { EmptyState, ErrorBox, LoadMore } from "@/components/staff/bits";
import { useAuditLog } from "@/lib/staff-queries";
import { AUDIT_ACTIONS } from "@/lib/staff";
import { cn } from "@/lib/utils";

function Inner() {
  const router = useRouter();
  const target = (useSearchParams().get("target") ?? "").trim();
  const [action, setAction] = useState("");
  const q = useAuditLog(action, target);
  const rows = q.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#f97316]">Audit log</h2>
        <p className="mt-1 text-sm text-zinc-500">Every staff action, newest first. This can&apos;t be edited.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[{ value: "", label: "Everything" }, ...AUDIT_ACTIONS].map((a) => (
          <button
            key={a.value || "all"}
            onClick={() => setAction(a.value)}
            aria-pressed={action === a.value}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
              action === a.value
                ? "border-[#f97316] bg-[#f97316]/15 text-[#fdba74]"
                : "border-white/10 text-zinc-300 hover:border-white/25 hover:text-white"
            )}
          >
            {a.label}
          </button>
        ))}
      </div>

      {target && (
        <div className="inline-flex items-center gap-2 rounded-full border border-[#f97316]/30 bg-[#f97316]/10 py-1 pl-3.5 pr-1.5 text-xs text-[#fdba74]">
          Filtered to one account or comment
          <button
            aria-label="Clear filter"
            onClick={() => router.push("/admin/audit")}
            className="inline-flex size-6 items-center justify-center rounded-full hover:bg-white/10"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {q.isPending ? (
        <Skeleton className="h-64 w-full rounded-2xl bg-white/10" />
      ) : q.isError ? (
        <ErrorBox message={(q.error as Error).message} onRetry={() => q.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState title="No entries" text="Nothing matches this filter yet." />
      ) : (
        <>
          <ul className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-[#161616] px-5">
            {rows.map((e) => <AuditRow key={e.id} entry={e} />)}
          </ul>
          <LoadMore show={!!q.hasNextPage} loading={q.isFetchingNextPage} onClick={() => q.fetchNextPage()} />
        </>
      )}
    </div>
  );
}

export default function AuditPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
