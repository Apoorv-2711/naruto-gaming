"use client";
import React, { useRef, useState } from "react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import InsideHoverCard from "./InsideHoverCard";

type Props = {
  id: string | null | undefined;
  children: React.ReactNode;
};

/**
 * Wraps any anime trigger (poster, link, row) with the quick-info hover card.
 * The card's top-left corner lands on the trigger's center.
 */
export default function HoverPreview({ id, children }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  const measure = (open: boolean) => {
    if (open && ref.current) {
      const r = ref.current.getBoundingClientRect();
      setBox({ w: r.width, h: r.height });
    }
  };

  return (
    <HoverCard openDelay={0} closeDelay={0} onOpenChange={measure}>
      <HoverCardTrigger asChild>
        <span ref={ref} className="block w-fit max-w-full">
          {children}
        </span>
      </HoverCardTrigger>
      <HoverCardContent
        side="bottom"
        align="start"
        alignOffset={box.w / 2}
        sideOffset={-box.h / 2}
        avoidCollisions={false}
        className="dark min-w-[350px] w-min bg-[#49494929] text-white rounded-lg border-none bg-opacity-60 backdrop-blur-lg p-0 m-0"
      >
        <InsideHoverCard id={id ?? null} />
      </HoverCardContent>
    </HoverCard>
  );
}
