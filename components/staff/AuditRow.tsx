import Link from "next/link";
import { ACTION_TEXT } from "@/lib/staff";
import { timeAgo } from "@/lib/time";
import type { AuditEntry } from "@/types/staff";

const SKIP = new Set(["authorId", "reports", "email"]);

function chips(d: Record<string, unknown> | null): string[] {
  if (!d) return [];
  const out: string[] = [];
  for (const [k, v] of Object.entries(d)) {
    if (v === null || v === undefined || v === "" || SKIP.has(k)) continue;
    if (k === "from" || k === "to") continue;
    if (k === "until") out.push(`until ${new Date(String(v)).toLocaleDateString("en", { month: "short", day: "numeric" })}`);
    else if (k === "days") out.push(`${v} day${v === 1 ? "" : "s"}`);
    else out.push(String(v));
  }
  if (d.from && d.to) out.unshift(`${d.from} → ${d.to}`);
  return out;
}

/** One line of the audit log: "alice banned bob · reason chips · 3h ago". */
export default function AuditRow({ entry: e }: { entry: AuditEntry }) {
  const verb = ACTION_TEXT[e.action] ?? e.action;
  const actor = e.actorUsername ? (
    <Link href={`/admin/team?u=${e.actorUsername}`} className="font-semibold text-white hover:text-[#fdba74]">@{e.actorUsername}</Link>
  ) : (
    <span className="font-semibold text-zinc-400">System</span>
  );
  const target =
    e.targetType === "user" && e.targetUsername ? (
      <Link href={`/admin/team?u=${e.targetUsername}`} className="font-semibold text-white hover:text-[#fdba74]">@{e.targetUsername}</Link>
    ) : e.targetType === "comment" ? (
      <span className="text-zinc-300">a comment</span>
    ) : (
      <span className="text-zinc-300">{e.targetType}</span>
    );
  const extra = chips(e.details);

  return (
    <li className="py-3.5">
      <p className="text-sm text-zinc-300">
        {actor} {verb} {target}
        <span className="ml-2 text-xs text-zinc-600">{timeAgo(e.createdAt)}</span>
      </p>
      {extra.length > 0 && (
        <p className="mt-1.5 flex flex-wrap gap-1.5">
          {extra.map((c, i) => (
            <span key={i} className="max-w-full truncate rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-zinc-400" title={c}>
              {c}
            </span>
          ))}
        </p>
      )}
    </li>
  );
}
