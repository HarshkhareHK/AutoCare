"use client";

import React, {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import {
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import {
  ScanLine,
  RotateCcw,
  X,
  AlertTriangle,
  Gauge,
  Wrench,
  Loader2,
} from "lucide-react";
import Car3DModel from "./Car3DModel";
import { SUBSYSTEM_SPECS, type SubsystemSpec } from "@/data/workshop";

interface Anatomy3DStageProps {
  onBookService: (packageId: string) => void;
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
  { label: "Body & Cooling", value: 0.38 },
  { label: "Engine Bay", value: 0.64 },
  { label: "Brakes & Suspension", value: 0.94 },
];

export default function Anatomy3DStage({ onBookService }: Anatomy3DStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [explodeProgress, setExplodeProgress] = useState(0);
  const [manualOverride, setManualOverride] = useState(false);
  const [xrayMode, setXrayMode] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [selectedSubsystem, setSelectedSubsystem] =
    useState<SubsystemSpec | null>(null);
  const hotspotElementsRef = useRef<Record<string, HTMLButtonElement | null>>(
    {}
  );

  useEffect(() => {
    const checkDark = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    checkDark();

    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const handleModelLoaded = useCallback(() => {
    setModelLoaded(true);
  }, []);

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
    setSelectedSubsystem(null);
  };

  const currentStageText =
    explodeProgress < 0.25
      ? "Assembled exterior"
      : explodeProgress < 0.5
      ? "Body panels & cooling"
      : explodeProgress < 0.75
      ? "Engine bay & 12V architecture"
      : "Brakes, suspension & exhaust";

  const fallbackSchematic = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-white/10 bg-[#11151C] p-6 text-center text-white">
      <AlertTriangle className="h-7 w-7 text-[#F97316]" />
      <h3 className="mt-3 text-base font-bold">
        Interactive 2D Diagnostic Schematic
      </h3>
      <p className="mt-1 max-w-md text-xs text-slate-400">
        WebGL acceleration is unavailable in this browser. Select any subsystem
        below to inspect wear symptoms and book service.
      </p>
      <div className="mt-5 grid w-full max-w-2xl gap-2.5 sm:grid-cols-3">
        {SUBSYSTEM_SPECS.map((spec) => (
          <button
            key={spec.id}
            type="button"
            onClick={() => setSelectedSubsystem(spec)}
            className="rounded-md border border-white/10 bg-white/5 p-3 text-left transition-colors hover:border-[#F97316]"
          >
            <div className="text-[11px] font-semibold text-[#F97316]">
              {spec.stageLabel}
            </div>
            <div className="mt-1 text-xs font-medium text-white">
              {spec.name}
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <section
      id="anatomy"
      ref={containerRef}
      className="relative border-b border-slate-200 bg-[#F8FAFC] text-slate-900 transition-colors dark:border-white/10 dark:bg-[#090B0E] dark:text-white lg:h-[200vh]"
    >
      <div className="sticky top-16 flex flex-col justify-between py-6">
        <div className="mx-auto flex w-full max-w-6xl flex-col px-4 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                3D Ford Focus Sedan disassembly and diagnostics
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Scroll to separate layers, drag to orbit 360°, or click any
                orange hotspot to inspect wear points and pricing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setXrayMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  xrayMode
                    ? "border-[#F97316] bg-[#F97316]/15 text-[#F97316]"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                }`}
              >
                <ScanLine className="h-3.5 w-3.5" />
                <span>X-Ray wireframe</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* 3D Canvas Stage with Light/Dark Studio Backdrop */}
          <div
            className="relative mt-4 h-[420px] w-full overflow-hidden rounded-lg border border-slate-200 dark:border-white/10 sm:h-[480px] lg:h-[520px]"
            style={{
              background: isDark
                ? "radial-gradient(circle at 50% 50%, #383d42 0%, #292c30 60%, #1c1e21 100%)"
                : "radial-gradient(circle at 50% 50%, #F4F6F9 0%, #EBEEF3 60%, #E2E8F0 100%)",
            }}
          >
            <WebGLErrorBoundary fallback={fallbackSchematic}>
              <Canvas
                dpr={[1, 1.75]}
                camera={{ position: [3.65, 1.48, 3.65], fov: 38 }}
                gl={{
                  antialias: true,
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.1,
                }}
                style={{ width: "100%", height: "100%" }}
                className="block h-full w-full cursor-grab active:cursor-grabbing"
              >
                <Car3DModel
                  explodeProgress={explodeProgress}
                  xrayMode={xrayMode}
                  isDark={isDark}
                  selectedSubsystem={selectedSubsystem}
                  reducedMotion={prefersReducedMotion}
                  hotspotElementsRef={hotspotElementsRef}
                  onModelLoaded={handleModelLoaded}
                />
              </Canvas>
            </WebGLErrorBoundary>

            {/* Subtle Radial Vignette Overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: isDark
                  ? "radial-gradient(circle at 50% 50%, transparent 45%, rgba(28, 30, 33, 0.72) 100%)"
                  : "radial-gradient(circle at 50% 50%, transparent 50%, rgba(203, 213, 225, 0.45) 100%)",
              }}
            />

            {/* Standard React DOM Hotspot Overlay (avoids @react-three/drei <Html> root errors) */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {SUBSYSTEM_SPECS.map((spec) => {
                const isSelected = selectedSubsystem?.id === spec.id;
                return (
                  <button
                    key={spec.id}
                    ref={(el) => {
                      hotspotElementsRef.current[spec.id] = el;
                    }}
                    type="button"
                    onClick={() => {
                      setSelectedSubsystem(spec);
                      setManualOverride(true);
                      setExplodeProgress(spec.stageProgress);
                    }}
                    title={`Inspect ${spec.name}`}
                    style={{ opacity: 0, left: 0, top: 0 }}
                    className={`group absolute flex h-5 w-5 items-center justify-center rounded-full transition-opacity ${
                      isSelected ? "z-10 scale-125" : ""
                    }`}
                  >
                    <span
                      className={`absolute inline-flex h-full w-full rounded-full bg-[#F97316] opacity-75 ${
                        prefersReducedMotion ? "" : "animate-ping"
                      }`}
                    />
                    <span
                      className={`relative inline-flex h-2.5 w-2.5 rounded-full border border-white ${
                        isSelected ? "bg-white" : "bg-[#F97316]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Loading Overlay While GLB Streams */}
            {!modelLoaded && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white/95 px-4 py-2.5 text-xs font-medium text-slate-900 shadow-xl backdrop-blur-md dark:border-white/15 dark:bg-[#11151C]/90 dark:text-white">
                  <Loader2 className="h-4 w-4 animate-spin text-[#F97316]" />
                  <span className="font-mono-num">
                    Loading 3D vehicle model...
                  </span>
                </div>
              </div>
            )}

            {/* Subtle Radial Vignette Overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, transparent 45%, rgba(28, 30, 33, 0.72) 100%)",
              }}
            />

            {/* Stage Telemetry Overlay */}
            <div className="pointer-events-none absolute top-4 left-4 hidden rounded-md border border-white/10 bg-[#090B0E]/85 px-3 py-1.5 text-xs text-slate-300 backdrop-blur-md sm:block">
              <span className="font-mono-num text-[#F97316]">
                {Math.round(explodeProgress * 100)}%
              </span>{" "}
              <span className="text-slate-400">/ {currentStageText}</span>
            </div>

            {/* Floating Diagnostic HUD Card */}
            {selectedSubsystem && (
              <div className="absolute right-4 bottom-4 left-4 z-20 rounded-lg border border-[#F97316]/40 bg-[#11151C]/95 p-5 text-white shadow-2xl backdrop-blur-xl sm:left-auto sm:w-96">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono-num text-[11px] font-semibold text-[#F97316]">
                      {selectedSubsystem.stageLabel}
                    </span>
                    <h3 className="mt-0.5 text-base font-bold">
                      {selectedSubsystem.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSubsystem(null)}
                    aria-label="Close diagnostic card"
                    className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {selectedSubsystem.partFunction}
                </p>

                <div className="mt-3 rounded border border-[#F97316]/25 bg-[#F97316]/10 p-2.5 text-xs text-orange-200">
                  <strong className="font-semibold text-[#F97316]">
                    Wear signs:{" "}
                  </strong>
                  {selectedSubsystem.wearSymptoms}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded border border-white/10 bg-white/5 p-2">
                    <div className="flex items-center gap-1 text-slate-400">
                      <Gauge className="h-3 w-3 text-[#F97316]" />
                      <span>Interval</span>
                    </div>
                    <div className="font-mono-num mt-0.5 font-semibold">
                      {selectedSubsystem.serviceInterval}
                    </div>
                  </div>
                  <div className="rounded border border-white/10 bg-white/5 p-2">
                    <div className="flex items-center gap-1 text-slate-400">
                      <Wrench className="h-3 w-3 text-[#F97316]" />
                      <span>Torque spec</span>
                    </div>
                    <div className="font-mono-num mt-0.5 font-semibold">
                      {selectedSubsystem.torqueSpec}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <div>
                    <div className="text-[11px] text-slate-400">
                      Catalog estimate
                    </div>
                    <div className="font-mono-num text-lg font-bold text-[#F97316]">
                      ₹{selectedSubsystem.startingPrice.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onBookService(selectedSubsystem.servicePackageId)
                    }
                    className="rounded-md bg-[#F97316] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-500"
                  >
                    Book This Service
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Stage Jump Pills & Explode Slider */}
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 transition-colors dark:border-white/10 dark:bg-[#12161C] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {STAGE_PILLS.map((pill) => {
                const active = Math.abs(explodeProgress - pill.value) < 0.16;
                return (
                  <button
                    key={pill.label}
                    type="button"
                    onClick={() => handleStageJump(pill.value)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#F97316] text-white"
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
                className="font-mono-num shrink-0 text-[11px] text-slate-500 dark:text-slate-400"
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
                className="h-1.5 w-full cursor-pointer accent-[#F97316]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

