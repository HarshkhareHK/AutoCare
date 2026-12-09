"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  List,
  Plus,
  X,
  ExternalLink,
  Search,
  CheckCircle2,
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

  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemType, setNewItemType] = useState<"part" | "labor">("part");
  const [newCheckLabel, setNewCheckLabel] = useState("");
  const [newCheckStatus, setNewCheckStatus] = useState<
    "green" | "amber" | "red"
  >("amber");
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
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Workshop Portal Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--panel)] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-tight">AUTOCare</span>
              <span className="text-xs text-[var(--muted)]">
                Workshop portal
              </span>
            </Link>

            <nav className="hidden items-center gap-1 rounded-md border border-[var(--rule)] bg-[var(--paper)] p-1 sm:flex">
              <button
                type="button"
                onClick={() => setActiveTab("kanban")}
                className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === "kanban"
                    ? "bg-[var(--ink)] text-[var(--paper)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                Job board
              </button>
              {role !== "technician" && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab("crm")}
                    className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                      activeTab === "crm"
                        ? "bg-[var(--ink)] text-[var(--paper)]"
                        : "text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    Customer garage
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("reminders")}
                    className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                      activeTab === "reminders"
                        ? "bg-[var(--ink)] text-[var(--paper)]"
                        : "text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    Service reminders ({crmData?.dueReminders.length ?? 0})
                  </button>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-md border border-[var(--rule)] bg-[var(--paper)] px-2.5 py-1.5 text-xs">
              <span className="text-[var(--muted)]">View as</span>
              <select
                value={role}
                onChange={(e) => {
                  const nextRole = e.target.value as StaffRole;
                  setRole(nextRole);
                  if (nextRole === "technician") setActiveTab("kanban");
                }}
                className="bg-transparent font-semibold text-[var(--ink)] outline-none"
              >
                <option value="owner">Workshop Owner</option>
                <option value="advisor">Service Advisor</option>
                <option value="technician">Technician</option>
              </select>
            </div>

            <Link
              href="/"
              className="rounded-md border border-[var(--rule)] bg-[var(--panel)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
            >
              Public site
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Owner Summary Ledger (Hairline-ruled strip) */}
        {role === "owner" && crmData && (
          <dl className="grid divide-y divide-[var(--rule)] rounded-lg border border-[var(--rule)] bg-[var(--panel)] sm:grid-cols-5 sm:divide-x sm:divide-y-0">
            <div className="p-4">
              <dt className="text-xs text-[var(--muted)]">Vehicles in bay</dt>
              <dd className="font-mono-num mt-1 text-2xl font-bold">
                {crmData.kpis.vehiclesInBay}
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-xs text-[var(--muted)]">
                Pending approvals
              </dt>
              <dd className="font-mono-num mt-1 text-2xl font-bold text-[var(--signal)]">
                {crmData.kpis.pendingApprovals}
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-xs text-[var(--muted)]">Daily revenue</dt>
              <dd className="font-mono-num mt-1 text-2xl font-bold">
                ₹{crmData.kpis.dailyRevenue.toLocaleString("en-IN")}
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-xs text-[var(--muted)]">Avg turnaround</dt>
              <dd className="font-mono-num mt-1 text-2xl font-bold">
                {crmData.kpis.avgTurnaroundHours} hrs
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-xs text-[var(--muted)]">Repeat rate</dt>
              <dd className="font-mono-num mt-1 text-2xl font-bold">
                {crmData.kpis.repeatRate}%
              </dd>
            </div>
          </dl>
        )}

        {/* TAB 1: DIGITAL JOB CARD KANBAN / LIST */}
        {activeTab === "kanban" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold">Workshop floor job cards</h1>
                <p className="text-xs text-[var(--muted)]">
                  Select a job card to update its stage, record inspection
                  notes, or add estimate items.
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-md border border-[var(--rule)] bg-[var(--panel)] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("board")}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-semibold ${
                    viewMode === "board"
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "text-[var(--muted)]"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" /> Board
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-semibold ${
                    viewMode === "list"
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "text-[var(--muted)]"
                  }`}
                >
                  <List className="h-3.5 w-3.5" /> List
                </button>
              </div>
            </div>

            {viewMode === "board" ? (
              <div className="flex gap-3 overflow-x-auto pb-4">
                {JOB_STAGES.map((stage) => {
                  const cards = jobCards.filter((j) => j.stage === stage);
                  return (
                    <div
                      key={stage}
                      className="w-72 shrink-0 rounded-lg border border-[var(--rule)] bg-[var(--panel)] p-3"
                    >
                      <div className="mb-3 flex items-center justify-between border-b border-[var(--rule)] pb-2">
                        <span className="text-xs font-semibold text-[var(--ink)]">
                          {stage}
                        </span>
                        <span className="font-mono-num text-xs font-bold text-[var(--muted)]">
                          {cards.length}
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {cards.map((card) => (
                          <button
                            key={card.id}
                            type="button"
                            onClick={() => setSelectedJob(card)}
                            className="w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] p-3 text-left transition-colors hover:border-[var(--ink)]"
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-mono-num font-bold text-[var(--signal)]">
                                {card.job_number}
                              </span>
                              <span className="font-mono-num text-[var(--muted)]">
                                Bay {card.bay_number ?? "-"}
                              </span>
                            </div>
                            <div className="mt-1 text-sm font-semibold">
                              {card.vehicle?.make} {card.vehicle?.model}
                            </div>
                            <div className="font-mono-num text-[11px] text-[var(--muted)]">
                              {card.vehicle?.reg_number} /{" "}
                              {card.customer?.full_name}
                            </div>
                            <div className="mt-2.5 flex items-center justify-between border-t border-[var(--rule)] pt-2 text-[11px]">
                              <span className="text-[var(--muted)]">
                                {card.assigned_technician ?? "Unassigned"}
                              </span>
                              <span className="font-mono-num font-bold">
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
              <div className="overflow-x-auto rounded-lg border border-[var(--rule)] bg-[var(--panel)]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--rule)] text-[var(--muted)]">
                    <tr>
                      <th className="p-3.5 font-medium">Job</th>
                      <th className="p-3.5 font-medium">Vehicle</th>
                      <th className="p-3.5 font-medium">Customer</th>
                      <th className="p-3.5 font-medium">Stage</th>
                      <th className="p-3.5 font-medium">Bay</th>
                      <th className="p-3.5 font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--rule)]">
                    {jobCards.map((card) => (
                      <tr
                        key={card.id}
                        onClick={() => setSelectedJob(card)}
                        className="cursor-pointer hover:bg-[var(--paper)]"
                      >
                        <td className="font-mono-num p-3.5 font-bold text-[var(--signal)]">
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
              <h1 className="text-xl font-bold">Customer garage</h1>
              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, or reg number..."
                  className="w-full rounded-md border border-[var(--rule)] bg-[var(--panel)] py-2 pr-3 pl-9 text-sm"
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
                    className="rounded-lg border border-[var(--rule)] bg-[var(--panel)] p-5"
                  >
                    <div className="flex items-start justify-between border-b border-[var(--rule)] pb-3">
                      <div>
                        <h3 className="text-base font-bold">{cust.full_name}</h3>
                        <p className="font-mono-num text-xs text-[var(--muted)]">
                          {cust.phone}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-[var(--muted)]">
                          Lifetime spend
                        </div>
                        <div className="font-mono-num text-sm font-bold">
                          ₹{lifetimeSpend.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2">
                      {custVehicles.map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between rounded-md border border-[var(--rule)] bg-[var(--paper)] p-3 text-xs"
                        >
                          <div>
                            <span className="font-semibold">
                              {v.year} {v.make} {v.model}
                            </span>
                            <div className="font-mono-num text-[11px] text-[var(--muted)]">
                              {v.reg_number} / {v.fuel_type} /{" "}
                              {v.last_odometer.toLocaleString("en-IN")} km
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedPassportVehicle(v)}
                            className="rounded border border-[var(--rule)] bg-[var(--panel)] px-2.5 py-1 font-semibold hover:border-[var(--ink)]"
                          >
                            Service passport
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

        {/* TAB 3: RETENTION & REMINDERS */}
        {activeTab === "reminders" && crmData && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Service due reminders</h1>
            <div className="grid gap-4 md:grid-cols-2">
              {crmData.dueReminders.map(({ vehicle, customer }) => {
                const msg = encodeURIComponent(
                  `Hi ${customer?.full_name ?? "there"}, your ${vehicle.make} ${vehicle.model} (${vehicle.reg_number}) is due for periodic service at AUTOCare.`
                );
                return (
                  <div
                    key={vehicle.id}
                    className="flex flex-col justify-between rounded-lg border border-[var(--rule)] bg-[var(--panel)] p-5"
                  >
                    <div>
                      <span className="font-mono-num text-xs font-semibold text-[var(--signal)]">
                        Due since {vehicle.next_service_due_date}
                      </span>
                      <h3 className="mt-1 text-base font-bold">
                        {vehicle.make} {vehicle.model} ({vehicle.reg_number})
                      </h3>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {customer?.full_name} / {customer?.phone} /{" "}
                        {vehicle.last_odometer.toLocaleString("en-IN")} km
                      </p>
                    </div>

                    <a
                      href={`https://wa.me/?text=${msg}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center justify-center gap-2 rounded-md border border-[var(--rule)] bg-[var(--paper)] py-2 text-xs font-semibold hover:border-[var(--ink)]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Send WhatsApp reminder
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[var(--rule)] bg-[var(--panel)] p-6 text-[var(--ink)] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--rule)] pb-4">
              <div>
                <span className="font-mono-num text-xs font-bold text-[var(--signal)]">
                  {selectedJob.job_number} / {selectedJob.vehicle?.reg_number}
                </span>
                <h2 className="text-xl font-bold">
                  {selectedJob.vehicle?.make} {selectedJob.vehicle?.model} —{" "}
                  {selectedJob.customer?.full_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="rounded-md p-1.5 text-[var(--muted)] hover:bg-[var(--paper)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Stage
                </label>
                <select
                  value={selectedJob.stage}
                  onChange={(e) =>
                    patchJob(selectedJob.id, {
                      stage: e.target.value as JobStage,
                    })
                  }
                  className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-xs"
                >
                  {JOB_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Assigned technician
                </label>
                <input
                  type="text"
                  defaultValue={selectedJob.assigned_technician ?? ""}
                  onBlur={(e) =>
                    patchJob(selectedJob.id, {
                      assigned_technician: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Customer approval link
                </label>
                <Link
                  href={`/track/${selectedJob.job_number}`}
                  target="_blank"
                  className="mt-1 flex items-center justify-center gap-1.5 rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-xs font-semibold hover:border-[var(--ink)]"
                >
                  <span>Open /track/{selectedJob.job_number}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <form
              onSubmit={handleAddCheckItem}
              className="mt-5 rounded-md border border-[var(--rule)] bg-[var(--paper)] p-4"
            >
              <div className="text-xs font-semibold">Add inspection finding</div>
              <div className="mt-2 grid gap-2 sm:grid-cols-4">
                <input
                  type="text"
                  placeholder="Component (e.g. Air filter)"
                  value={newCheckLabel}
                  onChange={(e) => setNewCheckLabel(e.target.value)}
                  className="rounded border border-[var(--rule)] bg-[var(--panel)] px-2.5 py-1.5 text-xs"
                />
                <select
                  value={newCheckStatus}
                  onChange={(e) =>
                    setNewCheckStatus(
                      e.target.value as "green" | "amber" | "red"
                    )
                  }
                  className="rounded border border-[var(--rule)] bg-[var(--panel)] px-2.5 py-1.5 text-xs"
                >
                  <option value="green">Healthy</option>
                  <option value="amber">Monitor soon</option>
                  <option value="red">Needs replacement</option>
                </select>
                <input
                  type="text"
                  placeholder="Observation note"
                  value={newCheckNote}
                  onChange={(e) => setNewCheckNote(e.target.value)}
                  className="rounded border border-[var(--rule)] bg-[var(--panel)] px-2.5 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 rounded bg-[var(--ink)] px-3 py-1.5 text-xs font-semibold text-[var(--paper)]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add finding
                </button>
              </div>
            </form>

            <div className="mt-5 rounded-md border border-[var(--rule)] bg-[var(--paper)] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">
                  Estimate line items (18% GST)
                </span>
                <span className="font-mono-num text-sm font-bold">
                  Total: ₹{selectedJob.total_amount.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {selectedJob.line_items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded border border-[var(--rule)] bg-[var(--panel)] px-3 py-2 text-xs"
                  >
                    <span>
                      {item.title}{" "}
                      <span className="text-[var(--muted)]">({item.type})</span>
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num">
                        ₹{item.unit_price.toLocaleString("en-IN")}
                      </span>
                      <span className="font-semibold text-[var(--muted)]">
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
                  placeholder="Part or labor description"
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  className="rounded border border-[var(--rule)] bg-[var(--panel)] px-2.5 py-1.5 text-xs sm:col-span-2"
                />
                <input
                  type="number"
                  placeholder="Price (₹)"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  className="font-mono-num rounded border border-[var(--rule)] bg-[var(--panel)] px-2.5 py-1.5 text-xs"
                />
                <div className="flex gap-1.5">
                  <select
                    value={newItemType}
                    onChange={(e) =>
                      setNewItemType(e.target.value as "part" | "labor")
                    }
                    className="rounded border border-[var(--rule)] bg-[var(--panel)] px-2 py-1.5 text-xs"
                  >
                    <option value="part">Part</option>
                    <option value="labor">Labor</option>
                  </select>
                  <button
                    type="submit"
                    className="flex-1 rounded bg-[var(--signal)] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
              </form>
            </div>

            {role !== "technician" && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-4">
                <div className="text-xs">
                  Payment status:{" "}
                  <strong className="uppercase">
                    {selectedJob.payment_status}
                  </strong>
                  {selectedJob.payment_mode
                    ? ` (${selectedJob.payment_mode})`
                    : ""}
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
                      className="inline-flex items-center gap-1 rounded border border-[var(--rule)] bg-[var(--paper)] px-3 py-1.5 text-xs font-semibold hover:border-emerald-600 hover:text-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark paid ({mode})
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[var(--rule)] bg-[var(--panel)] p-6 text-[var(--ink)]">
            <div className="flex items-start justify-between border-b border-[var(--rule)] pb-4">
              <div>
                <span className="font-mono-num text-xs font-bold text-[var(--signal)]">
                  {selectedPassportVehicle.reg_number}
                </span>
                <h2 className="text-xl font-bold">
                  {selectedPassportVehicle.year} {selectedPassportVehicle.make}{" "}
                  {selectedPassportVehicle.model}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPassportVehicle(null)}
                className="rounded-md p-1.5 text-[var(--muted)] hover:bg-[var(--paper)]"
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
                    className="rounded-md border border-[var(--rule)] bg-[var(--paper)] p-4"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-num font-bold text-[var(--signal)]">
                        {j.job_number} — {j.stage}
                      </span>
                      <span className="font-mono-num font-bold">
                        ₹{j.total_amount.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs">{j.customer_complaints}</p>
                    <div className="font-mono-num mt-2 text-[11px] text-[var(--muted)]">
                      Odometer: {j.odometer_in.toLocaleString("en-IN")} km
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
