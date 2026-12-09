"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { SAMPLE_INSPECTION_ITEMS, WORKFLOW_STEPS } from "@/data/workshop";

export default function WorkflowAndInspection() {
  const [approvedIds, setApprovedIds] = useState<string[]>(["insp-3"]);

  const toggleApprove = (id: string) => {
    setApprovedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="inspection"
      className="border-b border-[var(--rule)] bg-[var(--paper)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-xl">
          <h2 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            How a service moves through our bays
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            From booking a bay to receiving your inspection photos and
            approving work, every step stays visible.
          </p>
        </div>

        {/* 4-Step Sequential Timeline (numbered because it is a true sequence) */}
        <div className="mt-10 grid gap-6 border-t border-[var(--rule)] pt-8 md:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => (
            <div key={item.step} className="flex flex-col justify-between">
              <div>
                <div className="flex items-baseline justify-between border-b border-[var(--rule)] pb-2">
                  <span className="font-mono-num text-sm font-semibold text-[var(--signal)]">
                    {item.step}
                  </span>
                  <span className="font-mono-num text-xs text-[var(--muted)]">
                    {item.eta}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[var(--ink)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Sample Digital Inspection Sheet */}
        <div className="mt-16 rounded-lg border border-[var(--rule)] bg-[var(--panel)] p-6 sm:p-8">
          <div className="flex flex-col gap-3 border-b border-[var(--rule)] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-bold text-[var(--ink)]">
                Sample 50-point inspection sheet
              </h3>
              <p className="font-mono-num mt-0.5 text-xs text-[var(--muted)]">
                Job JC-2049 / 2021 VW Virtus GT / 42,310 km
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Healthy
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Monitor soon
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                Needs replacement
              </span>
            </div>
          </div>

          <div className="divide-y divide-[var(--rule)]">
            {SAMPLE_INSPECTION_ITEMS.map((item) => {
              const isApproved = approvedIds.includes(item.id);
              const dotColor =
                item.status === "green"
                  ? "bg-emerald-500"
                  : item.status === "amber"
                  ? "bg-amber-500"
                  : "bg-rose-500";

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                >
                  <div className="max-w-xl">
                    <div className="flex items-center gap-2.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
                      <h4 className="text-sm font-semibold text-[var(--ink)]">
                        {item.component}
                      </h4>
                      <span className="font-mono-num text-xs text-[var(--muted)]">
                        ({item.measurement})
                      </span>
                    </div>
                    <p className="mt-1 pl-5 text-xs leading-relaxed text-[var(--muted)]">
                      {item.note}
                    </p>
                  </div>

                  {item.estimatedCost ? (
                    <div className="flex items-center gap-3 pl-5 sm:pl-0">
                      <span className="font-mono-num text-sm font-semibold text-[var(--ink)]">
                        ₹{item.estimatedCost.toLocaleString("en-IN")}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleApprove(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isApproved
                            ? "bg-emerald-600 text-white"
                            : "border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]"
                        }`}
                      >
                        {isApproved && <Check className="h-3.5 w-3.5" />}
                        <span>{isApproved ? "Approved" : "Approve item"}</span>
                      </button>
                    </div>
                  ) : (
                    <span className="pl-5 text-xs font-medium text-emerald-700 dark:text-emerald-400 sm:pl-0">
                      {item.statusLabel}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
