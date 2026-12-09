"use client";

import { MapPin, Phone, MessageCircle, Clock, Star } from "lucide-react";
import { CUSTOMER_REVIEWS } from "@/data/workshop";

interface ReviewsAndLocationProps {
  onOpenBooking: () => void;
}

export default function ReviewsAndLocation({
  onOpenBooking,
}: ReviewsAndLocationProps) {
  return (
    <>
      <section
        id="reviews"
        className="bg-[var(--panel)] py-16 text-[var(--ink)] sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-3 border-b border-[var(--rule)] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Recent owner reviews
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Audited feedback from completed workshop job cards.
              </p>
            </div>
            <div className="font-mono-num inline-flex items-center gap-1.5 text-sm font-semibold">
              <Star className="h-4 w-4 fill-[var(--signal)] text-[var(--signal)]" />
              <span>4.9 / 5.0 across 2,140 services</span>
            </div>
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {CUSTOMER_REVIEWS.map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between border-b border-[var(--rule)] pb-6 md:border-b-0 md:pb-0"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                    <span className="font-medium text-[var(--ink)]">
                      {rev.repairTag}
                    </span>
                    <span className="font-mono-num">{rev.date}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink)]">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-5 text-xs">
                  <div className="font-semibold text-[var(--ink)]">
                    {rev.customer}
                  </div>
                  <div className="font-mono-num text-[var(--muted)]">
                    {rev.vehicle}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Single-Vendor Workshop Location */}
          <div className="mt-16 grid overflow-hidden rounded-lg border border-[var(--rule)] bg-[var(--paper)] lg:grid-cols-2">
            <div className="flex flex-col justify-between p-8 sm:p-10">
              <div>
                <h3 className="text-2xl font-bold tracking-tight">
                  AUTOCare Indiranagar Garage
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
                  All servicing, diagnostics, and detailing are performed
                  in-house at our six-bay facility—never handed off to third
                  parties.
                </p>

                <div className="mt-6 space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signal)]" />
                    <span>
                      Plot 42, 100 Feet Road, Industrial Service Enclave,
                      Bengaluru 560038
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 shrink-0 text-[var(--signal)]" />
                    <span className="font-mono-num">
                      Mon – Sun, 8:30 AM – 8:00 PM
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="rounded-md bg-[var(--signal)] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--signal-hover)]"
                >
                  Book a bay
                </button>
                <a
                  href="tel:+918041239876"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--rule)] bg-[var(--panel)] px-4 py-2.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call workshop</span>
                </a>
                <a
                  href="https://wa.me/918041239876"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--rule)] bg-[var(--panel)] px-4 py-2.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="flex min-h-[260px] flex-col items-center justify-center border-t border-[var(--rule)] bg-[var(--panel)] p-8 text-center lg:border-t-0 lg:border-l">
              <div className="font-mono-num text-sm font-semibold text-[var(--ink)]">
                12.9784° N, 77.6408° E
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Free doorstep pickup and drop within 10 km of Indiranagar
              </p>
              <a
                href="https://maps.google.com/?q=Indiranagar+Bengaluru"
                target="_blank"
                rel="noreferrer"
                className="mt-4 rounded-md border border-[var(--rule)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
              >
                Open directions in Maps
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--rule)] bg-[var(--paper)] py-8 text-xs text-[var(--muted)]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <span>
            <strong className="text-[var(--ink)]">AUTOCare</strong> —
            Single-vendor car service and diagnostics workshop.
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span>
              &ldquo;
              <a
                href="https://skfb.ly/oLwH7"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[var(--ink)]"
              >
                Ford Focus Sedan
              </a>
              &rdquo; by BHP3D is licensed under{" "}
              <a
                href="http://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[var(--ink)]"
              >
                Creative Commons Attribution
              </a>
              .
            </span>
            <span className="font-mono-num">
              © {new Date().getFullYear()} AUTOCare
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
