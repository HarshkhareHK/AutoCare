"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Wrench,
  CheckCircle2,
  ShieldCheck,
  Star,
  Cpu,
} from "lucide-react";

interface HeroSectionProps {
  onOpenBooking: () => void;
}

interface TelemetryCounterProps {
  target: number;
  suffix?: string;
  decimals?: number;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
}

function TelemetryCounter({
  target,
  suffix = "",
  decimals = 0,
  label,
  sublabel,
  icon,
}: TelemetryCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion) {
      setDisplay(target);
      return;
    }

    const duration = 1300;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(target * eased);
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target, prefersReducedMotion]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString("en-IN");

  return (
    <div
      ref={ref}
      className="rounded-xl border border-slate-200 bg-white/90 p-5 shadow-xs backdrop-blur-md transition hover:border-[#00D2FF]/50 dark:border-white/10 dark:bg-[#11151C]/80"
    >
      <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
        <span>{label}</span>
        <span className="text-[#0099CC] dark:text-[#00D2FF]">{icon}</span>
      </div>
      <div className="font-mono-num mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
        {formatted}
        <span className="text-[#0099CC] dark:text-[#00D2FF]">{suffix}</span>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sublabel}</p>
    </div>
  );
}

export default function HeroSection({ onOpenBooking }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="bg-hud-grid relative overflow-hidden bg-[#F8FAFC] pt-14 pb-20 text-slate-900 transition-colors dark:bg-[#090B0E] dark:text-white sm:pt-20 sm:pb-28">
      {/* Ambient radial studio lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[780px] -translate-x-1/2 rounded-full bg-[#00D2FF]/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-72 w-72 rounded-full bg-[#F59E0B]/10 blur-[110px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#0099CC]/30 bg-[#00D2FF]/10 px-3.5 py-1 text-xs font-medium text-[#0088B8] dark:border-[#00D2FF]/30 dark:text-[#00D2FF]"
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>OEM-Grade OBD-II Diagnostics &amp; Single-Bay Precision</span>
          </motion.div>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="font-display mt-6 text-4xl leading-[1.08] font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl"
          >
            Dealer-Level Engineering.{" "}
            <span className="bg-gradient-to-r from-[#0099CC] via-[#00D2FF] to-slate-900 bg-clip-text text-transparent dark:from-[#00D2FF] dark:via-cyan-200 dark:to-white">
              Zero Dealership Markup.
            </span>
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg"
          >
            At{" "}
            <strong className="text-slate-900 dark:text-white">
              AUTOCare
            </strong>
            , certified master technicians pair factory-spec torque tooling with
            photo-verified 50-point inspections and itemized upfront estimates.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex items-center gap-2 rounded-xl bg-[#00D2FF] px-6 py-3.5 text-sm font-bold text-[#090B0E] shadow-[0_0_28px_rgba(0,210,255,0.4)] transition hover:bg-[#33DCFF]"
            >
              <span>Book a Service</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <a
              href="#services"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-xs backdrop-blur-md transition hover:border-[#0099CC]/50 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-[#00D2FF]/50 dark:hover:bg-white/10"
            >
              <Wrench className="h-4 w-4 text-[#0099CC] dark:text-[#00D2FF]" />
              <span>Explore Service Packages</span>
            </a>
          </motion.div>
        </div>

        {/* Scroll-Triggered Telemetry Odometer Counters */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TelemetryCounter
            target={14500}
            suffix="+"
            label="Vehicles Serviced"
            sublabel="Across Petrol, Diesel & EV platforms"
            icon={<CheckCircle2 className="h-4 w-4" />}
          />
          <TelemetryCounter
            target={50}
            suffix="-Pt"
            label="Digital Inspection"
            sublabel="Photo & video proof before approval"
            icon={<Cpu className="h-4 w-4" />}
          />
          <TelemetryCounter
            target={12}
            suffix=" Mo"
            label="Parts & Labor Warranty"
            sublabel="Or 15,000 km OEM guarantee"
            icon={<ShieldCheck className="h-4 w-4" />}
          />
          <TelemetryCounter
            target={4.9}
            decimals={1}
            suffix="★"
            label="Verified Rating"
            sublabel="2,100+ audited service reviews"
            icon={<Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />}
          />
        </div>
      </div>
    </section>
  );
}

