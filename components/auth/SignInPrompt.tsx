"use client";
import { LogIn, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/providers/AuthProvider";

/** Friendly wall for pages that only make sense with an account. */
export default function SignInPrompt({
  title,
  text,
  emoji = "🍥",
}: {
  title: string;
  text: string;
  emoji?: string;
}) {
  const { openAuth } = useAuth();
  return (
    <div className="page-container flex min-h-[60dvh] items-center justify-center py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#1d1d1d] to-[#141414] p-8 text-center shadow-2xl"
      >
        <div
          aria-hidden
          className="absolute -top-24 left-1/2 size-60 -translate-x-1/2 rounded-full bg-[#f97316]/25 blur-3xl"
        />
        <div className="relative">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-[#f97316]/15 text-3xl ring-1 ring-[#f97316]/30">
            {emoji}
          </div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="mt-2 text-sm text-zinc-400">{text}</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button
              onClick={() => openAuth("signin")}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(249,115,22,0.8)] transition hover:brightness-110"
            >
              <LogIn size={16} /> Sign in
            </button>
            <button
              onClick={() => openAuth("signup")}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Sparkles size={16} className="text-[#fdba74]" /> Create account
            </button>
          </div>
          <p className="mt-4 text-xs text-zinc-500">
            Free forever. Watching never needs an account.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
