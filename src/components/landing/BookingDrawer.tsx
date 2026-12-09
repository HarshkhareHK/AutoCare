"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Check, Loader2 } from "lucide-react";
import {
  FUEL_MODIFIERS,
  SERVICE_PACKAGES,
  VEHICLE_MULTIPLIERS,
  type FuelType,
  type VehicleSegment,
} from "@/data/workshop";

interface BookingDrawerProps {
  open: boolean;
  onClose: () => void;
  vehicleSegment: VehicleSegment;
  fuelType: FuelType;
  selectedPackages: string[];
  onChangeVehicle: (seg: VehicleSegment) => void;
  onChangeFuel: (fuel: FuelType) => void;
  onTogglePackage: (id: string) => void;
}

interface SlotAvailability {
  time: string;
  availableCount: number;
  totalBays: number;
  isFull: boolean;
}

export default function BookingDrawer({
  open,
  onClose,
  vehicleSegment,
  fuelType,
  selectedPackages,
  onChangeVehicle,
  onChangeFuel,
  onTogglePackage,
}: BookingDrawerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState(1);
  const [make, setMake] = useState("Hyundai");
  const [carModel, setCarModel] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [odometer, setOdometer] = useState("25000");

  const [slotDate, setSlotDate] = useState(
    () => new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotTime, setSlotTime] = useState("10:30 AM");
  const [pickupMode, setPickupMode] = useState<"pickup" | "dropoff">("pickup");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [complaints, setComplaints] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    bookingCode: string;
    jobNumber: string;
    bayNumber: number;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoadingSlots(true);
    fetch(`/api/slots?date=${slotDate}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.slots)) {
          setSlots(data.slots);
          const firstOpen = data.slots.find((s: SlotAvailability) => !s.isFull);
          if (firstOpen) setSlotTime(firstOpen.time);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingSlots(false));
  }, [open, slotDate]);

  const computePrice = (base: number) => {
    const raw =
      base * VEHICLE_MULTIPLIERS[vehicleSegment] * FUEL_MODIFIERS[fuelType];
    return Math.round(raw / 50) * 50;
  };

  const totalEstimate = SERVICE_PACKAGES.filter((p) =>
    selectedPackages.includes(p.id)
  ).reduce((sum, p) => sum + computePrice(p.basePrice), 0);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: customerName,
          phone: customerPhone,
          reg_number: regNumber || "KA01TEMP01",
          make: make || "Vehicle",
          model: carModel || vehicleSegment,
          fuel_type: fuelType,
          segment: vehicleSegment,
          odometer: Number(odometer) || 15000,
          slot_date: slotDate,
          slot_time: slotTime,
          pickup_type: pickupMode,
          selected_services:
            selectedPackages.length > 0
              ? selectedPackages
              : ["periodic-maintenance"],
          complaints,
          source: "website",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");

      setConfirmed({
        bookingCode: data.booking.booking_code,
        jobNumber: data.jobCard.job_number,
        bayNumber: data.booking.bay_number,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not complete booking."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setConfirmed(null);
    setErrorMsg(null);
    setStep(1);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[var(--rule)] bg-[var(--panel)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--rule)] px-6 py-4">
              <div>
                <h2 className="text-base font-bold">
                  {confirmed ? "Bay reservation confirmed" : "Book a workshop bay"}
                </h2>
                {!confirmed && (
                  <p className="font-mono-num text-xs text-[var(--muted)]">
                    Step {step} of 3
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Close booking drawer"
                className="rounded-md p-1.5 text-[var(--muted)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {confirmed ? (
                <div className="space-y-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Check className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">
                      Reserved in Bay {confirmed.bayNumber}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      Booking{" "}
                      <strong className="font-mono-num text-[var(--ink)]">
                        {confirmed.bookingCode}
                      </strong>{" "}
                      and Job Card{" "}
                      <strong className="font-mono-num text-[var(--ink)]">
                        {confirmed.jobNumber}
                      </strong>{" "}
                      are ready.
                    </p>
                  </div>

                  <div className="space-y-2 rounded-md border border-[var(--rule)] bg-[var(--panel)] p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[var(--muted)]">Vehicle</span>
                      <span className="font-semibold">
                        {make} {carModel || vehicleSegment} ({regNumber || "NEW"})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--muted)]">Date &amp; time</span>
                      <span className="font-mono-num font-semibold">
                        {slotDate} at {slotTime}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[var(--rule)] pt-2">
                      <span className="text-[var(--muted)]">Estimate</span>
                      <span className="font-mono-num text-sm font-bold">
                        ₹{totalEstimate.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Link
                      href={`/track/${confirmed.jobNumber}`}
                      onClick={resetAndClose}
                      className="rounded-md bg-[var(--signal)] py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--signal-hover)]"
                    >
                      Open live job tracker
                    </Link>
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="rounded-md border border-[var(--rule)] py-2 text-xs font-semibold text-[var(--ink)]"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form id="booking-form" onSubmit={handleConfirm} className="space-y-5">
                  {errorMsg && (
                    <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                      {errorMsg}
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-medium text-[var(--muted)]">
                            Body style
                          </label>
                          <select
                            value={vehicleSegment}
                            onChange={(e) =>
                              onChangeVehicle(e.target.value as VehicleSegment)
                            }
                            className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                          >
                            <option value="Hatchback">Hatchback</option>
                            <option value="Sedan">Sedan</option>
                            <option value="SUV">SUV</option>
                            <option value="EV / Hybrid">EV / Hybrid</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-[var(--muted)]">
                            Fuel type
                          </label>
                          <select
                            value={fuelType}
                            onChange={(e) =>
                              onChangeFuel(e.target.value as FuelType)
                            }
                            className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                          >
                            <option value="Petrol">Petrol</option>
                            <option value="Diesel">Diesel</option>
                            <option value="EV">EV</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-medium text-[var(--muted)]">
                            Make
                          </label>
                          <input
                            type="text"
                            value={make}
                            onChange={(e) => setMake(e.target.value)}
                            className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-[var(--muted)]">
                            Model
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Creta SX(O)"
                            value={carModel}
                            onChange={(e) => setCarModel(e.target.value)}
                            className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-medium text-[var(--muted)]">
                            Registration number
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="KA03MW4092"
                            value={regNumber}
                            onChange={(e) =>
                              setRegNumber(e.target.value.toUpperCase())
                            }
                            className="font-mono-num mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-[var(--muted)]">
                            Odometer (km)
                          </label>
                          <input
                            type="number"
                            value={odometer}
                            onChange={(e) => setOdometer(e.target.value)}
                            className="font-mono-num mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 text-xs font-medium text-[var(--muted)]">
                          Service packages
                        </div>
                        <div className="space-y-2">
                          {SERVICE_PACKAGES.map((pkg) => {
                            const checked = selectedPackages.includes(pkg.id);
                            return (
                              <button
                                key={pkg.id}
                                type="button"
                                onClick={() => onTogglePackage(pkg.id)}
                                className={`flex w-full items-center justify-between rounded-md border p-3 text-left text-sm transition-colors ${
                                  checked
                                    ? "border-[var(--ink)] bg-[var(--paper)] font-semibold"
                                    : "border-[var(--rule)] bg-[var(--panel)] hover:border-[var(--ink)]"
                                }`}
                              >
                                <span>{pkg.name}</span>
                                <span className="font-mono-num font-bold">
                                  ₹{computePrice(pkg.basePrice).toLocaleString("en-IN")}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-5">
                      <div>
                        <label className="text-xs font-medium text-[var(--muted)]">
                          Preferred date
                        </label>
                        <input
                          type="date"
                          required
                          value={slotDate}
                          onChange={(e) => setSlotDate(e.target.value)}
                          className="font-mono-num mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs font-medium text-[var(--muted)]">
                          <span>Available bay slots</span>
                          {loadingSlots && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          )}
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          {slots.map((slot) => (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={slot.isFull}
                              onClick={() => setSlotTime(slot.time)}
                              className={`rounded-md border p-2.5 text-left transition-colors ${
                                slot.isFull
                                  ? "cursor-not-allowed border-[var(--rule)] opacity-40"
                                  : slotTime === slot.time
                                  ? "border-[var(--signal)] bg-[var(--signal)]/10"
                                  : "border-[var(--rule)] bg-[var(--paper)]"
                              }`}
                            >
                              <div className="font-mono-num text-xs font-bold">
                                {slot.time}
                              </div>
                              <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                                {slot.isFull
                                  ? "Full"
                                  : `${slot.availableCount}/${slot.totalBays} bays open`}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-[var(--muted)]">
                          Handover preference
                        </label>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPickupMode("pickup")}
                            className={`rounded-md border p-3 text-left text-xs ${
                              pickupMode === "pickup"
                                ? "border-[var(--signal)] bg-[var(--signal)]/10 font-semibold"
                                : "border-[var(--rule)] bg-[var(--paper)]"
                            }`}
                          >
                            <div>Doorstep pickup</div>
                            <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                              Free within 10 km
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPickupMode("dropoff")}
                            className={`rounded-md border p-3 text-left text-xs ${
                              pickupMode === "dropoff"
                                ? "border-[var(--signal)] bg-[var(--signal)]/10 font-semibold"
                                : "border-[var(--rule)] bg-[var(--paper)]"
                            }`}
                          >
                            <div>Workshop drop-off</div>
                            <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                              Direct bay check-in
                            </div>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-medium text-[var(--muted)]">
                          Full name
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Your name"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-[var(--muted)]">
                          Mobile or WhatsApp number
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="+91 98765 43210"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="font-mono-num mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-[var(--muted)]">
                          Symptoms or notes (optional)
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Any noise, vibration, or specific request..."
                          value={complaints}
                          onChange={(e) => setComplaints(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>

            {!confirmed && (
              <div className="flex items-center justify-between border-t border-[var(--rule)] bg-[var(--paper)] px-6 py-4">
                <div>
                  <div className="text-[11px] text-[var(--muted)]">
                    Estimated total
                  </div>
                  <div className="font-mono-num text-lg font-bold">
                    ₹{totalEstimate.toLocaleString("en-IN")}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s - 1)}
                      className="rounded-md border border-[var(--rule)] bg-[var(--panel)] px-3.5 py-2 text-xs font-semibold"
                    >
                      Back
                    </button>
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s + 1)}
                      className="rounded-md bg-[var(--signal)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--signal-hover)]"
                    >
                      {step === 1 ? "Continue to slot" : "Continue to details"}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="booking-form"
                      disabled={submitting}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[var(--signal)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--signal-hover)] disabled:opacity-60"
                    >
                      {submitting && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      <span>
                        {submitting ? "Reserving bay..." : "Confirm bay booking"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
