/* eslint-disable @next/next/no-img-element */
"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Plain <img> (poster hosts vary) with a logo fallback if it fails to load. */
export default function Poster({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const broken = !src || failed;
  return (
    <img
      src={broken ? "/logo.png" : src!}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("h-full w-full", broken ? "object-contain p-8 opacity-40" : "object-cover", className)}
    />
  );
}
