"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wrench,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Search,
  Clock,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { JOB_STAGES, type JobCard } from "@/types/database";

export default function TrackJobPage({
  params,
}: {
  params: Promise<{ jobNumber: string }>;
}) {
  const { jobNumber } = use(params);
  const router = useRouter();
  const [query, setQuery] = useState(decodeURIComponent(jobNumber));
  const [jobCard, setJobCard] = useState<JobCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadJob = async (q: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/job-cards?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setJobCard(data.jobCard ?? null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJob(decodeURIComponent(jobNumber));
  }, [jobNumber]);

  const handleDecision = async (itemId: string, approved: boolean) => {
    if (!jobCard) return;
    setSavingId(itemId);
    const updatedItems = jobCard.line_items.map((item) =>
      item.id === itemId ? { ...item, approved } : item
    );

    try {
      const res = await fetch(`/api/job-cards/${jobCard.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ line_items: updatedItems }),
      });
      const data = await res.json();
      if (data.jobCard) setJobCard(data.jobCard);
    } finally {
      setSavingId(null);
    }
  };

  const currentStageIdx = jobCard ? JOB_STAGES.indexOf(jobCard.stage) : -1;

  return (
    <div className="bg-hud-grid min-h-screen bg-[#090B0E] px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#00D2FF]/30 bg-[#00D2FF]/10 text-[#00D2FF]">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <span className="font-display text-lg font-bold">
                AUTO<span className="text-[#00D2FF]">Care</span>
              </span>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-slate-400">
                Live Job Tracker
              </span>
            </div>
          </Link>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim()) {
                router.push(`/track/${encodeURIComponent(query.trim())}`);
              }
            }}
            className="flex items-center gap-2"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value.toUpperCase())}
                placeholder="JC-2049 or KA03MW4092"
                className="font-mono-num rounded-xl border border-white/15 bg-[#11151C] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#00D2FF] px-3.5 py-2 text-xs font-bold text-[#090B0E]"
            >
              Track
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </form>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#00D2FF]" />
            Loading live job card...
          </div>
        ) : !jobCard ? (
          <div className="rounded-2xl border border-white/10 bg-[#11151C] p-10 text-center">
            <h1 className="font-display text-xl font-bold">
              Job Card Not Found
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              No active job card matched &ldquo;{query}&rdquo;. Try{" "}
              <Link href="/track/JC-2049" className="text-[#00D2FF] underline">
                JC-2049
              </Link>{" "}
              or{" "}
              <Link href="/track/JC-2048" className="text-[#00D2FF] underline">
                JC-2048
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary Header */}
            <div className="rounded-2xl border border-white/10 bg-[#11151C] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="font-mono-num text-xs font-semibold uppercase tracking-widest text-[#00D2FF]">
                    Job Card {jobCard.job_number} • Bay {jobCard.bay_number ?? "TBD"}
                  </span>
                  <h1 className="font-display mt-1 text-2xl font-bold">
                    {jobCard.vehicle?.make} {jobCard.vehicle?.model}{" "}
                    <span className="font-mono-num text-lg text-slate-400">
                      ({jobCard.vehicle?.reg_number})
                    </span>
                  </h1>
                  <p className="mt-1 text-xs text-slate-400">
                    Customer: {jobCard.customer?.full_name} • Technician:{" "}
                    {jobCard.assigned_technician ?? "Assigned"} • Odometer:{" "}
                    <span className="font-mono-num">
                      {jobCard.odometer_in.toLocaleString("en-IN")} km
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-4 py-2.5 text-right">
                  <div className="flex items-center justify-end gap-1.5 text-[11px] text-[#00D2FF]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Est. Delivery</span>
                  </div>
                  <div className="font-mono-num mt-0.5 text-sm font-bold">
                    {jobCard.promised_delivery_at}
                  </div>
                </div>
              </div>

              {/* 7-Stage Progress Bar */}
              <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-7">
                {JOB_STAGES.map((st, idx) => {
                  const done = idx <= currentStageIdx;
                  const active = idx === currentStageIdx;
                  return (
                    <div
                      key={st}
                      className={`rounded-lg border p-2 text-[10px] leading-tight ${
                        active
                          ? "border-[#00D2FF] bg-[#00D2FF]/15 font-bold text-[#00D2FF]"
                          : done
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-white/10 bg-white/5 text-slate-500"
                      }`}
                    >
                      <span className="font-mono-num block text-[9px] opacity-75">
                        0{idx + 1}
                      </span>
                      {st}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Inspection Checklist */}
            {jobCard.inspection_checklist.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-[#11151C] p-6">
                <h2 className="font-display text-lg font-bold">
                  Digital 50-Point Inspection Findings
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {jobCard.inspection_checklist.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-white/10 bg-[#090B0E] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{item.label}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            item.status === "green"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : item.status === "amber"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-rose-500/20 text-rose-300"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-400">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Itemized Estimate & Customer Approval */}
            <div className="rounded-2xl border border-white/10 bg-[#11151C] p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold">
                    Itemized Estimate &amp; Customer Approvals
                  </h2>
                  <p className="text-xs text-slate-400">
                    Approve or decline recommended parts before workshop execution.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#00D2FF]" />
                  18% GST Included
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {jobCard.line_items.map((item) => {
                  const lineTotal = Math.round(
                    item.quantity *
                      item.unit_price *
                      (1 + (item.gst_percent || 0) / 100)
                  );
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#090B0E] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">
                            {item.title}
                          </span>
                          {item.recommended && (
                            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-[#F59E0B]">
                              Recommended Extra
                            </span>
                          )}
                        </div>
                        <div className="font-mono-num mt-1 text-xs text-slate-400">
                          Qty {item.quantity} × ₹
                          {item.unit_price.toLocaleString("en-IN")} +{" "}
                          {item.gst_percent}% GST ={" "}
                          <strong className="text-white">
                            ₹{lineTotal.toLocaleString("en-IN")}
                          </strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.approved === true ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                          </span>
                        ) : item.approved === false ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300">
                            <XCircle className="h-3.5 w-3.5" /> Declined
                          </span>
                        ) : null}

                        {item.recommended && (
                          <>
                            <button
                              type="button"
                              disabled={savingId === item.id}
                              onClick={() => handleDecision(item.id, true)}
                              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={savingId === item.id}
                              onClick={() => handleDecision(item.id, false)}
                              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/5 disabled:opacity-50"
                            >
                              Decline
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-sm text-slate-400">
                  Approved Total Payable ({jobCard.payment_status.toUpperCase()})
                </span>
                <span className="font-mono-num text-2xl font-bold text-[#00D2FF]">
                  ₹{jobCard.total_amount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

