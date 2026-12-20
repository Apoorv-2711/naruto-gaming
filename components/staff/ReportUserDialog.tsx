"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/providers/ToastProvider";
import { apiData } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const REASONS = ["Harassment or hate", "Spam or scams", "Inappropriate profile", "Impersonation", "Something else"];

/** Member-facing "report this person" dialog. Goes to the Hunter-nin queue. */
export default function ReportUserDialog({
  username,
  open,
  onOpenChange,
}: {
  username: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const toast = useToast();
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setReason(REASONS[0]);
      setDetails("");
    }
  }, [open]);

  async function submit() {
    setBusy(true);
    try {
      const text = details.trim() ? `${reason}: ${details.trim()}` : reason;
      await apiData(`/users/${encodeURIComponent(username)}/report`, {
        method: "POST",
        body: { reason: text.slice(0, 500) },
      });
      toast({ tone: "success", title: "Thanks for the report", description: "Our moderators will take a look." });
      onOpenChange(false);
    } catch (e: any) {
      toast({
        tone: "error",
        title: e?.status === 429 ? "Slow down a little" : "Couldn't send report",
        description: e?.message,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-2xl border-white/10 bg-[#161616] text-white">
        <DialogTitle>Report @{username}</DialogTitle>
        <DialogDescription className="text-zinc-400">What&apos;s the problem? Reports are only seen by moderators.</DialogDescription>
        <div className="flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setReason(r)}
              aria-pressed={reason === r}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                reason === r ? "border-[#f97316] bg-[#f97316]/15 text-[#fdba74]" : "border-white/10 text-zinc-300 hover:border-white/25"
              )}
            >
              {r}
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          value={details}
          maxLength={400}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Add details (optional)"
          className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm placeholder:text-zinc-600 focus:border-[#f97316]/60 focus:outline-none"
        />
        <div className="flex justify-end gap-2">
          <button onClick={() => onOpenChange(false)} className="h-10 rounded-full px-4 text-sm text-zinc-400 hover:text-white">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={busy}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy && <Loader2 size={14} className="animate-spin" />} Send report
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
