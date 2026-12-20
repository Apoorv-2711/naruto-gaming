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
        <h2 className="text-xl font-bold text-[#f97316]">Team & roles</h2>
        <p className="mb-4 mt-1 max-w-2xl text-sm text-zinc-500">
          Find a member to make them a Hunter-nin (moderator), or to take the role away. Rikudo can also appoint Sennin.
          Bans and unbans are here too.
        </p>
        <MemberLookup basePath="/admin/team" initial={u} />
      </div>
      {u && <MemberPanel key={u.toLowerCase()} username={u} />}
    </div>
  );
}

export default function TeamPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
