"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, Sun, Moon, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface NavbarAndTickerProps {
  selectedCount: number;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onOpenBooking: () => void;
}

const NAV_LINKS = [
  { label: "3D Anatomy", href: "#anatomy" },
  { label: "Services", href: "#services" },
  { label: "Process", href: "#inspection" },
  { label: "Reviews", href: "#reviews" },
  { label: "Track job", href: "/track/JC-2049" },
  { label: "Workshop portal", href: "/admin" },
];

export default function NavbarAndTicker({
  selectedCount,
  theme,
  onToggleTheme,
  onOpenBooking,
}: NavbarAndTickerProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    try {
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
    } catch {
      return undefined;
    }
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--rule)] bg-[var(--paper)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight text-[var(--ink)]">
            AUTOCare
          </span>
          <span className="text-xs text-[var(--muted)]">
            Indiranagar Workshop
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-[var(--muted)] lg:flex">
          {NAV_LINKS.map((link) =>
            link.href.startsWith("/") ? (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-[var(--ink)]"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-[var(--ink)]"
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={userEmail ? "/account" : "/login"}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--rule)] bg-[var(--panel)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
          >
            <User className="h-3.5 w-3.5 text-[var(--muted)]" />
            <span className="hidden sm:inline">
              {userEmail ? "My account" : "Sign in"}
            </span>
          </Link>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--rule)] bg-[var(--panel)] text-[var(--muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBooking}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--signal)] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--signal-hover)]"
          >
            <span>Book a bay</span>
            {selectedCount > 0 && (
              <span className="font-mono-num rounded bg-black/20 px-1.5 py-0.5 text-[11px]">
                {selectedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-md border border-[var(--rule)] p-1.5 text-[var(--ink)] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--rule)] bg-[var(--panel)] px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-2 text-sm font-medium text-[var(--ink)]">
            {NAV_LINKS.map((link) =>
              link.href.startsWith("/") ? (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded px-2 py-1.5 hover:bg-[var(--paper)]"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded px-2 py-1.5 hover:bg-[var(--paper)]"
                >
                  {link.label}
                </a>
              )
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
