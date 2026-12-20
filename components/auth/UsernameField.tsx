"use client";
import { forwardRef, useEffect } from "react";
import { AtSign, Check, Loader2, X } from "lucide-react";
import AuthField from "./AuthField";
import { isBlocking, useUsernameCheck, type UsernameCheckState } from "@/lib/use-username-check";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  /** the person's current username: typing it again isn't "taken" (profile page) */
  ignore?: string;
  /** extra error from the form (e.g. server said taken at submit time) */
  error?: string;
  onResult?: (r: UsernameCheckState) => void;
  autoFocus?: boolean;
};

/**
 * Username input with live availability: spinner while checking, green tick when free,
 * red "This username already exists" with one-click suggestions when taken.
 */
const UsernameField = forwardRef<HTMLInputElement, Props>(
  ({ value, onChange, label = "Username", ignore, error, onResult, autoFocus }, ref) => {
    const r = useUsernameCheck(value, { ignore });

    useEffect(() => {
      onResult?.(r);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [r.status, r.message]);

    const bad = isBlocking(r.status) || !!error;
    const adornment =
      r.status === "checking" ? (
        <Loader2 size={16} className="animate-spin text-zinc-500" />
      ) : r.status === "available" || r.status === "own" ? (
        <Check size={16} className="text-emerald-400" />
      ) : bad ? (
        <X size={16} className="text-red-400" />
      ) : null;

    return (
      <AuthField
        ref={ref}
        label={label}
        icon={AtSign}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={24}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        autoComplete="off"
        autoFocus={autoFocus}
        placeholder="naruto_fan"
        invalid={bad}
        adornment={adornment}
        hint={
          <div aria-live="polite" className="min-h-[1.1rem] space-y-1.5 pt-0.5">
            {error ? (
              <p className="text-xs text-red-400">{error}</p>
            ) : r.status === "idle" ? (
              <p className="text-xs text-zinc-600">3-24 letters, numbers or underscores. Shown on your comments.</p>
            ) : (
              <p
                className={cn(
                  "text-xs",
                  r.status === "available" && "text-emerald-400",
                  (r.status === "taken" || r.status === "reserved" || r.status === "invalid") && "text-red-400",
                  (r.status === "checking" || r.status === "own") && "text-zinc-500",
                  r.status === "error" && "text-amber-400"
                )}
              >
                {r.message}
              </p>
            )}
            {!error && r.status === "taken" && r.suggestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-zinc-500">Try:</span>
                {r.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onChange(s)}
                    className="rounded-full border border-[#f97316]/30 bg-[#f97316]/10 px-2.5 py-0.5 text-xs font-medium text-[#fdba74] transition hover:bg-[#f97316]/20"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        }
      />
    );
  }
);
UsernameField.displayName = "UsernameField";

export default UsernameField;
