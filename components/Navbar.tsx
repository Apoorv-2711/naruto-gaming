"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { SearchBar } from "./SearchBar";

const NAV_LINKS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/search", label: "Browse", icon: LayoutGrid },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-20 transition-colors duration-200 ${
        scrolled
          ? "bg-[#0f0f0f]/80 shadow-[0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
          : "bg-gradient-to-b from-[#0f0f0f]/90 to-transparent"
      }`}
    >
      <nav
        className="page-container flex h-[56px] items-center gap-3 sm:h-[70px] sm:gap-6"
        aria-label="Main"
      >
        {/* Left: menu + brand */}
        <div className="flex shrink-0 items-center gap-3">
          <Sheet>
            <SheetTrigger
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-200 transition-colors hover:bg-white/10"
            >
              <Menu size={20} />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[280px] border-white/5 bg-[#0f0f0f] text-white"
            >
              <Link href="/home" className="flex items-center gap-2">
                <Image
                  src="/logo.png"
                  alt="Naruto Gaming"
                  width={36}
                  height={36}
                />
                <span className="font-bold text-[#f97316]">Naruto Gaming</span>
              </Link>
              <nav className="mt-8 flex flex-col gap-1">
                {NAV_LINKS.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      pathname === href
                        ? "bg-[#f97316]/15 text-[#fdba74]"
                        : "text-zinc-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon size={18} />
                    {label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>

          <Link href="/home" className="flex items-center gap-2">
            <Image
              src="/logo.png"
              alt="Naruto Gaming"
              width={36}
              height={36}
              priority
              className="h-9 w-9 object-contain"
            />
            <span className="hidden text-base font-extrabold tracking-tight lg:inline">
              Naruto <span className="text-[#f97316]">Gaming</span>
            </span>
          </Link>
        </div>

        {/* Centre: search */}
        <div className="flex min-w-0 flex-1 justify-center">
          <SearchBar className="max-w-[640px]" />
        </div>

        {/* Right: links + avatar */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors md:inline-flex ${
                pathname === href
                  ? "text-[#fdba74]"
                  : "text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
          <Avatar className="ml-1 h-9 w-9 ring-1 ring-white/10">
            <AvatarImage src="https://github.com/shadcn.png" alt="Profile" />
            <AvatarFallback>NG</AvatarFallback>
          </Avatar>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
