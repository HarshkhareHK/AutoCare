"use client";

import { Check, Plus } from "lucide-react";
import {
  FUEL_MODIFIERS,
  SERVICE_PACKAGES,
  VEHICLE_MULTIPLIERS,
  type FuelType,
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
      className="border-b border-[var(--rule)] bg-[var(--panel)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 border-b border-[var(--rule)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
              Service packages and upfront pricing
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Choose your body style and fuel type to see exact OEM package
              pricing and the specific items covered for your powertrain.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <div className="inline-flex flex-wrap rounded-md border border-[var(--rule)] bg-[var(--paper)] p-1">
              {SEGMENTS.map((seg) => (
                <button
                  key={seg}
                  type="button"
                  onClick={() => {
                    onChangeVehicle(seg);
                    if (seg === "EV / Hybrid") onChangeFuel("EV");
                  }}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                    vehicleSegment === seg
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {seg}
                </button>
              ))}
            </div>

            <div className="inline-flex flex-wrap rounded-md border border-[var(--rule)] bg-[var(--paper)] p-1">
              {FUELS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => onChangeFuel(f)}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                    fuelType === f
                      ? "bg-[var(--signal)] text-white"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Architectural 2-column Specification Grid */}
        <div className="grid divide-y divide-[var(--rule)] border-b border-[var(--rule)] md:grid-cols-2 md:divide-x md:divide-y-0">
          {SERVICE_PACKAGES.map((pkg, idx) => {
            const isSelected = selectedPackages.includes(pkg.id);
            const price = computePrice(pkg.basePrice);
            const isSecondRow = idx >= 2;

            return (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between p-6 sm:p-8 ${
                  isSecondRow ? "md:border-t md:border-[var(--rule)]" : ""
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-[var(--ink)]">
                        {pkg.name}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {pkg.tagline}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-num text-2xl font-bold text-[var(--ink)]">
                        ₹{price.toLocaleString("en-IN")}
                      </div>
                      <div className="font-mono-num text-[11px] text-[var(--muted)]">
                        {pkg.duration}
                      </div>
                    </div>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-sm text-[var(--ink)]">
                    {pkg.highlights[fuelType].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--signal)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[var(--rule)] pt-4">
                  <span className="font-mono-num text-xs text-[var(--muted)]">
                    Warranty: {pkg.warranty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onTogglePackage(pkg.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "bg-[var(--ink)] text-[var(--paper)]"
                        : "border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Selected</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>Select package</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
