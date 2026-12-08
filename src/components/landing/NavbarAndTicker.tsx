"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Wrench, ArrowUpRight, Menu, X, Sun, Moon, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface NavbarAndTickerProps {
  selectedCount: number;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onOpenBooking: () => void;
}

const NAV_LINKS = [
  { label: "3D Anatomy", href: "#anatomy" },
  { label: "Detailing", href: "#detailing" },
  { label: "Services", href: "#services" },
  { label: "Inspection", href: "#inspection" },
  { label: "Track Job", href: "/track/JC-2049" },
  { label: "Workshop Portal", href: "/admin" },
];

export default function NavbarAndTicker({
  selectedCount,
  theme,
  onToggleTheme,
  onOpenBooking,
}: NavbarAndTickerProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    setMagnet({ x: relX * 0.22, y: relY * 0.22 });
  };

  const handleMouseLeave = () => {
    setMagnet({ x: 0, y: 0 });
  };

  return (
    <div className="sticky top-0 z-50 w-full">
      {/* Sticky Glass Navbar */}
      <header className="border-b border-slate-200 bg-white/85 backdrop-blur-xl transition-colors dark:border-white/10 dark:bg-[#090B0E]/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#00D2FF]/40 bg-[#00D2FF]/15 text-[#0099CC] dark:border-[#00D2FF]/30 dark:bg-[#00D2FF]/10 dark:text-[#00D2FF]">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                AUTO<span className="text-[#0099CC] dark:text-[#00D2FF]">Care</span>
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Service Centre
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 lg:flex">
            {NAV_LINKS.map((link) =>
              link.href.startsWith("/") ? (
                <Link
                  key={link.href}
                  href={link.href}
                  className="transition-colors hover:text-[#0099CC] dark:hover:text-[#00D2FF]"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  className="transition-colors hover:text-[#0099CC] dark:hover:text-[#00D2FF]"
                >
                  {link.label}
                </a>
              )
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href={userEmail ? "/account" : "/login"}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#00D2FF]/50 hover:text-[#0099CC] dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:text-[#00D2FF]"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {userEmail ? "My Account" : "Login"}
              </span>
            </Link>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 transition hover:border-[#00D2FF]/50 hover:text-[#0099CC] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-[#00D2FF]"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <motion.button
              ref={btnRef}
              type="button"
              onClick={onOpenBooking}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              animate={{ x: magnet.x, y: magnet.y }}
              transition={{ type: "spring", stiffness: 280, damping: 18 }}
              className="group relative inline-flex items-center gap-2 rounded-lg bg-[#00D2FF] px-4 py-2 text-sm font-semibold text-[#090B0E] shadow-[0_0_24px_rgba(0,210,255,0.35)] transition hover:bg-[#33DCFF] hover:shadow-[0_0_32px_rgba(0,210,255,0.6)]"
            >
              <span>Book Service</span>
              {selectedCount > 0 && (
                <span className="font-mono-num rounded-full bg-[#090B0E] px-1.5 py-0.5 text-[11px] font-bold text-[#00D2FF]">
                  {selectedCount}
                </span>
              )}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#090B0E] lg:hidden">
            <nav className="flex flex-col gap-3 text-sm font-medium text-slate-700 dark:text-slate-200">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-2 py-1.5 hover:bg-slate-100 hover:text-[#0099CC] dark:hover:bg-white/5 dark:hover:text-[#00D2FF]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}

