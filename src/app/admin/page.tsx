"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wrench,
  LayoutGrid,
  List,
  Users,
  BarChart3,
  Plus,
  X,
  ExternalLink,
  Bell,
  Search,
  CheckCircle2,
  ArrowLeft,
  Shield,
  MessageCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  JOB_STAGES,
  type Customer,
  type JobCard,
  type JobStage,
  type StaffRole,
  type Vehicle,
} from "@/types/database";

interface CrmData {
  customers: Customer[];
  vehicles: Vehicle[];
  jobCards: JobCard[];
  dueReminders: { vehicle: Vehicle; customer: Customer | null }[];
  kpis: {
    vehiclesInBay: number;
    pendingApprovals: number;
    dailyRevenue: number;
    avgTurnaroundHours: number;
    repeatRate: number;
  };
}

export default function AdminPortalPage() {
  const [role, setRole] = useState<StaffRole>("owner");
  const [activeTab, setActiveTab] = useState<"kanban" | "crm" | "reminders">(
    "kanban"
  );
  const [viewMode, setViewMode] = useState<"board" | "list">("board");
  const [crmData, setCrmData] = useState<CrmData | null>(null);
  const [selectedJob, setSelectedJob] = useState<JobCard | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPassportVehicle, setSelectedPassportVehicle] =
    useState<Vehicle | null>(null);

  // New line item form state inside Job Detail modal
  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemType, setNewItemType] = useState<"part" | "labor">("part");
  const [newCheckLabel, setNewCheckLabel] = useState("");
  const [newCheckStatus, setNewCheckStatus] = useState<"green" | "amber" | "red">("amber");
  const [newCheckNote, setNewCheckNote] = useState("");

  const fetchData = async () => {
    const res = await fetch("/api/crm");
    const data = await res.json();
    setCrmData(data);
    if (selectedJob) {
      const refreshed = data.jobCards?.find(
        (j: JobCard) => j.id === selectedJob.id
      );
      if (refreshed) setSelectedJob(refreshed);
    }
  };

  useEffect(() => {
    fetchData();

    // Supabase Realtime subscription for live workshop floor updates
    try {
      const supabase = createClient();
      const channel = supabase
        .channel("workshop-floor")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "job_cards" },
          () => {
            fetchData();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch {
      return undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patchJob = async (id: string, updates: Partial<JobCard>) => {
    const res = await fetch(`/api/job-cards/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (data.jobCard) {
      setSelectedJob(data.jobCard);
      fetchData();
    }
  };

  const handleAddLineItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob || !newItemTitle || !newItemPrice) return;
    const updatedItems = [
      ...selectedJob.line_items,
      {
        id: `li-${Date.now()}`,
        title: newItemTitle,
        type: newItemType,
        quantity: 1,
        unit_price: Number(newItemPrice),
        gst_percent: 18,
        approved: null,
        recommended: true,
      },
    ];
    setNewItemTitle("");
    setNewItemPrice("");
    await patchJob(selectedJob.id, { line_items: updatedItems });
  };

  const handleAddCheckItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob || !newCheckLabel) return;
    const updatedChecklist = [
      ...selectedJob.inspection_checklist,
      {
        id: `chk-${Date.now()}`,
        label: newCheckLabel,
        status: newCheckStatus,
        note: newCheckNote || "Technician inspected.",
      },
    ];
    setNewCheckLabel("");
    setNewCheckNote("");
    await patchJob(selectedJob.id, { inspection_checklist: updatedChecklist });
  };

  const jobCards = crmData?.jobCards ?? [];
  const filteredCustomers = (crmData?.customers ?? []).filter((c) => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    const custVehicles = (crmData?.vehicles ?? []).filter(
      (v) => v.customer_id === c.id
    );
    return (
      c.full_name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      custVehicles.some((v) => v.reg_number.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-[#090B0E] text-white">
      {/* Top Admin Header */}
      <header className="border-b border-white/10 bg-[#11151C]/90 px-4 py-3.5 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#00D2FF]/30 bg-[#00D2FF]/10 text-[#00D2FF]">
                <Wrench className="h-4 w-4" />
              </div>
              <div>
                <span className="font-display text-lg font-bold">
                  AUTO<span className="text-[#00D2FF]">Care</span>
                </span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  Workshop Portal
                </span>
              </div>
            </Link>

            <div className="hidden items-center gap-1 rounded-xl border border-white/10 bg-[#090B0E] p-1 sm:flex">
              <button
                type="button"
                onClick={() => setActiveTab("kanban")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "kanban"
                    ? "bg-[#00D2FF] text-[#090B0E]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Job Cards
              </button>
              {role !== "technician" && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab("crm")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      activeTab === "crm"
                        ? "bg-[#00D2FF] text-[#090B0E]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    CRM &amp; Garage
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("reminders")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      activeTab === "reminders"
                        ? "bg-[#00D2FF] text-[#090B0E]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Reminders ({crmData?.dueReminders.length ?? 0})
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Demo RBAC Role Switcher */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#090B0E] px-2.5 py-1.5 text-xs">
              <Shield className="h-3.5 w-3.5 text-[#00D2FF]" />
              <span className="text-slate-400">Role:</span>
              <select
                value={role}
                onChange={(e) => {
                  const nextRole = e.target.value as StaffRole;
                  setRole(nextRole);
                  if (nextRole === "technician") setActiveTab("kanban");
                }}
                className="bg-transparent font-semibold text-white outline-none"
              >
                <option value="owner" className="bg-[#11151C]">
                  Workshop Owner
                </option>
                <option value="advisor" className="bg-[#11151C]">
                  Service Advisor
                </option>
                <option value="technician" className="bg-[#11151C]">
                  Technician / Mechanic
                </option>
              </select>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Website
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Owner Analytics KPIs */}
        {role === "owner" && crmData && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-white/10 bg-[#11151C] p-4">
              <div className="text-xs text-slate-400">Vehicles in Bay</div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-[#00D2FF]">
                {crmData.kpis.vehiclesInBay}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#11151C] p-4">
              <div className="text-xs text-slate-400">Pending Approvals</div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-[#F59E0B]">
                {crmData.kpis.pendingApprovals}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#11151C] p-4">
              <div className="text-xs text-slate-400">Daily Revenue</div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-emerald-400">
                ₹{crmData.kpis.dailyRevenue.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#11151C] p-4">
              <div className="text-xs text-slate-400">Avg Turnaround</div>
              <div className="font-mono-num mt-1 text-2xl font-bold">
                {crmData.kpis.avgTurnaroundHours} hrs
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#11151C] p-4">
              <div className="text-xs text-slate-400">Repeat Customer Rate</div>
              <div className="font-mono-num mt-1 text-2xl font-bold">
                {crmData.kpis.repeatRate}%
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: DIGITAL JOB CARD KANBAN / LIST */}
        {activeTab === "kanban" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold">
                  Workshop Floor Job Cards
                </h1>
                <p className="text-xs text-slate-400">
                  Click any job card to inspect, add parts/labor, or advance stage.
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#11151C] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("board")}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    viewMode === "board"
                      ? "bg-[#00D2FF] text-[#090B0E]"
                      : "text-slate-400"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" /> Kanban
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    viewMode === "list"
                      ? "bg-[#00D2FF] text-[#090B0E]"
                      : "text-slate-400"
                  }`}
                >
                  <List className="h-3.5 w-3.5" /> List
                </button>
              </div>
            </div>

            {viewMode === "board" ? (
              <div className="flex gap-4 overflow-x-auto pb-4">
                {JOB_STAGES.map((stage) => {
                  const cards = jobCards.filter((j) => j.stage === stage);
                  return (
                    <div
                      key={stage}
                      className="w-72 shrink-0 rounded-2xl border border-white/10 bg-[#11151C]/80 p-3.5"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200">
                          {stage}
                        </span>
                        <span className="font-mono-num rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#00D2FF]">
                          {cards.length}
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {cards.map((card) => (
                          <button
                            key={card.id}
                            type="button"
                            onClick={() => setSelectedJob(card)}
                            className="w-full rounded-xl border border-white/10 bg-[#090B0E] p-3 text-left transition hover:border-[#00D2FF]/50"
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-mono-num font-bold text-[#00D2FF]">
                                {card.job_number}
                              </span>
                              <span className="font-mono-num text-slate-400">
                                Bay {card.bay_number ?? "-"}
                              </span>
                            </div>
                            <div className="mt-1 text-sm font-semibold text-white">
                              {card.vehicle?.make} {card.vehicle?.model}
                            </div>
                            <div className="font-mono-num text-[11px] text-slate-400">
                              {card.vehicle?.reg_number} •{" "}
                              {card.customer?.full_name}
                            </div>
                            <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[11px]">
                              <span className="text-slate-400">
                                {card.assigned_technician ?? "Unassigned"}
                              </span>
                              <span className="font-mono-num font-bold text-white">
                                ₹{card.total_amount.toLocaleString("en-IN")}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#11151C]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-slate-400">
                    <tr>
                      <th className="p-3.5">Job #</th>
                      <th className="p-3.5">Vehicle</th>
                      <th className="p-3.5">Customer</th>
                      <th className="p-3.5">Stage</th>
                      <th className="p-3.5">Bay</th>
                      <th className="p-3.5">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {jobCards.map((card) => (
                      <tr
                        key={card.id}
                        onClick={() => setSelectedJob(card)}
                        className="cursor-pointer hover:bg-white/5"
                      >
                        <td className="font-mono-num p-3.5 font-bold text-[#00D2FF]">
                          {card.job_number}
                        </td>
                        <td className="p-3.5">
                          {card.vehicle?.make} {card.vehicle?.model} (
                          {card.vehicle?.reg_number})
                        </td>
                        <td className="p-3.5">{card.customer?.full_name}</td>
                        <td className="p-3.5">{card.stage}</td>
                        <td className="font-mono-num p-3.5">
                          Bay {card.bay_number ?? "-"}
                        </td>
                        <td className="font-mono-num p-3.5 font-bold">
                          ₹{card.total_amount.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CRM & VEHICLE SERVICE PASSPORT */}
        {activeTab === "crm" && crmData && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#00D2FF]" />
                <h1 className="font-display text-2xl font-bold">
                  CRM &amp; Vehicle Garage
                </h1>
              </div>
              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, or reg no..."
                  className="w-full rounded-xl border border-white/15 bg-[#11151C] py-2 pr-3 pl-9 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredCustomers.map((cust) => {
                const custVehicles = crmData.vehicles.filter(
                  (v) => v.customer_id === cust.id
                );
                const custJobs = crmData.jobCards.filter(
                  (j) => j.customer_id === cust.id
                );
                const lifetimeSpend = custJobs.reduce(
                  (s, j) => s + j.total_amount,
                  0
                );

                return (
                  <div
                    key={cust.id}
                    className="rounded-2xl border border-white/10 bg-[#11151C] p-5"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-display text-lg font-bold">
                          {cust.full_name}
                        </h3>
                        <p className="font-mono-num text-xs text-slate-400">
                          {cust.phone} • {cust.email}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] uppercase text-slate-400">
                          Lifetime Spend
                        </div>
                        <div className="font-mono-num text-sm font-bold text-emerald-400">
                          ₹{lifetimeSpend.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2">
                      {custVehicles.map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-[#090B0E] p-3 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-white">
                              {v.year} {v.make} {v.model}
                            </span>
                            <div className="font-mono-num text-[11px] text-slate-400">
                              {v.reg_number} • {v.fuel_type} •{" "}
                              {v.last_odometer.toLocaleString("en-IN")} km
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedPassportVehicle(v)}
                            className="rounded-lg bg-[#00D2FF]/15 px-3 py-1.5 font-semibold text-[#00D2FF] hover:bg-[#00D2FF]/25"
                          >
                            Service Passport
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: RETENTION & REMINDERS ENGINE */}
        {activeTab === "reminders" && crmData && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-[#F59E0B]" />
              <h1 className="font-display text-2xl font-bold">
                Periodic Service Due Reminders
              </h1>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {crmData.dueReminders.map(({ vehicle, customer }) => {
                const msg = encodeURIComponent(
                  `Hi ${customer?.full_name ?? "there"}, your ${vehicle.make} ${vehicle.model} (${vehicle.reg_number}) is due for its periodic service at AUTOCare. Book your preferred bay slot at http://localhost:3000!`
                );
                return (
                  <div
                    key={vehicle.id}
                    className="flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-[#11151C] p-5"
                  >
                    <div>
                      <span className="font-mono-num rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-[#F59E0B]">
                        Due since {vehicle.next_service_due_date}
                      </span>
                      <h3 className="font-display mt-2 text-lg font-bold">
                        {vehicle.make} {vehicle.model} ({vehicle.reg_number})
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Owner: {customer?.full_name} • {customer?.phone} • Last
                        Odo: {vehicle.last_odometer.toLocaleString("en-IN")} km
                      </p>
                    </div>

                    <a
                      href={`https://wa.me/?text=${msg}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500/15 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send WhatsApp Service Reminder
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* JOB CARD DETAIL MODAL */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#11151C] p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="font-mono-num text-xs font-bold text-[#00D2FF]">
                  {selectedJob.job_number} • {selectedJob.vehicle?.reg_number}
                </span>
                <h2 className="font-display text-xl font-bold">
                  {selectedJob.vehicle?.make} {selectedJob.vehicle?.model} —{" "}
                  {selectedJob.customer?.full_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="text-[11px] text-slate-400">Stage</label>
                <select
                  value={selectedJob.stage}
                  onChange={(e) =>
                    patchJob(selectedJob.id, {
                      stage: e.target.value as JobStage,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#090B0E] px-3 py-2 text-xs text-white"
                >
                  {JOB_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Technician</label>
                <input
                  type="text"
                  defaultValue={selectedJob.assigned_technician ?? ""}
                  onBlur={(e) =>
                    patchJob(selectedJob.id, {
                      assigned_technician: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#090B0E] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">
                  Customer Approval Link
                </label>
                <Link
                  href={`/track/${selectedJob.job_number}`}
                  target="_blank"
                  className="mt-1 flex items-center justify-center gap-1.5 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/10 px-3 py-2 text-xs font-semibold text-[#00D2FF]"
                >
                  <span>Open /track/{selectedJob.job_number}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Add Inspection Finding */}
            <form
              onSubmit={handleAddCheckItem}
              className="mt-5 rounded-xl border border-white/10 bg-[#090B0E] p-4"
            >
              <div className="text-xs font-bold text-[#00D2FF]">
                Add Inspection Finding
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-4">
                <input
                  type="text"
                  placeholder="Component (e.g. Air Filter)"
                  value={newCheckLabel}
                  onChange={(e) => setNewCheckLabel(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#11151C] px-2.5 py-1.5 text-xs"
                />
                <select
                  value={newCheckStatus}
                  onChange={(e) =>
                    setNewCheckStatus(
                      e.target.value as "green" | "amber" | "red"
                    )
                  }
                  className="rounded-lg border border-white/15 bg-[#11151C] px-2.5 py-1.5 text-xs"
                >
                  <option value="green">Green (Healthy)</option>
                  <option value="amber">Amber (Monitor)</option>
                  <option value="red">Red (Replace)</option>
                </select>
                <input
                  type="text"
                  placeholder="Note"
                  value={newCheckNote}
                  onChange={(e) => setNewCheckNote(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#11151C] px-2.5 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#00D2FF] px-3 py-1.5 text-xs font-bold text-[#090B0E]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </form>

            {/* Line Items & Add Part/Labor */}
            <div className="mt-5 rounded-xl border border-white/10 bg-[#090B0E] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#00D2FF]">
                  Estimate &amp; Billing Line Items (18% GST)
                </span>
                <span className="font-mono-num text-sm font-bold">
                  Total: ₹{selectedJob.total_amount.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {selectedJob.line_items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-[#11151C] px-3 py-2 text-xs"
                  >
                    <span>
                      {item.title}{" "}
                      <span className="text-slate-400">({item.type})</span>
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num">
                        ₹{item.unit_price.toLocaleString("en-IN")}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          item.approved === true
                            ? "bg-emerald-500/20 text-emerald-300"
                            : item.approved === false
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {item.approved === true
                          ? "Approved"
                          : item.approved === false
                          ? "Declined"
                          : "Pending"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddLineItem}
                className="mt-3 grid gap-2 sm:grid-cols-4"
              >
                <input
                  type="text"
                  placeholder="Part or Labor description"
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#11151C] px-2.5 py-1.5 text-xs sm:col-span-2"
                />
                <input
                  type="number"
                  placeholder="Price (₹)"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  className="font-mono-num rounded-lg border border-white/15 bg-[#11151C] px-2.5 py-1.5 text-xs"
                />
                <div className="flex gap-1.5">
                  <select
                    value={newItemType}
                    onChange={(e) =>
                      setNewItemType(e.target.value as "part" | "labor")
                    }
                    className="rounded-lg border border-white/15 bg-[#11151C] px-2 py-1.5 text-xs"
                  >
                    <option value="part">Part</option>
                    <option value="labor">Labor</option>
                  </select>
                  <button
                    type="submit"
                    className="flex-1 rounded-lg bg-[#00D2FF] px-3 py-1.5 text-xs font-bold text-[#090B0E]"
                  >
                    Add
                  </button>
                </div>
              </form>
            </div>

            {/* Payment & Delivery Settlement */}
            {role !== "technician" && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="flex items-center gap-2 text-xs">
                  <BarChart3 className="h-4 w-4 text-emerald-400" />
                  <span>
                    Payment:{" "}
                    <strong className="uppercase text-emerald-300">
                      {selectedJob.payment_status}
                    </strong>
                    {selectedJob.payment_mode
                      ? ` (${selectedJob.payment_mode})`
                      : ""}
                  </span>
                </div>
                <div className="flex gap-2">
                  {(["UPI", "Card", "Cash"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() =>
                        patchJob(selectedJob.id, {
                          payment_status: "paid",
                          payment_mode: mode,
                          stage: "Ready for Delivery / Invoiced",
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Paid ({mode})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VEHICLE SERVICE PASSPORT MODAL */}
      {selectedPassportVehicle && crmData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#11151C] p-6 text-white">
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono-num text-xs font-bold text-[#00D2FF]">
                  Vehicle Service Passport •{" "}
                  {selectedPassportVehicle.reg_number}
                </span>
                <h2 className="font-display text-xl font-bold">
                  {selectedPassportVehicle.year} {selectedPassportVehicle.make}{" "}
                  {selectedPassportVehicle.model}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPassportVehicle(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {crmData.jobCards
                .filter((j) => j.vehicle_id === selectedPassportVehicle.id)
                .map((j) => (
                  <div
                    key={j.id}
                    className="rounded-xl border border-white/10 bg-[#090B0E] p-4"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-num font-bold text-[#00D2FF]">
                        {j.job_number} • {j.stage}
                      </span>
                      <span className="font-mono-num font-bold text-emerald-400">
                        ₹{j.total_amount.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      {j.customer_complaints}
                    </p>
                    <div className="font-mono-num mt-2 text-[11px] text-slate-400">
                      Odometer: {j.odometer_in.toLocaleString("en-IN")} km •
                      Items: {j.line_items.map((l) => l.title).join(", ")}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

