"use client";
import { useState } from "react";

type Props = {
  text?: string;
  limit?: number;
  className?: string;
};

export default function ExpandableText({ text = "", limit = 320, className }: Props) {
  const [open, setOpen] = useState(false);
  const clean = text.replace(/<[^>]+>/g, "").trim();
  const needsToggle = clean.length > limit;
  const shown = open || !needsToggle ? clean : `${clean.slice(0, limit).trimEnd()}…`;

  return (
    <div className={className}>
      <p className="text-sm leading-relaxed text-zinc-300">{shown}</p>
      {needsToggle && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="mt-2 text-sm font-semibold text-[#f97316] hover:underline"
        >
          {open ? "Show less" : "+ Show more"}
        </button>
      )}
    </div>
  );
}
