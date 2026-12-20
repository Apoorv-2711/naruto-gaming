"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const DAY_CHOICES = [1, 3, 7, 14, 30, 90];

export type ActionValues = { reason: string; days: number };

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: React.ReactNode;
  confirmLabel: string;
  tone?: "primary" | "danger";
  /** ask for a reason (3-300 chars). Default true. */
  reason?: boolean | "optional";
  askDays?: boolean;
  busy?: boolean;
  onConfirm: (v: ActionValues) => void;
};

/** One confirm dialog for every staff action: optional reason, optional mute length. */
export default function ActionDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  tone = "primary",
  reason = true,
  askDays = false,
  busy,
  onConfirm,
}: Props) {
  const [text, setText] = useState("");
  const [days, setDays] = useState(3);

  useEffect(() => {
    if (open) {
      setText("");
      setDays(3);
    }
  }, [open]);

  const trimmed = text.trim();
  const needsReason = reason === true;
  const valid = (!needsReason || trimmed.length >= 3) && (!trimmed || trimmed.length >= 3);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-2xl border-white/10 bg-[#161616] text-white">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="text-zinc-400">{description ?? "This is recorded in the audit log."}</DialogDescription>

        {askDays && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Mute for</p>
            <div className="flex flex-wrap gap-2">
              {DAY_CHOICES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  aria-pressed={days === d}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                    days === d
                      ? "border-[#f97316] bg-[#f97316]/15 text-[#fdba74]"
                      : "border-white/10 text-zinc-300 hover:border-white/25"
                  )}
                >
                  {d === 1 ? "1 day" : `${d} days`}
                </button>
              ))}
            </div>
          </div>
        )}

        {reason && (
          <div>
            <label htmlFor="staff-reason" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Reason {reason === "optional" && <span className="font-normal normal-case text-zinc-600">(optional)</span>}
            </label>
            <textarea
              id="staff-reason"
              rows={3}
              maxLength={300}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Explain why (shown to other staff)"
              className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm placeholder:text-zinc-600 focus:border-[#f97316]/60 focus:outline-none focus:ring-4 focus:ring-[#f97316]/10"
            />
            <p className="mt-1 text-right text-[11px] text-zinc-600">{text.length}/300</p>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button onClick={() => onOpenChange(false)} className="h-10 rounded-full px-4 text-sm text-zinc-400 hover:text-white">
            Cancel
          </button>
          <button
            onClick={() => onConfirm({ reason: trimmed, days })}
            disabled={busy || !valid}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50",
              tone === "danger"
                ? "bg-red-500 hover:bg-red-400"
                : "bg-gradient-to-r from-[#f97316] to-[#f94f31] hover:brightness-110"
            )}
          >
            {busy && <Loader2 size={14} className="animate-spin" />} {confirmLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
