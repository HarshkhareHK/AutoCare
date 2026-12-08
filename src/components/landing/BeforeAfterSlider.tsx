"use client";

import { useRef, useState } from "react";
import { MoveHorizontal, Sparkles, Check, AlertCircle } from "lucide-react";
import { COMPARISON_TABS } from "@/data/workshop";

export default function BeforeAfterSlider() {
  const [activeTabId, setActiveTabId] = useState(COMPARISON_TABS[0].id);
  const [splitPercent, setSplitPercent] = useState(52);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const activeTab =
    COMPARISON_TABS.find((t) => t.id === activeTabId) ?? COMPARISON_TABS[0];

  const updatePosition = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(8, Math.min(92, pct)));
  };

  return (
    <section
      id="detailing"
      className="bg-[#F8FAFC] py-20 text-slate-900 transition-colors dark:bg-[#090B0E] dark:text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="font-mono-num text-xs font-semibold uppercase tracking-widest text-[#0099CC] dark:text-[#00D2FF]">
              Detailing &amp; Restoration Bay
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Drag to Inspect the Transformation
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
              {activeTab.subtitle}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex flex-wrap gap-2">
            {COMPARISON_TABS.map((tab) => {
              const active = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTabId(tab.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#00D2FF] text-[#090B0E] shadow-[0_0_20px_rgba(0,210,255,0.3)]"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-[#11151C] dark:text-slate-300 dark:hover:border-white/25"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Draggable Split-Screen Comparison */}
        <div
          ref={containerRef}
          onPointerDown={(e) => {
            isDragging.current = true;
            updatePosition(e.clientX);
          }}
          onPointerMove={(e) => {
            if (isDragging.current) updatePosition(e.clientX);
          }}
          onPointerUp={() => {
            isDragging.current = false;
          }}
          onPointerLeave={() => {
            isDragging.current = false;
          }}
          className="relative mt-8 h-[420px] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-white/15 sm:h-[460px]"
        >
          {/* AFTER LAYER (Full Background) */}
          <div
            className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10"
            style={{ background: activeTab.afterGradient }}
          >
            {activeTab.afterImage && (
              <>
                <img
                  src={activeTab.afterImage}
                  alt={activeTab.afterTitle}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/40"
                />
              </>
            )}
            {/* Specular Studio Light Reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 right-16 h-80 w-40 rotate-12 bg-gradient-to-b from-white/25 via-[#00D2FF]/15 to-transparent blur-2xl"
            />
            <div className="relative z-10 flex items-center justify-end gap-2">
              <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/40 bg-[#090B0E]/70 px-3 py-1 text-xs font-semibold text-[#00D2FF] backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                {activeTab.metricBadge}
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                After
              </span>
            </div>

            <div className="relative z-10 ml-auto max-w-md rounded-2xl border border-white/15 bg-[#090B0E]/75 p-5 backdrop-blur-md">
              <h3 className="font-display text-lg font-bold text-white">
                {activeTab.afterTitle}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-200 sm:text-sm">
                {activeTab.afterNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#00D2FF]" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* BEFORE LAYER (Clipped by splitPercent) */}
          <div
            className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10"
            style={{
              background: activeTab.beforeGradient,
              clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
            }}
          >
            {activeTab.afterImage && (
              <>
                <img
                  src={activeTab.afterImage}
                  alt={activeTab.beforeTitle}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                  style={{ filter: activeTab.beforeFilter }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-amber-950/20 to-black/40"
                />
              </>
            )}
            {/* Simulated Swirl / Haze Pattern */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "repeating-radial-gradient(circle at 35% 45%, rgba(255,255,255,0.12) 0px, transparent 14px, rgba(0,0,0,0.2) 28px)",
              }}
            />

            <div className="relative z-10 flex items-center justify-start">
              <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                Before
              </span>
            </div>

            <div className="relative z-10 max-w-md rounded-2xl border border-white/15 bg-[#090B0E]/80 p-5 backdrop-blur-md">
              <h3 className="font-display text-lg font-bold text-amber-200">
                {activeTab.beforeTitle}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-300 sm:text-sm">
                {activeTab.beforeNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Divider Handle */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-[#00D2FF] shadow-[0_0_18px_#00D2FF]"
            style={{ left: `${splitPercent}%` }}
          >
            <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#00D2FF] bg-[#090B0E] text-[#00D2FF] shadow-xl">
              <MoveHorizontal className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

