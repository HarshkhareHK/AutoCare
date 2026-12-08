"use client";

import React, { Component, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import {
  Flame,
  ScanLine,
  RotateCcw,
  Plus,
  X,
  AlertTriangle,
  Gauge,
  Wrench,
} from "lucide-react";
import Car3DModel from "./Car3DModel";
import { SUBSYSTEM_SPECS, type SubsystemSpec } from "@/data/workshop";

interface Anatomy3DStageProps {
  theme: "dark" | "light";
  onAddPackage: (packageId: string) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const STAGE_PILLS = [
  { label: "Exterior", value: 0 },
  { label: "Body & Aero", value: 0.38 },
  { label: "Engine & Cooling", value: 0.64 },
  { label: "Brakes & Exhaust", value: 0.94 },
];

export default function Anatomy3DStage({
  theme,
  onAddPackage,
}: Anatomy3DStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [explodeProgress, setExplodeProgress] = useState(0);
  const [manualOverride, setManualOverride] = useState(false);
  const [xrayMode, setXrayMode] = useState(false);
  const [thermalMode, setThermalMode] = useState(false);
  const [selectedSubsystem, setSelectedSubsystem] =
    useState<SubsystemSpec | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!manualOverride && !prefersReducedMotion) {
      setExplodeProgress(latest);
    }
  });

  const handleStageJump = (value: number) => {
    setManualOverride(true);
    setExplodeProgress(value);
  };

  const handleReset = () => {
    setManualOverride(false);
    setExplodeProgress(0);
    setXrayMode(false);
    setThermalMode(false);
    setSelectedSubsystem(null);
  };

  const currentStageLabel =
    explodeProgress < 0.25
      ? "01 / Exterior Silhouette & Studio Lighting"
      : explodeProgress < 0.5
      ? "02 / Body Panels & Aero"
      : explodeProgress < 0.75
      ? "03 / Engine Bay, Radiator & 12V Architecture"
      : "04 / Brakes, Coilovers & Exhaust";

  const fallbackSchematic = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#11151C] p-6 text-center text-white">
      <AlertTriangle className="h-8 w-8 text-[#F59E0B]" />
      <h3 className="font-display mt-3 text-lg font-semibold">
        Interactive 2D Diagnostic Schematic
      </h3>
      <p className="mt-1 max-w-md text-xs text-slate-400">
        WebGL 3D acceleration is unavailable. Select any subsystem below to
        inspect wear symptoms and add to your booking.
      </p>
      <div className="mt-6 grid w-full max-w-2xl gap-2.5 sm:grid-cols-3">
        {SUBSYSTEM_SPECS.map((spec) => (
          <button
            key={spec.id}
            type="button"
            onClick={() => setSelectedSubsystem(spec)}
            className="rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:border-[#00D2FF]/50"
          >
            <div className="text-xs font-semibold text-[#00D2FF]">
              {spec.stageLabel}
            </div>
            <div className="mt-1 text-sm font-medium">{spec.name}</div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <section
      id="anatomy"
      ref={containerRef}
      className="relative bg-[#F1F5F9] text-slate-900 transition-colors dark:bg-[#090B0E] dark:text-white lg:h-[200vh]"
    >
      <div className="sticky top-16 flex flex-col justify-between py-5">
        <div className="mx-auto flex w-full max-w-7xl flex-col px-4 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="font-mono-num text-xs font-semibold uppercase tracking-widest text-[#0099CC] dark:text-[#00D2FF]">
                {currentStageLabel}
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                Interactive 3D Vehicle Anatomy
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Scroll to disassemble layer by layer, drag to orbit 360°, or
                click any glowing radar hotspot to inspect.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setXrayMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  xrayMode
                    ? "border-[#00D2FF] bg-[#00D2FF]/15 text-[#0099CC] shadow-[0_0_16px_rgba(0,210,255,0.25)] dark:text-[#00D2FF]"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                }`}
              >
                <ScanLine className="h-3.5 w-3.5" />
                <span>X-Ray Scan</span>
              </button>

              <button
                type="button"
                onClick={() => setThermalMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  thermalMode
                    ? "border-[#F59E0B] bg-[#F59E0B]/15 text-[#D97706] shadow-[0_0_16px_rgba(245,158,11,0.25)] dark:text-[#F59E0B]"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Thermal Overlay</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="relative mt-4 h-[420px] w-full overflow-hidden rounded-2xl border border-slate-300 bg-[#E2E8F0] dark:border-white/10 dark:bg-[#090B0E] sm:h-[490px] lg:h-[520px]">
            <WebGLErrorBoundary fallback={fallbackSchematic}>
              <Canvas
                dpr={[1, 1.75]}
                camera={{ position: [3.65, 1.5, 3.65], fov: 38 }}
                style={{ width: "100%", height: "100%" }}
                className="block h-full w-full cursor-grab active:cursor-grabbing"
              >
                <Car3DModel
                  explodeProgress={explodeProgress}
                  xrayMode={xrayMode}
                  thermalMode={thermalMode}
                  selectedSubsystem={selectedSubsystem}
                  onSelectSubsystem={(spec) => {
                    setSelectedSubsystem(spec);
                    setManualOverride(true);
                    setExplodeProgress(spec.stageProgress);
                  }}
                  reducedMotion={prefersReducedMotion}
                  theme={theme}
                />
              </Canvas>
            </WebGLErrorBoundary>

            <div className="pointer-events-none absolute top-4 left-4 hidden rounded-xl border border-white/10 bg-[#090B0E]/75 px-3.5 py-2 text-[11px] text-slate-300 backdrop-blur-md sm:block">
              <div className="font-mono-num flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#00D2FF]" />
                <span>
                  DISASSEMBLY:{" "}
                  <strong className="text-white">
                    {Math.round(explodeProgress * 100)}%
                  </strong>
                </span>
                {xrayMode && (
                  <span className="rounded bg-[#00D2FF]/20 px-1.5 py-0.5 text-[#00D2FF]">
                    X-RAY
                  </span>
                )}
                {thermalMode && (
                  <span className="rounded bg-[#F59E0B]/20 px-1.5 py-0.5 text-[#F59E0B]">
                    THERMAL
                  </span>
                )}
              </div>
            </div>

            {selectedSubsystem && (
              <div className="absolute right-4 bottom-4 left-4 z-20 rounded-2xl border border-[#00D2FF]/40 bg-[#11151C]/95 p-5 text-white shadow-2xl backdrop-blur-xl sm:left-auto sm:w-96">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono-num text-[10px] font-semibold uppercase tracking-widest text-[#00D2FF]">
                      {selectedSubsystem.stageLabel} • Diagnostic HUD
                    </span>
                    <h3 className="font-display mt-0.5 text-lg font-bold">
                      {selectedSubsystem.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSubsystem(null)}
                    aria-label="Close diagnostic inspector"
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {selectedSubsystem.partFunction}
                </p>

                <div className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                  <strong className="font-semibold text-[#F59E0B]">
                    Wear Symptoms:{" "}
                  </strong>
                  {selectedSubsystem.wearSymptoms}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                    <div className="flex items-center gap-1 text-slate-400">
                      <Gauge className="h-3 w-3 text-[#00D2FF]" />
                      <span>Interval</span>
                    </div>
                    <div className="font-mono-num mt-0.5 font-semibold text-white">
                      {selectedSubsystem.serviceInterval}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                    <div className="flex items-center gap-1 text-slate-400">
                      <Wrench className="h-3 w-3 text-[#00D2FF]" />
                      <span>Torque Spec</span>
                    </div>
                    <div className="font-mono-num mt-0.5 font-semibold text-white">
                      {selectedSubsystem.torqueSpec}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Starting Estimate
                    </div>
                    <div className="font-mono-num text-lg font-bold text-[#00D2FF]">
                      ₹{selectedSubsystem.startingPrice.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddPackage(selectedSubsystem.servicePackageId)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#00D2FF] px-3.5 py-2 text-xs font-bold text-[#090B0E] transition hover:bg-[#33DCFF]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Service to Booking</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white/90 p-3.5 backdrop-blur-md dark:border-white/10 dark:bg-[#11151C]/80 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {STAGE_PILLS.map((pill) => {
                const active = Math.abs(explodeProgress - pill.value) < 0.16;
                return (
                  <button
                    key={pill.label}
                    type="button"
                    onClick={() => handleStageJump(pill.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#00D2FF] text-[#090B0E]"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 sm:w-64">
              <label
                htmlFor="explode-slider"
                className="font-mono-num shrink-0 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Explode
              </label>
              <input
                id="explode-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(explodeProgress * 100)}
                onChange={(e) => {
                  setManualOverride(true);
                  setExplodeProgress(Number(e.target.value) / 100);
                }}
                className="h-1.5 w-full cursor-pointer accent-[#00D2FF]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

