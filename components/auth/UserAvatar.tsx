"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const GRADIENTS = [
  "from-[#f97316] to-[#f94f31]",
  "from-pink-500 to-orange-400",
  "from-amber-400 to-orange-600",
  "from-rose-500 to-fuchsia-600",
  "from-orange-500 to-yellow-400",
  "from-red-500 to-orange-500",
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Profile picture, or initials on a colour derived from the name (stable per user). */
export default function UserAvatar({
  name,
  src,
  className,
}: {
  name?: string | null;
  src?: string | null;
  className?: string;
}) {
  const label = (name || "?").trim();
  const initials = label
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  return (
    <Avatar className={cn("h-9 w-9 ring-1 ring-white/10", className)}>
      {src ? <AvatarImage src={src} alt={label} referrerPolicy="no-referrer" /> : null}
      <AvatarFallback
        className={cn(
          "bg-gradient-to-br font-bold text-white",
          GRADIENTS[hash(label) % GRADIENTS.length]
        )}
      >
        {initials || "?"}
      </AvatarFallback>
    </Avatar>
  );
}
