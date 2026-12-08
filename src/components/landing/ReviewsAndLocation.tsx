"use client";

import { MapPin, Phone, MessageCircle, Clock, Star, Navigation } from "lucide-react";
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
        className="bg-white py-20 text-slate-900 transition-colors dark:bg-[#0D1117] dark:text-white sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="font-mono-num text-xs font-bold uppercase tracking-widest text-[#0099CC] dark:text-[#00D2FF]">
                Verified Owner Feedback
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Trusted by Enthusiasts &amp; Daily Commuters
              </h2>
            </div>
            <div className="font-mono-num inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 dark:border-white/10 dark:bg-[#11151C] dark:text-slate-200">
              <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
              <span>4.9 / 5.0</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600 dark:text-slate-400">2,140+ Services</span>
            </div>
          </div>

          {/* Review Cards */}
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {CUSTOMER_REVIEWS.map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 dark:border-white/10 dark:bg-[#11151C]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]"
                        />
                      ))}
                    </div>
                    <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                      {rev.date}
                    </span>
                  </div>

                  <span className="mt-3 inline-block rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-[#00D2FF] dark:bg-[#00D2FF]/15">
                    {rev.repairTag}
                  </span>

                  <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-4 dark:border-white/10">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {rev.customer}
                  </div>
                  <div className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                    {rev.vehicle}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Single-Vendor Garage Location Card */}
          <div className="mt-14 grid overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-white lg:grid-cols-2">
            <div className="flex flex-col justify-between p-8 sm:p-10">
              <div>
                <span className="font-mono-num text-xs font-semibold uppercase tracking-widest text-[#00D2FF]">
                  Single-Vendor Flagship Workshop
                </span>
                <h3 className="font-display mt-2 text-2xl font-bold sm:text-3xl">
                  AUTOCare — Indiranagar Bay
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Every vehicle is serviced in-house at our 6-bay diagnostic
                  facility—never outsourced to third-party sub-garages.
                </p>

                <div className="mt-6 space-y-3.5 text-sm text-slate-200">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00D2FF]" />
                    <span>
                      Plot 42, 100 Feet Road, Industrial Service Enclave,
                      Bengaluru 560038
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 shrink-0 text-[#00D2FF]" />
                    <span className="font-mono-num">
                      Mon – Sun: 8:30 AM – 8:00 PM (Sunday Express Bay Open)
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="rounded-xl bg-[#00D2FF] px-5 py-3 text-sm font-bold text-[#090B0E] transition hover:bg-[#33DCFF]"
                >
                  Reserve Bay Slot
                </button>
                <a
                  href="tel:+918041239876"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  <Phone className="h-4 w-4 text-[#00D2FF]" />
                  <span>Call Workshop</span>
                </a>
                <a
                  href="https://wa.me/918041239876"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Embedded Map Placeholder */}
            <div className="bg-hud-grid relative flex min-h-[280px] flex-col items-center justify-center border-t border-white/10 bg-[#11151C] p-8 lg:border-t-0 lg:border-l">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#00D2FF]/40 bg-[#00D2FF]/15 text-[#00D2FF] shadow-[0_0_30px_rgba(0,210,255,0.3)]">
                <Navigation className="h-6 w-6" />
              </div>
              <div className="font-display mt-4 text-base font-bold text-white">
                12.9784° N, 77.6408° E
              </div>
              <p className="mt-1 text-center text-xs text-slate-400">
                10 km Free Doorstep Pickup &amp; Drop Radius Active
              </p>
              <a
                href="https://maps.google.com/?q=Indiranagar+Bengaluru"
                target="_blank"
                rel="noreferrer"
                className="mt-4 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#00D2FF] hover:bg-white/10"
              >
                Open Directions in Maps
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#090B0E] py-8 text-xs text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div>
            <span className="font-display font-bold text-white">
              AUTO<span className="text-[#00D2FF]">Care</span>
            </span>{" "}
            — Single-Vendor Precision Car Service &amp; Detailing Centre.
          </div>
          <div className="font-mono-num">
            © {new Date().getFullYear()} AUTOCare. All rights
            reserved.
          </div>
        </div>
      </footer>
    </>
  );
}

