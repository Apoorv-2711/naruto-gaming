"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import MemberLookup from "@/components/staff/MemberLookup";
import MemberPanel from "@/components/staff/MemberPanel";

function Inner() {
  const u = (useSearchParams().get("u") ?? "").trim().replace(/^@/, "");
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#f97316]">Members</h2>
        <p className="mb-4 mt-1 text-sm text-zinc-500">Look someone up to see their record and take action.</p>
        <MemberLookup basePath="/mod/members" initial={u} />
      </div>
      {u && <MemberPanel key={u.toLowerCase()} username={u} />}
    </div>
  );
}

export default function MembersPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
