"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wrench,
  LogOut,
  Plus,
  Car,
  CheckCircle2,
  XCircle,
  Edit3,
  X,
  Clock,
  FileText,
  ShieldCheck,
  Sun,
  Moon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import BookingDrawer from "@/components/landing/BookingDrawer";
import type {
  Booking,
  Customer,
  FuelType,
  JobCard,
  Vehicle,
  VehicleSegment,
} from "@/types/database";

interface AccountPortalClientProps {
  userEmail: string;
  initialName: string;
  initialPhone: string;
}

const PROGRESS_LABELS = [
  "Check-In",
  "50-Point Inspection",
  "Approval",
  "Work In Progress",
  "Quality Check",
  "Ready for Delivery",
];

function stageToStepIndex(stage: string): number {
  switch (stage) {
    case "Scheduled / Expected":
    case "Check-In & Walkaround":
      return 0;
    case "Inspection & Estimate":
      return 1;
    case "Customer Approval Pending":
      return 2;
    case "Work In Progress":
      return 3;
    case "Quality Check (QC)":
      return 4;
    case "Ready for Delivery / Invoiced":
      return 5;
    default:
      return 0;
  }
}

export default function AccountPortalClient({
  userEmail,
  initialName,
  initialPhone,
}: AccountPortalClientProps) {
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [jobCards, setJobCards] = useState<JobCard[]>([]);

  // Profile inline edit
  const [editingProfile, setEditingProfile] = useState(false);
  const [profName, setProfName] = useState(initialName);
  const [profPhone, setProfPhone] = useState(initialPhone);
  const [profAddress, setProfAddress] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Add vehicle inline form
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [vReg, setVReg] = useState("");
  const [vMake, setVMake] = useState("");
  const [vModel, setVModel] = useState("");
  const [vYear, setVYear] = useState("2022");
  const [vFuel, setVFuel] = useState<FuelType>("Petrol");
  const [vSeg, setVSeg] = useState<VehicleSegment>("Sedan");
  const [vOdo, setVOdo] = useState("15000");

  // Activity tabs & modals
  const [activityTab, setActivityTab] = useState<"bookings" | "history">(
    "bookings"
  );
  const [inspectingJob, setInspectingJob] = useState<JobCard | null>(null);
  const [reschedulingBooking, setReschedulingBooking] =
    useState<Booking | null>(null);
  const [reschedDate, setReschedDate] = useState("");
  const [reschedTime, setReschedTime] = useState("10:30 AM");

  // Booking drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bookingSegment, setBookingSegment] =
    useState<VehicleSegment>("Sedan");
  const [bookingFuel, setBookingFuel] = useState<FuelType>("Petrol");
  const [selectedPackages, setSelectedPackages] = useState<string[]>([
    "periodic-maintenance",
  ]);

  // Sync theme with main website (`autocare-theme`)
  useEffect(() => {
    const saved = localStorage.getItem("autocare-theme");
    const active = saved === "dark" ? "dark" : "light";
    setTheme(active);
    document.documentElement.classList.toggle("dark", active === "dark");
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      localStorage.setItem("autocare-theme", next);
      return next;
    });
  };

  const loadPortalData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/account?email=${encodeURIComponent(
          userEmail
        )}&phone=${encodeURIComponent(initialPhone)}&name=${encodeURIComponent(
          initialName
        )}`
      );
      const data = await res.json();
      if (data.customer) {
        setCustomer(data.customer);
        setProfName(data.customer.full_name || initialName);
        setProfPhone(data.customer.phone || initialPhone);
        setProfAddress(data.customer.address || "");
      }
      setVehicles(data.vehicles ?? []);
      setBookings(data.bookings ?? []);
      setJobCards(data.jobCards ?? []);
    } finally {
      setLoading(false);
    }
  }, [userEmail, initialPhone, initialName]);

  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_profile",
          customerId: customer.id,
          updates: {
            full_name: profName,
            phone: profPhone,
            address: profAddress,
          },
        }),
      });
      const data = await res.json();
      if (data.customer) setCustomer(data.customer);
      setEditingProfile(false);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;
    const res = await fetch("/api/account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_vehicle",
        vehicle: {
          customer_id: customer.id,
          reg_number: vReg,
          make: vMake,
          model: vModel,
          year: Number(vYear) || 2022,
          fuel_type: vFuel,
          segment: vSeg,
          last_odometer: Number(vOdo) || 10000,
        },
      }),
    });
    const data = await res.json();
    if (data.vehicle) {
      setVehicles((prev) => [data.vehicle, ...prev]);
      setVReg("");
      setVMake("");
      setVModel("");
      setShowAddVehicle(false);
    }
  };

  const handleBookingUpdate = async (
    bookingId: string,
    updates: Partial<Booking>
  ) => {
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_booking",
        bookingId,
        updates,
      }),
    });
    const data = await res.json();
    if (data.booking) {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? data.booking : b))
      );
      setReschedulingBooking(null);
    }
  };

  const handleApprovalDecision = async (
    jobId: string,
    itemId: string,
    approved: boolean
  ) => {
    if (!inspectingJob) return;
    const updatedItems = inspectingJob.line_items.map((item) =>
      item.id === itemId ? { ...item, approved } : item
    );
    const res = await fetch(`/api/job-cards/${jobId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ line_items: updatedItems }),
    });
    const data = await res.json();
    if (data.jobCard) {
      setInspectingJob(data.jobCard);
      setJobCards((prev) =>
        prev.map((j) => (j.id === jobId ? data.jobCard : j))
      );
    }
  };

  const activeJob = jobCards.find(
    (j) => j.stage !== "Ready for Delivery / Invoiced"
  );
  const completedJobs = jobCards.filter(
    (j) => j.stage === "Ready for Delivery / Invoiced"
  );
  const upcomingBookings = bookings.filter((b) => b.status !== "cancelled");
  const displayName = customer?.full_name || initialName;

  const secondaryBtn =
    "rounded-md border border-slate-200 bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10";

  const inputCls =
    "mt-1 w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 dark:border-white/15 dark:bg-[#090B0E] dark:text-white";

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 transition-colors dark:bg-[#090B0E] dark:text-white">
      {/* Top Portal Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 px-4 py-3.5 backdrop-blur-xl transition-colors dark:border-white/10 dark:bg-[#0D1015]/90 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F97316]/40 bg-[#F97316]/15 text-[#F97316]">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  AUTOCare
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  / Welcome back, {displayName}
                </span>
              </div>
              <div className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                {userEmail}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className={`flex h-8 w-8 items-center justify-center ${secondaryBtn}`}
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            <Link
              href="/"
              className={`px-3 py-1.5 text-xs font-medium ${secondaryBtn}`}
            >
              ← Back to Website
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${secondaryBtn}`}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#F97316] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-orange-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Book a Bay</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {loading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-4">
              <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12161C]" />
              <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12161C]" />
            </div>
            <div className="space-y-6 lg:col-span-8">
              <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12161C]" />
              <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12161C]" />
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LEFT COLUMN (35% -> 4 cols): Profile & Digital Garage */}
            <div className="space-y-6 lg:col-span-4">
              {/* Profile Card */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#12161C] dark:shadow-none">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 dark:border-white/10">
                  <h2 className="text-sm font-bold">Customer Profile</h2>
                  <button
                    type="button"
                    onClick={() => setEditingProfile((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#F97316] hover:underline"
                  >
                    <Edit3 className="h-3 w-3" />
                    <span>{editingProfile ? "Cancel" : "Edit Details"}</span>
                  </button>
                </div>

                {editingProfile ? (
                  <form onSubmit={handleSaveProfile} className="mt-4 space-y-3">
                    <div>
                      <label className="text-[11px] text-slate-500 dark:text-slate-400">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={profName}
                        onChange={(e) => setProfName(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 dark:text-slate-400">
                        Phone
                      </label>
                      <input
                        type="tel"
                        required
                        value={profPhone}
                        onChange={(e) => setProfPhone(e.target.value)}
                        className={`font-mono-num ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 dark:text-slate-400">
                        Pickup Address
                      </label>
                      <input
                        type="text"
                        value={profAddress}
                        onChange={(e) => setProfAddress(e.target.value)}
                        placeholder="Indiranagar, Bengaluru"
                        className={inputCls}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="w-full rounded-md bg-[#F97316] py-2 text-xs font-semibold text-white hover:bg-orange-500 disabled:opacity-50"
                    >
                      {savingProfile ? "Saving..." : "Save Changes"}
                    </button>
                  </form>
                ) : (
                  <dl className="mt-4 space-y-3 text-xs">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">
                        Name
                      </dt>
                      <dd className="mt-0.5 font-semibold">{displayName}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">
                        Email
                      </dt>
                      <dd className="font-mono-num mt-0.5 text-slate-700 dark:text-slate-200">
                        {userEmail}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">
                        Phone
                      </dt>
                      <dd className="font-mono-num mt-0.5 text-slate-700 dark:text-slate-200">
                        {customer?.phone || profPhone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">
                        Address
                      </dt>
                      <dd className="mt-0.5 text-slate-600 dark:text-slate-300">
                        {customer?.address || "No pickup address saved yet"}
                      </dd>
                    </div>
                  </dl>
                )}
              </section>

              {/* My Vehicles ("Digital Garage") */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#12161C] dark:shadow-none">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <Car className="h-4 w-4 text-[#F97316]" />
                    <h2 className="text-sm font-bold">Digital Garage</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddVehicle((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold ${secondaryBtn}`}
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add Vehicle</span>
                  </button>
                </div>

                {showAddVehicle && (
                  <form
                    onSubmit={handleAddVehicle}
                    className="mt-4 space-y-2.5 rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs dark:border-white/10 dark:bg-[#090B0E]"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Reg Number (e.g. KA03MW4092)"
                      value={vReg}
                      onChange={(e) => setVReg(e.target.value.toUpperCase())}
                      className="font-mono-num w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900 dark:border-white/15 dark:bg-[#12161C] dark:text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Make (Ford)"
                        value={vMake}
                        onChange={(e) => setVMake(e.target.value)}
                        className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900 dark:border-white/15 dark:bg-[#12161C] dark:text-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Model (Focus)"
                        value={vModel}
                        onChange={(e) => setVModel(e.target.value)}
                        className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900 dark:border-white/15 dark:bg-[#12161C] dark:text-white"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        placeholder="Year"
                        value={vYear}
                        onChange={(e) => setVYear(e.target.value)}
                        className="font-mono-num rounded border border-slate-200 bg-white px-2 py-1.5 text-slate-900 dark:border-white/15 dark:bg-[#12161C] dark:text-white"
                      />
                      <select
                        value={vFuel}
                        onChange={(e) => setVFuel(e.target.value as FuelType)}
                        className="rounded border border-slate-200 bg-white px-2 py-1.5 text-slate-900 dark:border-white/15 dark:bg-[#12161C] dark:text-white"
                      >
                        <option value="Petrol">Petrol</option>
                        <option value="Diesel">Diesel</option>
                        <option value="EV">EV</option>
                      </select>
                      <select
                        value={vSeg}
                        onChange={(e) =>
                          setVSeg(e.target.value as VehicleSegment)
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-1.5 text-slate-900 dark:border-white/15 dark:bg-[#12161C] dark:text-white"
                      >
                        <option value="Hatchback">Hatch</option>
                        <option value="Sedan">Sedan</option>
                        <option value="SUV">SUV</option>
                        <option value="EV / Hybrid">EV</option>
                      </select>
                    </div>
                    <input
                      type="number"
                      placeholder="Current Odometer (km)"
                      value={vOdo}
                      onChange={(e) => setVOdo(e.target.value)}
                      className="font-mono-num w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900 dark:border-white/15 dark:bg-[#12161C] dark:text-white"
                    />
                    <button
                      type="submit"
                      className="w-full rounded bg-[#F97316] py-1.5 font-semibold text-white"
                    >
                      Save Vehicle
                    </button>
                  </form>
                )}

                {vehicles.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    No vehicles saved in your garage yet. Add your car above to
                    book service in one click.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {vehicles.map((v) => (
                      <div
                        key={v.id}
                        className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-white/10 dark:bg-[#090B0E]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono-num inline-block rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-bold text-[#F97316] dark:border-white/15 dark:bg-[#12161C]">
                              {v.reg_number}
                            </span>
                            <div className="mt-1.5 text-sm font-semibold">
                              {v.year} {v.make} {v.model}
                            </div>
                            <div className="font-mono-num mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {v.fuel_type} •{" "}
                              {v.last_odometer.toLocaleString("en-IN")} km
                            </div>
                          </div>
                          {v.next_service_due_date && (
                            <span className="font-mono-num rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                              Due {v.next_service_due_date}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setBookingSegment(v.segment);
                            setBookingFuel(v.fuel_type);
                            setDrawerOpen(true);
                          }}
                          className="mt-3 w-full rounded-md border border-slate-200 bg-white py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#F97316] hover:text-[#F97316] dark:border-white/15 dark:bg-[#12161C] dark:text-white dark:hover:border-[#F97316]"
                        >
                          Book Service
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* RIGHT COLUMN (65% -> 8 cols): Active Tracker & Activity Feed */}
            <div className="space-y-6 lg:col-span-8">
              {/* Active Job Card Live Tracker */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#12161C] dark:shadow-none">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
                  <div>
                    <h2 className="text-base font-bold">
                      Active Workshop Tracker
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Real-time bay progress and inspection approval
                    </p>
                  </div>
                  {activeJob && (
                    <span className="font-mono-num rounded-md border border-[#F97316]/40 bg-[#F97316]/15 px-3 py-1 text-xs font-bold text-[#F97316]">
                      {activeJob.job_number} • Bay {activeJob.bay_number ?? "-"}
                    </span>
                  )}
                </div>

                {!activeJob ? (
                  <div className="py-10 text-center">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      No active repairs in the bay right now.
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Ready for periodic maintenance, brake check, or detailing?
                    </p>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(true)}
                      className="mt-4 rounded-md bg-[#F97316] px-4 py-2 text-xs font-semibold text-white hover:bg-orange-500"
                    >
                      Book a Bay
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-lg font-bold">
                          {activeJob.vehicle?.make} {activeJob.vehicle?.model}{" "}
                          <span className="font-mono-num text-sm text-slate-500 dark:text-slate-400">
                            ({activeJob.vehicle?.reg_number})
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#F97316]" />
                            Promised: {activeJob.promised_delivery_at}
                          </span>
                          <span>
                            Tech: {activeJob.assigned_technician ?? "Assigned"}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setInspectingJob(activeJob)}
                        className="rounded-md bg-[#F97316] px-4 py-2 text-xs font-semibold text-white hover:bg-orange-500"
                      >
                        View Inspection &amp; Approve Estimate
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
                      {PROGRESS_LABELS.map((label, idx) => {
                        const currentIdx = stageToStepIndex(activeJob.stage);
                        const done = idx <= currentIdx;
                        const current = idx === currentIdx;
                        return (
                          <div
                            key={label}
                            className={`rounded-lg border p-2.5 text-[11px] leading-tight ${
                              current
                                ? "border-[#F97316] bg-[#F97316]/15 font-semibold text-[#F97316]"
                                : done
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                : "border-slate-200 bg-[#F8FAFC] text-slate-500 dark:border-white/10 dark:bg-[#090B0E]"
                            }`}
                          >
                            <span className="font-mono-num block text-[10px] opacity-70">
                              0{idx + 1}
                            </span>
                            {label}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>

              {/* Tabbed Activity Feed */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#12161C] dark:shadow-none">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
                  <div className="inline-flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-1 dark:border-white/10 dark:bg-[#090B0E]">
                    <button
                      type="button"
                      onClick={() => setActivityTab("bookings")}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activityTab === "bookings"
                          ? "bg-[#F97316] text-white"
                          : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      Upcoming Bookings ({upcomingBookings.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivityTab("history")}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activityTab === "history"
                          ? "bg-[#F97316] text-white"
                          : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      Service History &amp; Invoices ({completedJobs.length})
                    </button>
                  </div>
                </div>

                {activityTab === "bookings" ? (
                  upcomingBookings.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                      No upcoming bay bookings. Click &ldquo;+ Book a Bay&rdquo;
                      to reserve a time slot.
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {upcomingBookings.map((bk) => (
                        <div
                          key={bk.id}
                          className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 dark:border-white/10 dark:bg-[#090B0E] sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono-num text-xs font-bold text-[#F97316]">
                                {bk.booking_code}
                              </span>
                              <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-700 dark:bg-white/10 dark:text-slate-300">
                                {bk.pickup_type}
                              </span>
                            </div>
                            <div className="font-mono-num mt-1 text-sm font-semibold">
                              {bk.slot_date} at {bk.slot_time} • Bay{" "}
                              {bk.bay_number}
                            </div>
                            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              Services: {bk.selected_services.join(", ")}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setReschedulingBooking(bk);
                                setReschedDate(bk.slot_date);
                                setReschedTime(bk.slot_time);
                              }}
                              className={`px-3 py-1.5 text-xs font-semibold ${secondaryBtn}`}
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleBookingUpdate(bk.id, {
                                  status: "cancelled",
                                })
                              }
                              className="rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : completedJobs.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                    Completed service reports and itemized GST invoices will
                    appear here.
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {completedJobs.map((jc) => (
                      <div
                        key={jc.id}
                        className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 dark:border-white/10 dark:bg-[#090B0E] sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono-num text-xs font-bold text-emerald-600 dark:text-emerald-400">
                              {jc.job_number}
                            </span>
                            <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                              {new Date(jc.created_at).toLocaleDateString()} •{" "}
                              {jc.odometer_in.toLocaleString("en-IN")} km
                            </span>
                          </div>
                          <div className="mt-1 text-sm font-semibold">
                            {jc.vehicle?.make} {jc.vehicle?.model} (
                            {jc.vehicle?.reg_number})
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="font-mono-num text-base font-bold">
                            ₹{jc.total_amount.toLocaleString("en-IN")}
                          </span>
                          <button
                            type="button"
                            onClick={() => setInspectingJob(jc)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold ${secondaryBtn}`}
                          >
                            <FileText className="h-3.5 w-3.5 text-[#F97316]" />
                            <span>View 50-Point Report &amp; Receipt</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>

      {/* INSPECTION & ESTIMATE APPROVAL MODAL */}
      {inspectingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#12161C] dark:text-white">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4 dark:border-white/10">
              <div>
                <span className="font-mono-num text-xs font-bold text-[#F97316]">
                  {inspectingJob.job_number} •{" "}
                  {inspectingJob.vehicle?.reg_number}
                </span>
                <h3 className="mt-0.5 text-lg font-bold">
                  50-Point Inspection &amp; Itemized Estimate
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectingJob(null)}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {inspectingJob.inspection_checklist.length > 0 && (
              <div className="mt-4 space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Inspection Findings
                </div>
                {inspectingJob.inspection_checklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 text-xs dark:border-white/10 dark:bg-[#090B0E]"
                  >
                    <div>
                      <div className="font-semibold">{item.label}</div>
                      <div className="text-slate-500 dark:text-slate-400">
                        {item.note}
                      </div>
                    </div>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        item.status === "green"
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                          : item.status === "amber"
                          ? "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                          : "bg-rose-500/20 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Line Items (18% GST Included)</span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#F97316]" />
                  {inspectingJob.payment_status.toUpperCase()}
                </span>
              </div>

              {inspectingJob.line_items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs dark:border-white/10 dark:bg-[#090B0E] sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="font-semibold">{item.title}</div>
                    <div className="font-mono-num text-slate-500 dark:text-slate-400">
                      ₹{item.unit_price.toLocaleString("en-IN")} +{" "}
                      {item.gst_percent}% GST
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.approved === true ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                      </span>
                    ) : item.approved === false ? (
                      <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                        <XCircle className="h-3.5 w-3.5" /> Declined
                      </span>
                    ) : null}

                    {item.recommended && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleApprovalDecision(
                              inspectingJob.id,
                              item.id,
                              true
                            )
                          }
                          className="rounded bg-emerald-600 px-2.5 py-1 font-bold text-white hover:bg-emerald-500"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleApprovalDecision(
                              inspectingJob.id,
                              item.id,
                              false
                            )
                          }
                          className={`px-2.5 py-1 ${secondaryBtn}`}
                        >
                          Decline
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-white/10">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Total Payable
              </span>
              <span className="font-mono-num text-xl font-bold text-[#F97316]">
                ₹{inspectingJob.total_amount.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* RESCHEDULE BOOKING MODAL */}
      {reschedulingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#12161C] dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
              <h3 className="text-sm font-bold">
                Reschedule {reschedulingBooking.booking_code}
              </h3>
              <button
                type="button"
                onClick={() => setReschedulingBooking(null)}
                className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="text-slate-500 dark:text-slate-400">
                  New Date
                </label>
                <input
                  type="date"
                  value={reschedDate}
                  onChange={(e) => setReschedDate(e.target.value)}
                  className={`font-mono-num ${inputCls}`}
                />
              </div>
              <div>
                <label className="text-slate-500 dark:text-slate-400">
                  New Time Slot
                </label>
                <select
                  value={reschedTime}
                  onChange={(e) => setReschedTime(e.target.value)}
                  className={`font-mono-num ${inputCls}`}
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:30 AM">10:30 AM</option>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="03:30 PM">03:30 PM</option>
                  <option value="05:00 PM">05:00 PM</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleBookingUpdate(reschedulingBooking.id, {
                    slot_date: reschedDate,
                    slot_time: reschedTime,
                  })
                }
                className="w-full rounded-md bg-[#F97316] py-2 font-semibold text-white hover:bg-orange-500"
              >
                Confirm New Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BAY BOOKING DRAWER */}
      <BookingDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          loadPortalData();
        }}
        vehicleSegment={bookingSegment}
        fuelType={bookingFuel === "Hybrid" ? "EV" : bookingFuel}
        selectedPackages={selectedPackages}
        onChangeVehicle={setBookingSegment}
        onChangeFuel={setBookingFuel}
        onTogglePackage={(id) =>
          setSelectedPackages((prev) =>
            prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
          )
        }
      />
    </div>
  );
}
