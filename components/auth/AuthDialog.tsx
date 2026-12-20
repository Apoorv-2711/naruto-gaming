"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Lock, Mail, Sparkles, User } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { cn } from "@/lib/utils";
import AuthField from "./AuthField";
import UsernameField from "./UsernameField";
import { isBlocking, slugifyUsername, type UsernameCheckState } from "@/lib/use-username-check";

export type AuthMode = "signin" | "signup";

type Props = {
  open: boolean;
  mode: AuthMode;
  reason?: string;
  onModeChange: (m: AuthMode) => void;
  onOpenChange: (open: boolean) => void;
};

const PERKS = [
  { title: "Build your watchlist", text: "Save anime and track what you're watching." },
  { title: "Pick up where you left off", text: "Resume any episode on any device." },
  { title: "Join the discussion", text: "Comment, reply and react to episodes." },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function passwordScore(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return pw.length === 0 ? 0 : Math.max(1, s);
}
const STRENGTH = [
  { label: "", color: "" },
  { label: "Weak", color: "bg-red-500" },
  { label: "Okay", color: "bg-amber-500" },
  { label: "Good", color: "bg-lime-500" },
  { label: "Strong", color: "bg-emerald-500" },
];

export default function AuthDialog({ open, mode, reason, onModeChange, onOpenChange }: Props) {
  const { signIn, signUp } = useAuth();
  const toast = useToast();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [uname, setUname] = useState<UsernameCheckState>({ status: "idle", message: "", suggestions: [] });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const firstField = useRef<HTMLInputElement>(null);

  const isSignup = mode === "signup";
  const score = passwordScore(password);

  // Fresh form each time the dialog opens or the tab changes.
  useEffect(() => {
    if (!open) return;
    setFormError("");
    setErrors({});
    setPassword("");
    const t = setTimeout(() => firstField.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [open, mode]);

  function validate() {
    const e: Record<string, string> = {};
    if (isSignup && name.trim().length < 2) e.name = "Tell us what to call you (2+ characters).";
    if (isSignup) {
      if (!username.trim()) e.username = "Pick a username.";
      else if (isBlocking(uname.status)) e.username = uname.message;
    }
    if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email address.";
    if (password.length < 8) e.password = "Use at least 8 characters.";
    else if (password.length > 128) e.password = "That's too long (128 max).";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (busy) return;
    setFormError("");
    if (!validate()) return;
    setBusy(true);
    try {
      if (isSignup) {
        await signUp({ name: name.trim(), email: email.trim(), password, username: username.trim() });
        toast({ tone: "success", title: "Welcome to Naruto Gaming! 🍥", description: "Your account is ready." });
      } else {
        await signIn({ email: email.trim(), password });
        toast({ tone: "success", title: "Welcome back!", description: "You're signed in." });
      }
      onOpenChange(false);
      setName("");
      setUsername("");
      setUsernameTouched(false);
      setEmail("");
      setPassword("");
    } catch (err: any) {
      const code = err?.code as string | undefined;
      if (code === "USER_ALREADY_EXISTS" || code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
        setErrors({ email: "An account with this email already exists." });
      } else if (code === "USERNAME_TAKEN" || code === "USERNAME_INVALID" || code === "USERNAME_RESERVED") {
        // lost a race for the name between the live check and submit
        setErrors({ username: err.message });
      } else {
        setFormError(err?.message || "Something went wrong. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[94dvh] w-[calc(100%-1.5rem)] max-w-[900px] gap-0 overflow-y-auto overflow-x-hidden rounded-2xl border-white/10 bg-[#0f0f0f] p-0 text-white shadow-[0_0_80px_-20px_rgba(249,115,22,0.45)] sm:rounded-2xl"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogTitle className="sr-only">
          {isSignup ? "Create your Naruto Gaming account" : "Sign in to Naruto Gaming"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Sign in or create an account to use your watchlist and comment. Browsing and watching
          never require an account.
        </DialogDescription>

        <div className="grid md:grid-cols-[1fr_1.05fr]">
          {/* ───────── brand panel ───────── */}
          <aside className="relative hidden overflow-hidden bg-gradient-to-br from-[#f97316]/30 via-[#1b0f08] to-[#0f0f0f] p-8 md:flex md:flex-col md:justify-between">
            <motion.div
              aria-hidden
              className="absolute -right-24 -top-24 size-72 rounded-full bg-[#f97316]/30 blur-3xl"
              animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              aria-hidden
              className="absolute -bottom-28 -left-16 size-72 rounded-full bg-pink-500/20 blur-3xl"
              animate={{ scale: [1.1, 1, 1.1], opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* dotted texture */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />

            <div className="relative flex items-center gap-2.5">
              <Image src="/logo.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" />
              <span className="text-lg font-extrabold tracking-tight">
                Naruto <span className="text-[#f97316]">Gaming</span>
              </span>
            </div>

            <div className="relative my-8 space-y-6">
              <div className="relative mx-auto flex size-28 items-center justify-center">
                <motion.span
                  aria-hidden
                  className="absolute inset-0 rounded-full border border-[#f97316]/40"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                  style={{ borderStyle: "dashed" }}
                />
                <motion.span
                  aria-hidden
                  className="absolute inset-3 rounded-full bg-[#f97316]/10 ring-1 ring-[#f97316]/30"
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Image src="/logo.png" alt="" width={64} height={64} className="relative h-16 w-16 object-contain drop-shadow-[0_0_18px_rgba(249,115,22,0.8)]" />
                </motion.div>
              </div>

              <div className="space-y-2 text-center">
                <h2 className="text-2xl font-extrabold leading-tight">
                  Your anime.
                  <br />
                  <span className="bg-gradient-to-r from-[#fdba74] via-[#f97316] to-[#f94f31] bg-clip-text text-transparent">
                    Your list. Your voice.
                  </span>
                </h2>
              </div>

              <ul className="space-y-3">
                {PERKS.map(({ title, text }, i) => (
                  <motion.li
                    key={title}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.1 }}
                    className="flex items-center gap-4 rounded-xl bg-white/[0.04] p-3 pl-4 ring-1 ring-white/5 backdrop-blur-sm"
                  >
                    {/* same numbering as the Trending list: bold white, zero-padded */}
                    <span className="w-8 shrink-0 text-2xl font-bold tabular-nums text-white">
                      {(i + 1).toString().padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{title}</p>
                      <p className="text-xs text-zinc-400">{text}</p>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </div>

            <p className="relative text-center text-xs text-zinc-500">
              No account needed to browse &amp; watch. Ever.
            </p>
          </aside>

          {/* ───────── form panel ───────── */}
          <section className="relative p-6 sm:p-8">
            {/* mobile brand */}
            <div className="mb-5 flex items-center gap-2.5 md:hidden">
              <Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8 object-contain" />
              <span className="text-base font-extrabold tracking-tight">
                Naruto <span className="text-[#f97316]">Gaming</span>
              </span>
            </div>

            {/* tabs */}
            <div role="tablist" aria-label="Account" className="relative mb-6 grid grid-cols-2 rounded-full bg-white/[0.05] p-1">
              {(["signin", "signup"] as const).map((m) => (
                <button
                  key={m}
                  role="tab"
                  type="button"
                  aria-selected={mode === m}
                  onClick={() => onModeChange(m)}
                  className={cn(
                    "relative z-10 h-9 rounded-full text-sm font-semibold transition-colors",
                    mode === m ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  {mode === m && (
                    <motion.span
                      layoutId="auth-tab"
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] shadow-[0_4px_20px_-4px_rgba(249,115,22,0.7)]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  {m === "signin" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
              >
                <h3 className="text-2xl font-bold">
                  {isSignup ? "Join the village" : "Welcome back"}
                </h3>
                <p className="mt-1 text-sm text-zinc-400">
                  {isSignup
                    ? "Create a free account in seconds."
                    : "Sign in to continue your journey."}
                </p>

                {reason && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#f97316]/25 bg-[#f97316]/10 px-3.5 py-2.5 text-sm text-[#fdba74]">
                    <Sparkles size={16} className="mt-0.5 shrink-0" />
                    <span>{reason}</span>
                  </div>
                )}

                <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
                  {isSignup && (
                    <AuthField
                      ref={firstField}
                      label="Display name"
                      icon={User}
                      autoComplete="nickname"
                      placeholder="Naruto Uzumaki"
                      maxLength={50}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        // suggest a username from the name until the person edits it themselves
                        if (!usernameTouched) {
                          const slug = slugifyUsername(e.target.value);
                          setUsername(slug.length >= 3 ? slug : ""); // don't flash an error while they're still typing
                        }
                      }}
                      error={errors.name}
                    />
                  )}
                  {isSignup && (
                    <UsernameField
                      value={username}
                      onChange={(v) => {
                        setUsername(v);
                        setUsernameTouched(true);
                        setErrors((er) => ({ ...er, username: "" }));
                      }}
                      onResult={setUname}
                      error={errors.username}
                    />
                  )}
                  <AuthField
                    ref={isSignup ? undefined : firstField}
                    label="Email"
                    icon={Mail}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={errors.email}
                  />
                  <AuthField
                    label="Password"
                    icon={Lock}
                    type="password"
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    placeholder={isSignup ? "At least 8 characters" : "Your password"}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={errors.password}
                    hint={
                      isSignup && password ? (
                        <div className="flex items-center gap-2 pt-1">
                          <div className="flex flex-1 gap-1">
                            {[1, 2, 3, 4].map((i) => (
                              <span
                                key={i}
                                className={cn(
                                  "h-1 flex-1 rounded-full bg-white/10 transition-colors",
                                  i <= score && STRENGTH[score].color
                                )}
                              />
                            ))}
                          </div>
                          <span className="w-12 text-right text-[11px] text-zinc-400">
                            {STRENGTH[score].label}
                          </span>
                        </div>
                      ) : null
                    }
                  />

                  {formError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
                    >
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="group relative inline-flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#f97316] to-[#f94f31] text-sm font-bold text-white shadow-[0_8px_30px_-8px_rgba(249,115,22,0.8)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f97316]/30 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <span
                      aria-hidden
                      className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                    />
                    {busy ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        {isSignup ? "Creating account…" : "Signing in…"}
                      </>
                    ) : isSignup ? (
                      "Create my account"
                    ) : (
                      "Sign in"
                    )}
                  </button>
                </form>

                <p className="mt-5 text-center text-sm text-zinc-400">
                  {isSignup ? "Already have an account?" : "New here?"}{" "}
                  <button
                    type="button"
                    onClick={() => onModeChange(isSignup ? "signin" : "signup")}
                    className="font-semibold text-[#f97316] hover:text-[#fdba74] hover:underline"
                  >
                    {isSignup ? "Sign in" : "Create an account"}
                  </button>
                </p>
                <p className="mt-3 text-center text-[11px] text-zinc-600">
                  Google &amp; more sign-in options coming soon
                </p>
              </motion.div>
            </AnimatePresence>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
