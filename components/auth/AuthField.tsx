"use client";
import { forwardRef, useState } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<"input"> & {
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: React.ReactNode;
  /** red border without an error line (the caller renders its own message in `hint`) */
  invalid?: boolean;
  /** small element pinned to the right inside the input (status icon, etc.) */
  adornment?: React.ReactNode;
};

/** Labelled input with a leading icon and (for passwords) a show/hide toggle. */
const AuthField = forwardRef<HTMLInputElement, Props>(
  ({ label, icon: Icon, error, hint, invalid, adornment, type, className, id, ...props }, ref) => {
    const [show, setShow] = useState(false);
    const isPassword = type === "password";
    const inputId = id ?? `field-${label.toLowerCase().replace(/\s+/g, "-")}`;
    const bad = !!error || !!invalid;

    return (
      <div className="space-y-1.5">
        <label htmlFor={inputId} className="text-xs font-medium text-zinc-400">
          {label}
        </label>
        <div className="group relative">
          <Icon
            size={16}
            className={cn(
              "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors group-focus-within:text-[#f97316]",
              bad && "text-red-400"
            )}
          />
          <input
            ref={ref}
            id={inputId}
            type={isPassword && show ? "text" : type}
            aria-invalid={bad}
            aria-describedby={error ? `${inputId}-err` : undefined}
            className={cn(
              "h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-3 text-sm text-white placeholder:text-zinc-600 transition",
              "focus:border-[#f97316]/70 focus:bg-white/[0.07] focus:outline-none focus:ring-4 focus:ring-[#f97316]/10",
              (isPassword || adornment) && "pr-11",
              bad && "border-red-500/60 focus:border-red-500/70 focus:ring-red-500/10",
              className
            )}
            {...props}
          />
          {adornment && (
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2">{adornment}</span>
          )}
          {isPassword && (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/10 hover:text-white"
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>
        {error ? (
          <p id={`${inputId}-err`} className="text-xs text-red-400">
            {error}
          </p>
        ) : (
          hint
        )}
      </div>
    );
  }
);
AuthField.displayName = "AuthField";

export default AuthField;
