"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Search } from "lucide-react";

interface HeroSectionProps {
  onOpenBooking: () => void;
}

interface SlotSummary {
  time: string;
  availableCount: number;
  totalBays: number;
  isFull: boolean;
}

export default function HeroSection({ onOpenBooking }: HeroSectionProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [lookupQuery, setLookupQuery] = useState("");
  const [todaySlots, setTodaySlots] = useState<SlotSummary[]>([]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    fetch(`/api/slots?date=${today}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.slots)) {
          setTodaySlots(data.slots.slice(0, 4));
        }
      })
      .catch(() => {});
  }, []);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    router.push(`/track/${encodeURIComponent(lookupQuery.trim().toUpperCase())}`);
  };

  return (
    <section className="border-b border-[var(--rule)] bg-[var(--paper)] py-14 sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Left Editorial Column (7 cols) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-7"
        >
          <h1 className="max-w-2xl text-4xl leading-[1.08] font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
            Factory-spec car service, done in our own six-bay workshop.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            We inspect your car across 50 checkpoints, send photos of any worn
            parts, and lock the final rupee total before turning a wrench.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenBooking}
              className="rounded-md bg-[var(--signal)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--signal-hover)]"
            >
              Book a bay
            </button>

            <a
              href="#services"
              className="rounded-md border border-[var(--rule)] bg-[var(--panel)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              See service pricing
            </a>
          </div>

          {/* Grounded workshop commitments */}
          <dl className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-[var(--rule)] pt-6 text-sm">
            <div>
              <dt className="text-xs text-[var(--muted)]">Inspection</dt>
              <dd className="font-mono-num mt-1 font-semibold text-[var(--ink)]">
                50-point photo check
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted)]">Warranty</dt>
              <dd className="font-mono-num mt-1 font-semibold text-[var(--ink)]">
                12 mo / 15,000 km
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted)]">Pickup</dt>
              <dd className="font-mono-num mt-1 font-semibold text-[var(--ink)]">
                Free within 10 km
              </dd>
            </div>
          </dl>
        </motion.div>

        {/* Right Workshop Bay Sheet (5 cols) */}
        <div className="rounded-lg border border-[var(--rule)] bg-[var(--panel)] p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3.5">
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              Today&apos;s bay availability
            </h2>
            <span className="font-mono-num inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              6 bays active
            </span>
          </div>

          <div className="divide-y divide-[var(--rule)]">
            {(todaySlots.length > 0
              ? todaySlots
              : [
                  { time: "09:00 AM", availableCount: 5, totalBays: 6, isFull: false },
                  { time: "10:30 AM", availableCount: 4, totalBays: 6, isFull: false },
                  { time: "12:00 PM", availableCount: 6, totalBays: 6, isFull: false },
                  { time: "02:00 PM", availableCount: 5, totalBays: 6, isFull: false },
                ]
            ).map((slot) => (
              <div
                key={slot.time}
                className="flex items-center justify-between py-3 text-sm"
              >
                <span className="font-mono-num font-medium text-[var(--ink)]">
                  {slot.time}
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-mono-num text-xs text-[var(--muted)]">
                    {slot.isFull
                      ? "Full"
                      : `${slot.availableCount} of ${slot.totalBays} bays open`}
                  </span>
                  <button
                    type="button"
                    disabled={slot.isFull}
                    onClick={onOpenBooking}
                    className="rounded border border-[var(--rule)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--signal)] hover:text-[var(--signal)] disabled:opacity-40"
                  >
                    Reserve
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Live Job Tracker Lookup */}
          <form
            onSubmit={handleTrack}
            className="mt-5 border-t border-[var(--rule)] pt-4"
          >
            <label
              htmlFor="hero-job-lookup"
              className="block text-xs font-medium text-[var(--muted)]"
            >
              Already have a car in the shop? Check live bay status
            </label>
            <div className="mt-2 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  id="hero-job-lookup"
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="KA03MW4092 or JC-2049"
                  className="font-mono-num w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] py-2 pr-3 pl-8 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-md border border-[var(--ink)] bg-[var(--ink)] px-3.5 py-2 text-xs font-semibold text-[var(--paper)] transition-opacity hover:opacity-90"
              >
                Track
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
