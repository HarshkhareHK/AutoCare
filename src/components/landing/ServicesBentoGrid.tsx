"use client";

import { useState } from "react";
import { Check, Clock, Plus, ShieldCheck, Sparkles } from "lucide-react";
import {
  FUEL_MODIFIERS,
  SERVICE_PACKAGES,
  VEHICLE_MULTIPLIERS,
  type FuelType,
  type ServicePackage,
  type VehicleSegment,
} from "@/data/workshop";

interface ServicesBentoGridProps {
  vehicleSegment: VehicleSegment;
  fuelType: FuelType;
  selectedPackages: string[];
  onChangeVehicle: (segment: VehicleSegment) => void;
  onChangeFuel: (fuel: FuelType) => void;
  onTogglePackage: (packageId: string) => void;
}

const SEGMENTS: VehicleSegment[] = ["Hatchback", "Sedan", "SUV", "EV / Hybrid"];
const FUELS: FuelType[] = ["Petrol", "Diesel", "EV"];

function SpotlightCard({
  pkg,
  price,
  fuelType,
  isSelected,
  onToggle,
}: {
  pkg: ServicePackage;
  price: number;
  fuelType: FuelType;
  isSelected: boolean;
  onToggle: () => void;
}) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0, active: false });

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        });
      }}
      onMouseLeave={() => setMousePos((p) => ({ ...p, active: false }))}
      className={`group relative overflow-hidden rounded-2xl border p-6 transition-all duration-200 sm:p-7 ${
        isSelected
          ? "border-[#00D2FF] bg-white shadow-[0_12px_36px_rgba(0,210,255,0.14)] dark:bg-[#11151C]"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-lg dark:border-white/10 dark:bg-[#11151C] dark:hover:border-white/25"
      }`}
    >
      {/* Inspection-Lamp Radial Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: mousePos.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${mousePos.x}px ${mousePos.y}px, rgba(0, 210, 255, 0.14), transparent 70%)`,
        }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {pkg.name}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{pkg.tagline}</p>
            </div>
            {pkg.badge && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-[#00D2FF] dark:bg-[#00D2FF]/15">
                <Sparkles className="h-3 w-3" />
                {pkg.badge}
              </span>
            )}
          </div>

          <div className="mt-5 flex items-baseline gap-2">
            <span className="font-mono-num text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              ₹{price.toLocaleString("en-IN")}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              incl. OEM consumables
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono-num inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {pkg.duration}
            </span>
            <span className="font-mono-num inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {pkg.warranty}
            </span>
          </div>

          <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700 dark:border-white/10 dark:text-slate-300">
            {pkg.highlights[fuelType].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0099CC] dark:text-[#00D2FF]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onToggle}
          className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
            isSelected
              ? "bg-slate-900 text-[#00D2FF] hover:bg-slate-800 dark:bg-[#00D2FF] dark:text-[#090B0E]"
              : "bg-slate-100 text-slate-900 hover:bg-[#00D2FF] hover:text-[#090B0E] dark:bg-white/5 dark:text-white dark:hover:bg-[#00D2FF] dark:hover:text-[#090B0E]"
          }`}
        >
          {isSelected ? (
            <>
              <Check className="h-4 w-4" />
              <span>Added to Booking</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span>Add to Booking</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default function ServicesBentoGrid({
  vehicleSegment,
  fuelType,
  selectedPackages,
  onChangeVehicle,
  onChangeFuel,
  onTogglePackage,
}: ServicesBentoGridProps) {
  const computePrice = (base: number) => {
    const raw =
      base * VEHICLE_MULTIPLIERS[vehicleSegment] * FUEL_MODIFIERS[fuelType];
    return Math.round(raw / 50) * 50;
  };

  return (
    <section
      id="services"
      className="bg-white py-20 text-slate-900 transition-colors dark:bg-[#0D1117] dark:text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="font-mono-num text-xs font-bold uppercase tracking-widest text-[#0099CC] dark:text-[#00D2FF]">
              Transparent Pricing Engine
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Tailored Packages for Your Vehicle
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
              Select your body style and powertrain below to view exact OEM
              service pricing and fuel-specific checklists.
            </p>
          </div>

          {/* Vehicle & Fuel Selector Pills */}
          <div className="flex flex-col gap-2.5 sm:items-end">
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1.5 shadow-xs dark:border-white/10 dark:bg-[#11151C]">
              {SEGMENTS.map((seg) => (
                <button
                  key={seg}
                  type="button"
                  onClick={() => {
                    onChangeVehicle(seg);
                    if (seg === "EV / Hybrid") onChangeFuel("EV");
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    vehicleSegment === seg
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                      : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10"
                  }`}
                >
                  {seg}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1.5 shadow-xs dark:border-white/10 dark:bg-[#11151C]">
              {FUELS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => onChangeFuel(f)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    fuelType === f
                      ? "bg-[#00D2FF] text-[#090B0E]"
                      : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {SERVICE_PACKAGES.map((pkg) => (
            <SpotlightCard
              key={pkg.id}
              pkg={pkg}
              price={computePrice(pkg.basePrice)}
              fuelType={fuelType}
              isSelected={selectedPackages.includes(pkg.id)}
              onToggle={() => onTogglePackage(pkg.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

