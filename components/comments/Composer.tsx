"use client";
import { useEffect, useRef, useState } from "react";
import { EyeOff, Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export const COMMENT_MAX = 2000;

type Props = {
  onSubmit: (body: string, isSpoiler: boolean) => Promise<void>;
  onCancel?: () => void;
  placeholder?: string;
  submitLabel?: string;
  initialBody?: string;
  initialSpoiler?: boolean;
  autoFocus?: boolean;
  /** hide the spoiler toggle (edit mode keeps it, replies keep it too) */
  className?: string;
};

/** Auto-growing textarea with spoiler toggle, counter and Ctrl/Cmd+Enter to send. */
export default function Composer({
  onSubmit,
  onCancel,
  placeholder = "Share your thoughts…",
  submitLabel = "Post",
  initialBody = "",
  initialSpoiler = false,
  autoFocus,
  className,
}: Props) {
  const [body, setBody] = useState(initialBody);
  const [spoiler, setSpoiler] = useState(initialSpoiler);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 260)}px`;
  }, [body]);

  useEffect(() => {
    if (autoFocus) {
      const el = ref.current;
      el?.focus();
      el?.setSelectionRange(el.value.length, el.value.length);
    }
  }, [autoFocus]);

  const trimmed = body.trim();
  const tooLong = body.length > COMMENT_MAX;
  const canSend = trimmed.length > 0 && !tooLong && !busy;

  async function send() {
    if (!canSend) return;
    setBusy(true);
    try {
      await onSubmit(trimmed, spoiler);
      setBody("");
      setSpoiler(false);
    } catch {
      /* parent shows the error; keep the text so nothing is lost */
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={cn(
        "rounded-xl border border-white/10 bg-white/[0.04] p-3 transition focus-within:border-[#f97316]/60 focus-within:bg-white/[0.06] focus-within:ring-4 focus-within:ring-[#f97316]/10",
        className
      )}
    >
      <textarea
        ref={ref}
        rows={2}
        value={body}
        placeholder={placeholder}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            send();
          }
          if (e.key === "Escape" && onCancel) onCancel();
        }}
        aria-label={placeholder}
        className="block w-full resize-none bg-transparent text-sm leading-relaxed text-white placeholder:text-zinc-500 focus:outline-none"
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setSpoiler((s) => !s)}
          aria-pressed={spoiler}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition",
            spoiler
              ? "border-[#f97316]/60 bg-[#f97316]/15 text-[#fdba74]"
              : "border-white/10 text-zinc-400 hover:border-white/25 hover:text-white"
          )}
        >
          <EyeOff size={13} /> Spoiler
        </button>
        <div className="flex items-center gap-2">
          {body.length > COMMENT_MAX * 0.8 && (
            <span className={cn("text-xs tabular-nums", tooLong ? "text-red-400" : "text-zinc-500")}>
              {body.length}/{COMMENT_MAX}
            </span>
          )}
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="h-8 rounded-full px-3 text-xs font-medium text-zinc-400 transition hover:text-white"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={send}
            disabled={!canSend}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-4 text-xs font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
