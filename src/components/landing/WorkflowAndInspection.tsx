"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Check,
} from "lucide-react";
import { SAMPLE_INSPECTION_ITEMS, WORKFLOW_STEPS } from "@/data/workshop";

export default function WorkflowAndInspection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [approvedIds, setApprovedIds] = useState<string[]>(["insp-3"]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start end", "end start"],
  });

  const xTranslate = useTransform(
    scrollYProgress,
    [0.1, 0.85],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "-14%"]
  );

  const toggleApprove = (id: string) => {
    setApprovedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="inspection"
      ref={trackRef}
      className="bg-hud-grid overflow-hidden bg-[#F8FAFC] py-20 text-slate-900 transition-colors dark:bg-[#090B0E] dark:text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div>
          <span className="font-mono-num text-xs font-semibold uppercase tracking-widest text-[#0099CC] dark:text-[#00D2FF]">
            Zero-Surprise Workshop Workflow
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            From Slot Booking to Torque-Verified Delivery
          </h2>
        </div>

        {/* Scroll-Linked Horizontal 4-Step Track */}
        <motion.div
          style={{ x: xTranslate }}
          className="mt-10 grid gap-4 md:grid-cols-2 lg:w-[114%] lg:grid-cols-4"
        >
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#11151C]/90"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-2xl font-bold text-[#0099CC] dark:text-[#00D2FF]">
                    {item.step}
                  </span>
                  <span className="font-mono-num rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                    {item.eta}
                  </span>
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-[#0099CC] dark:text-[#00D2FF]">
                  {item.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Sample Digital Multi-Point Inspection Report */}
        <div className="mt-16 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#11151C] sm:p-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-mono-num flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0099CC] dark:text-[#00D2FF]">
                <Camera className="h-4 w-4" />
                <span>Sample Digital 50-Point Inspection Report</span>
              </div>
              <h3 className="font-display mt-1 text-xl font-bold text-slate-900 dark:text-white">
                Job Card #AT-2049 • 2021 VW Virtus GT (42,310 km)
              </h3>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> Healthy
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 font-semibold text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5" /> Monitor Soon
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1 font-semibold text-rose-300">
                <AlertOctagon className="h-3.5 w-3.5" /> Needs Action
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {SAMPLE_INSPECTION_ITEMS.map((item) => {
              const isApproved = approvedIds.includes(item.id);
              const badgeStyles =
                item.status === "green"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : item.status === "amber"
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-300";

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#090B0E]/70"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {/* Photo Thumbnail Placeholder */}
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 dark:border-white/10 dark:bg-slate-900 dark:text-slate-400">
                          <Camera className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-900 dark:text-white">
                            {item.component}
                          </h4>
                          <p className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                            {item.measurement}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyles}`}
                      >
                        {item.statusLabel}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.note}
                    </p>
                  </div>

                  {item.estimatedCost && (
                    <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-white/10">
                      <span className="font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                        Est. ₹{item.estimatedCost.toLocaleString("en-IN")}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleApprove(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          isApproved
                            ? "bg-emerald-500 text-slate-950"
                            : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                        }`}
                      >
                        {isApproved && <Check className="h-3.5 w-3.5" />}
                        <span>
                          {isApproved ? "Customer Approved" : "Approve Repair"}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

