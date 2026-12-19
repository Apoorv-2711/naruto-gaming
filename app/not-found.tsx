import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-dvh bg-[#0f0f0f] text-white">
      <Navbar />
      <main className="relative flex min-h-[calc(100dvh-56px)] items-center justify-center overflow-hidden px-4 pt-[56px] sm:pt-[70px]">
        {/* soft brand glow behind the code */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f97316]/20 blur-3xl"
        />

        <div className="relative flex w-full max-w-xl flex-col items-center text-center">
          <p
            aria-hidden
            className="select-none bg-gradient-to-b from-[#f97316] to-[#7c2d12] bg-clip-text text-[120px] font-black leading-none text-transparent sm:text-[180px]"
          >
            404
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Page not found
          </h1>
          <p className="mt-3 max-w-md text-sm text-zinc-400 sm:text-base">
            The page you are looking for has moved, was removed, or never
            existed. Head back to the homepage to keep watching.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/home"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f97316] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#f94f31]"
            >
              <ArrowLeft size={16} />
              Back to homepage
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
