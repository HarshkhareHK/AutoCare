"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  Check,
  Car,
  CalendarClock,
  UserCheck,
  Wrench,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ExternalLink,
} from "lucide-react";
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
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />

          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#090B0E] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <span className="font-mono-num text-[10px] font-semibold uppercase tracking-widest text-[#00D2FF]">
                  AUTOCare Bay Reservation
                </span>
                <h2 className="font-display text-lg font-bold">
                  {confirmed ? "Booking Confirmed" : `Step ${step} of 3`}
                </h2>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Close booking drawer"
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {confirmed ? (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="font-display mt-4 text-2xl font-bold text-white">
                    Slot &amp; Job Card Created!
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    Booking{" "}
                    <strong className="font-mono-num text-[#00D2FF]">
                      {confirmed.bookingCode}
                    </strong>{" "}
                    &amp; Job Card{" "}
                    <strong className="font-mono-num text-[#00D2FF]">
                      {confirmed.jobNumber}
                    </strong>{" "}
                    assigned to <strong>Bay {confirmed.bayNumber}</strong>.
                  </p>

                  <div className="mt-6 space-y-2.5 rounded-xl border border-white/10 bg-[#11151C] p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Vehicle</span>
                      <span className="font-semibold text-white">
                        {make} {carModel || vehicleSegment} ({regNumber || "NEW"})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Date &amp; Slot</span>
                      <span className="font-mono-num font-semibold text-white">
                        {slotDate} • {slotTime}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-white/10 pt-2.5">
                      <span className="text-slate-400">Estimated Total</span>
                      <span className="font-mono-num text-sm font-bold text-[#00D2FF]">
                        ₹{totalEstimate.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-2.5">
                    <Link
                      href={`/track/${confirmed.jobNumber}`}
                      onClick={resetAndClose}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00D2FF] py-3 text-sm font-bold text-[#090B0E] hover:bg-[#33DCFF]"
                    >
                      <span>Open Live Job Tracker</span>
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="w-full rounded-xl border border-white/15 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form id="booking-form" onSubmit={handleConfirm} className="space-y-6">
                  {errorMsg && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                      {errorMsg}
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#00D2FF]">
                        <Car className="h-4 w-4" />
                        <span>Vehicle &amp; Selected Services</span>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-slate-400">Segment</label>
                          <select
                            value={vehicleSegment}
                            onChange={(e) =>
                              onChangeVehicle(e.target.value as VehicleSegment)
                            }
                            className="mt-1 w-full rounded-xl border border-white/15 bg-[#11151C] px-3 py-2.5 text-sm text-white"
                          >
                            <option value="Hatchback">Hatchback</option>
                            <option value="Sedan">Sedan</option>
                            <option value="SUV">SUV</option>
                            <option value="EV / Hybrid">EV / Hybrid</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-slate-400">Fuel</label>
                          <select
                            value={fuelType}
                            onChange={(e) =>
                              onChangeFuel(e.target.value as FuelType)
                            }
                            className="mt-1 w-full rounded-xl border border-white/15 bg-[#11151C] px-3 py-2.5 text-sm text-white"
                          >
                            <option value="Petrol">Petrol</option>
                            <option value="Diesel">Diesel</option>
                            <option value="EV">EV</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-slate-400">Make &amp; Model</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Creta SX(O)"
                            value={carModel}
                            onChange={(e) => setCarModel(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-white/15 bg-[#11151C] px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-slate-400">Registration No.</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. KA03MW4092"
                            value={regNumber}
                            onChange={(e) =>
                              setRegNumber(e.target.value.toUpperCase())
                            }
                            className="font-mono-num mt-1 w-full rounded-xl border border-white/15 bg-[#11151C] px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-slate-400">Make</label>
                          <input
                            type="text"
                            value={make}
                            onChange={(e) => setMake(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-white/15 bg-[#11151C] px-3 py-2.5 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-slate-400">Odometer (km)</label>
                          <input
                            type="number"
                            value={odometer}
                            onChange={(e) => setOdometer(e.target.value)}
                            className="font-mono-num mt-1 w-full rounded-xl border border-white/15 bg-[#11151C] px-3 py-2.5 text-sm text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                          <Wrench className="h-3.5 w-3.5 text-[#00D2FF]" />
                          <span>Service Packages</span>
                        </div>
                        <div className="space-y-2">
                          {SERVICE_PACKAGES.map((pkg) => {
                            const checked = selectedPackages.includes(pkg.id);
                            return (
                              <button
                                key={pkg.id}
                                type="button"
                                onClick={() => onTogglePackage(pkg.id)}
                                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-sm transition ${
                                  checked
                                    ? "border-[#00D2FF] bg-[#00D2FF]/10"
                                    : "border-white/10 bg-[#11151C] hover:border-white/25"
                                }`}
                              >
                                <span className="font-medium">{pkg.name}</span>
                                <span className="font-mono-num font-bold text-[#00D2FF]">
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
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#00D2FF]">
                        <CalendarClock className="h-4 w-4" />
                        <span>Live Bay Slot Availability</span>
                      </div>

                      <div>
                        <label className="text-xs text-slate-400">Preferred Date</label>
                        <input
                          type="date"
                          required
                          value={slotDate}
                          onChange={(e) => setSlotDate(e.target.value)}
                          className="font-mono-num mt-1 w-full rounded-xl border border-white/15 bg-[#11151C] px-3 py-2.5 text-sm text-white"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>Select Time Slot (6 Workshop Bays)</span>
                          {loadingSlots && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#00D2FF]" />
                          )}
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          {slots.map((slot) => (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={slot.isFull}
                              onClick={() => setSlotTime(slot.time)}
                              className={`rounded-xl border p-2.5 text-left transition ${
                                slot.isFull
                                  ? "cursor-not-allowed border-white/5 bg-white/5 opacity-40"
                                  : slotTime === slot.time
                                  ? "border-[#00D2FF] bg-[#00D2FF]/15 text-[#00D2FF]"
                                  : "border-white/10 bg-[#11151C] text-slate-300"
                              }`}
                            >
                              <div className="font-mono-num text-xs font-bold">
                                {slot.time}
                              </div>
                              <div className="mt-0.5 text-[10px] text-slate-400">
                                {slot.isFull
                                  ? "Fully Booked"
                                  : `${slot.availableCount}/${slot.totalBays} bays open`}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs text-slate-400">Handover Preference</label>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPickupMode("pickup")}
                            className={`rounded-xl border p-3 text-left text-xs transition ${
                              pickupMode === "pickup"
                                ? "border-[#00D2FF] bg-[#00D2FF]/15 text-white"
                                : "border-white/10 bg-[#11151C] text-slate-400"
                            }`}
                          >
                            <div className="font-semibold">Doorstep Pickup</div>
                            <div className="mt-0.5 text-[11px] text-[#00D2FF]">
                              Free within 10 km
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPickupMode("dropoff")}
                            className={`rounded-xl border p-3 text-left text-xs transition ${
                              pickupMode === "dropoff"
                                ? "border-[#00D2FF] bg-[#00D2FF]/15 text-white"
                                : "border-white/10 bg-[#11151C] text-slate-400"
                            }`}
                          >
                            <div className="font-semibold">Workshop Drop-Off</div>
                            <div className="mt-0.5 text-[11px] text-slate-400">
                              Direct check-in
                            </div>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#00D2FF]">
                        <UserCheck className="h-4 w-4" />
                        <span>Customer Details &amp; Notes</span>
                      </div>

                      <div>
                        <label className="text-xs text-slate-400">Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Your name"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-white/15 bg-[#11151C] px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
                        />
                      </div>

                      <div>
                        <label className="text-xs text-slate-400">Mobile / WhatsApp Number</label>
                        <input
                          type="tel"
                          required
                          placeholder="+91 98765 43210"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="font-mono-num mt-1 w-full rounded-xl border border-white/15 bg-[#11151C] px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
                        />
                      </div>

                      <div>
                        <label className="text-xs text-slate-400">
                          Symptoms or Special Notes (optional)
                        </label>
                        <textarea
                          rows={2}
                          placeholder="e.g. Slight brake squeal on cold start..."
                          value={complaints}
                          onChange={(e) => setComplaints(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-white/15 bg-[#11151C] px-3 py-2 text-sm text-white placeholder:text-slate-500"
                        />
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>

            {!confirmed && (
              <div className="flex items-center justify-between border-t border-white/10 bg-[#090B0E] px-6 py-4">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    Est. Total
                  </div>
                  <div className="font-mono-num text-lg font-bold text-[#00D2FF]">
                    ₹{totalEstimate.toLocaleString("en-IN")}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s - 1)}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Back
                    </button>
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s + 1)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#00D2FF] px-5 py-2.5 text-xs font-bold text-[#090B0E] hover:bg-[#33DCFF]"
                    >
                      Continue
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="booking-form"
                      disabled={submitting}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#00D2FF] px-5 py-2.5 text-xs font-bold text-[#090B0E] hover:bg-[#33DCFF] disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Booking...
                        </>
                      ) : (
                        <>
                          Confirm Booking
                          <Check className="h-3.5 w-3.5" />
                        </>
                      )}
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
