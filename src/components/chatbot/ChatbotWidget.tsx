"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AssistantRuntimeProvider,
  ComposerPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  makeAssistantToolUI,
  useAui,
  useLocalRuntime,
  type ChatModelAdapter,
} from "@assistant-ui/react";
import {
  AssistantMessageAccumulator,
  AssistantStream,
  DataStreamDecoder,
} from "assistant-stream";
import {
  MessageSquare,
  X,
  Send,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Wrench,
  Clock,
  Loader2,
  Maximize2,
  Minimize2,
} from "lucide-react";

// ============================================================================
// 1. Generative UI Tool Cards
// ============================================================================

interface EstimatePackage {
  id: string;
  name: string;
  category: string;
  description: string;
  estimated_minutes: number;
  interval_km: number;
  estimated_price: number;
}

const ServiceEstimatesToolUI = makeAssistantToolUI<
  { segment: string; query: string },
  { segment: string; packages: EstimatePackage[] }
>({
  toolName: "get_service_estimates",
  render: ({ result }) => {
    const aui = useAui();
    if (!result) {
      return (
        <div className="my-2 flex items-center gap-2 rounded-xl border border-white/10 bg-[#11151C] p-3 text-xs text-slate-300">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#00D2FF]" />
          <span>Checking services catalog...</span>
        </div>
      );
    }

    return (
      <div className="my-2 space-y-2">
        <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#00D2FF]">
          Catalog Estimates • {result.segment}
        </div>
        {result.packages.map((pkg) => (
          <div
            key={pkg.id}
            className="rounded-xl border border-white/10 bg-[#11151C] p-3 text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-semibold text-white">{pkg.name}</span>
              <span className="font-mono-num shrink-0 font-bold text-[#00D2FF]">
                ₹{pkg.estimated_price.toLocaleString("en-IN")}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              {pkg.description}
            </p>
            <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
              <span className="font-mono-num text-[10px] text-slate-400">
                ~{pkg.estimated_minutes} mins • Every{" "}
                {pkg.interval_km.toLocaleString("en-IN")} km
              </span>
              <button
                type="button"
                onClick={() =>
                  aui.thread().append({
                    role: "user",
                    content: [
                      {
                        type: "text",
                        text: `Book a service slot for ${pkg.name}`,
                      },
                    ],
                  })
                }
                className="rounded-md bg-[#00D2FF]/15 px-2.5 py-1 text-[10px] font-semibold text-[#00D2FF] hover:bg-[#00D2FF]/25"
              >
                Book Slot
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  },
});

interface SlotItem {
  time: string;
  availableCount: number;
  totalBays: number;
  isFull: boolean;
}

const AvailableSlotsToolUI = makeAssistantToolUI<
  { slot_date: string },
  { slot_date: string; slots: SlotItem[] }
>({
  toolName: "check_available_slots",
  render: ({ result }) => {
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [reg, setReg] = useState("");
    const [makeModel, setMakeModel] = useState("");
    const [fuel, setFuel] = useState<"Petrol" | "Diesel" | "EV">("Petrol");
    const [pickupType, setPickupType] = useState<"pickup" | "dropoff">(
      "pickup"
    );
    const [submitting, setSubmitting] = useState(false);
    const [bookedResult, setBookedResult] = useState<{
      booking_code: string;
      job_number: string;
      bay_number: number;
      slot_date: string;
      slot_time: string;
      total_amount: number;
    } | null>(null);

    if (!result) {
      return (
        <div className="my-2 flex items-center gap-2 rounded-xl border border-white/10 bg-[#11151C] p-3 text-xs text-slate-300">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#00D2FF]" />
          <span>Checking live bay availability...</span>
        </div>
      );
    }

    if (bookedResult) {
      return (
        <div className="my-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-white">
          <div className="flex items-center gap-2 font-bold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>Booking Confirmed • {bookedResult.booking_code}</span>
          </div>
          <div className="font-mono-num mt-2 space-y-1 text-[11px] text-slate-300">
            <div>
              Job Card: <strong className="text-white">{bookedResult.job_number}</strong> • Bay{" "}
              {bookedResult.bay_number}
            </div>
            <div>
              {bookedResult.slot_date} at {bookedResult.slot_time}
            </div>
            <div>
              Estimate: ₹{bookedResult.total_amount.toLocaleString("en-IN")}
            </div>
          </div>
          <Link
            href={`/track/${bookedResult.job_number}`}
            className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#00D2FF] hover:underline"
          >
            <span>Track Live Job Card</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      );
    }

    const handleConfirmBooking = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedSlot) return;
      setSubmitting(true);
      try {
        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: name,
            phone,
            reg_number: reg,
            make: makeModel.split(" ")[0] || "Vehicle",
            model: makeModel || "Car",
            fuel_type: fuel,
            segment: "Sedan",
            slot_date: result.slot_date,
            slot_time: selectedSlot,
            pickup_type: pickupType,
            selected_services: ["periodic-maintenance"],
            complaints: "Booked via AI Service Advisor",
            source: "chatbot",
          }),
        });
        const data = await res.json();
        if (res.ok && data.booking && data.jobCard) {
          setBookedResult({
            booking_code: data.booking.booking_code,
            job_number: data.jobCard.job_number,
            bay_number: data.booking.bay_number,
            slot_date: data.booking.slot_date,
            slot_time: data.booking.slot_time,
            total_amount: data.jobCard.total_amount,
          });
        }
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="my-2 rounded-xl border border-white/10 bg-[#11151C] p-3 text-xs">
        <div className="font-mono-num mb-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-[#00D2FF]">
          <span>Open Bays • {result.slot_date}</span>
          <CalendarClock className="h-3.5 w-3.5" />
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {result.slots.map((s) => (
            <button
              key={s.time}
              type="button"
              disabled={s.isFull}
              onClick={() => setSelectedSlot(s.time)}
              className={`rounded-lg border px-2.5 py-1.5 text-left transition ${
                s.isFull
                  ? "cursor-not-allowed border-white/5 opacity-40"
                  : selectedSlot === s.time
                  ? "border-[#00D2FF] bg-[#00D2FF]/15 text-[#00D2FF]"
                  : "border-white/10 bg-[#090B0E] text-slate-200 hover:border-white/30"
              }`}
            >
              <div className="font-mono-num font-semibold">{s.time}</div>
              <div className="text-[10px] text-slate-400">
                {s.isFull ? "Full" : `${s.availableCount}/${s.totalBays} open`}
              </div>
            </button>
          ))}
        </div>

        {selectedSlot && (
          <form
            onSubmit={handleConfirmBooking}
            className="mt-3 space-y-2 border-t border-white/10 pt-3"
          >
            <div className="text-[11px] font-semibold text-white">
              Confirm Details for {selectedSlot}
            </div>
            <input
              type="text"
              required
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-[#090B0E] px-2.5 py-1.5 text-xs text-white"
            />
            <input
              type="tel"
              required
              placeholder="Phone (+91...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="font-mono-num w-full rounded-lg border border-white/15 bg-[#090B0E] px-2.5 py-1.5 text-xs text-white"
            />
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="text"
                required
                placeholder="Reg (KA03...)"
                value={reg}
                onChange={(e) => setReg(e.target.value.toUpperCase())}
                className="font-mono-num rounded-lg border border-white/15 bg-[#090B0E] px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                required
                placeholder="Make & Model"
                value={makeModel}
                onChange={(e) => setMakeModel(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#090B0E] px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={fuel}
                onChange={(e) =>
                  setFuel(e.target.value as "Petrol" | "Diesel" | "EV")
                }
                className="rounded-lg border border-white/15 bg-[#090B0E] px-2 py-1.5 text-xs text-white"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="EV">EV</option>
              </select>
              <select
                value={pickupType}
                onChange={(e) =>
                  setPickupType(e.target.value as "pickup" | "dropoff")
                }
                className="rounded-lg border border-white/15 bg-[#090B0E] px-2 py-1.5 text-xs text-white"
              >
                <option value="pickup">Doorstep Pickup</option>
                <option value="dropoff">Bay Drop-Off</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#00D2FF] py-2 text-xs font-bold text-[#090B0E] hover:bg-[#33DCFF] disabled:opacity-50"
            >
              {submitting ? "Reserving Bay..." : "Confirm Booking"}
            </button>
          </form>
        )}
      </div>
    );
  },
});

const BookingConfirmationToolUI = makeAssistantToolUI<
  Record<string, unknown>,
  {
    booking_code: string;
    job_number: string;
    bay_number: number;
    slot_date: string;
    slot_time: string;
    vehicle: string;
    total_amount: number;
  }
>({
  toolName: "create_service_booking",
  render: ({ result }) => {
    if (!result) return null;
    return (
      <div className="my-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-white">
        <div className="flex items-center gap-2 font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span>Booking Confirmed • {result.booking_code}</span>
        </div>
        <div className="mt-2 space-y-1 text-[11px] text-slate-200">
          <div>{result.vehicle}</div>
          <div className="font-mono-num">
            {result.slot_date} at {result.slot_time} • Bay {result.bay_number}
          </div>
          <div className="font-mono-num font-bold text-[#00D2FF]">
            Est. ₹{result.total_amount.toLocaleString("en-IN")}
          </div>
        </div>
        <Link
          href={`/track/${result.job_number}`}
          className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#00D2FF] hover:underline"
        >
          <span>Open Live Job Tracker ({result.job_number})</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    );
  },
});

const JobCardStatusToolUI = makeAssistantToolUI<
  { query: string },
  {
    found: boolean;
    query?: string;
    job_number?: string;
    reg_number?: string;
    vehicle_name?: string;
    stage?: string;
    bay_number?: number;
    assigned_technician?: string;
    promised_delivery_at?: string;
    total_amount?: number;
  }
>({
  toolName: "check_job_card_status",
  render: ({ result }) => {
    if (!result) {
      return (
        <div className="my-2 flex items-center gap-2 rounded-xl border border-white/10 bg-[#11151C] p-3 text-xs text-slate-300">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#00D2FF]" />
          <span>Looking up job card...</span>
        </div>
      );
    }
    if (!result.found) return null;

    return (
      <div className="my-2 rounded-xl border border-[#00D2FF]/35 bg-[#11151C] p-3.5 text-xs text-white">
        <div className="flex items-center justify-between">
          <span className="font-mono-num font-bold text-[#00D2FF]">
            {result.job_number} • {result.reg_number}
          </span>
          <span className="font-mono-num text-[10px] text-slate-400">
            Bay {result.bay_number ?? "-"}
          </span>
        </div>
        <div className="mt-1 font-semibold">{result.vehicle_name}</div>
        <div className="mt-2 inline-block rounded-md bg-[#00D2FF]/15 px-2.5 py-1 text-[11px] font-semibold text-[#00D2FF]">
          {result.stage}
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            ETA: {result.promised_delivery_at}
          </span>
          <span className="font-mono-num font-bold text-white">
            ₹{(result.total_amount ?? 0).toLocaleString("en-IN")}
          </span>
        </div>
        <Link
          href={`/track/${result.job_number}`}
          className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#00D2FF] hover:underline"
        >
          <span>View Inspection &amp; Approvals</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    );
  },
});

// ============================================================================
// 2. Chat Thread Content & Quick-Action Starter Chips
// ============================================================================

const STARTER_CHIPS = [
  "Get a Service Estimate",
  "Book a Service Slot",
  "Track My Car's Status",
  "Doorstep Pickup Info",
];

function AssistantMessageBubble() {
  return (
    <MessagePrimitive.Root className="flex justify-start">
      <div className="max-w-[90%] rounded-2xl border border-white/10 bg-[#11151C] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
        <MessagePrimitive.Parts
          components={{
            Text: ({ text }) => (
              <p className="whitespace-pre-line">{text}</p>
            ),
          }}
        />
      </div>
    </MessagePrimitive.Root>
  );
}

function UserMessageBubble() {
  return (
    <MessagePrimitive.Root className="flex justify-end">
      <div className="max-w-[85%] rounded-2xl bg-[#00D2FF] px-3.5 py-2 text-xs font-semibold text-[#090B0E]">
        <MessagePrimitive.Parts
          components={{
            Text: ({ text }) => <p>{text}</p>,
          }}
        />
      </div>
    </MessagePrimitive.Root>
  );
}

function AdvisorThread() {
  const aui = useAui();

  const sendChip = (prompt: string) => {
    aui.thread().append({
      role: "user",
      content: [{ type: "text", text: prompt }],
    });
  };

  return (
    <ThreadPrimitive.Root className="flex flex-1 flex-col overflow-hidden">
      <ThreadPrimitive.Viewport className="flex-1 space-y-3 overflow-y-auto p-4">
        <ThreadPrimitive.Empty>
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-[#11151C] p-3.5 text-xs leading-relaxed text-slate-200">
              <div className="flex items-center gap-2 font-semibold text-[#00D2FF]">
                <Wrench className="h-3.5 w-3.5" />
                <span>AUTOCare AI Service Advisor</span>
              </div>
              <p className="mt-1.5 text-slate-300">
                Ask about symptoms, check live bay availability, book a slot, or
                track your car using its registration or job number.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STARTER_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendChip(chip)}
                  className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-[#00D2FF]/60 hover:text-[#00D2FF]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </ThreadPrimitive.Empty>

        <ThreadPrimitive.Messages
          components={{
            UserMessage: UserMessageBubble,
            AssistantMessage: AssistantMessageBubble,
          }}
        />
      </ThreadPrimitive.Viewport>

      <ComposerPrimitive.Root className="flex items-center gap-2 border-t border-white/10 bg-[#11151C] p-3">
        <ComposerPrimitive.Input
          placeholder="Describe symptoms, Reg No., or ask pricing..."
          className="flex-1 rounded-xl border border-white/15 bg-[#090B0E] px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#00D2FF]"
        />
        <ComposerPrimitive.Send
          aria-label="Send message"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#00D2FF] text-[#090B0E] transition hover:bg-[#33DCFF] disabled:opacity-40"
        >
          <Send className="h-3.5 w-3.5" />
        </ComposerPrimitive.Send>
      </ComposerPrimitive.Root>
    </ThreadPrimitive.Root>
  );
}

// ============================================================================
// 3. Floating Widget Shell with AssistantRuntimeProvider
// ============================================================================

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const adapter = useMemo<ChatModelAdapter>(
    () => ({
      async *run({ messages, abortSignal }) {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages }),
          signal: abortSignal,
        });

        const stream = AssistantStream.fromResponse(
          res,
          new DataStreamDecoder()
        ).pipeThrough(new AssistantMessageAccumulator());
        const reader = stream.getReader();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          if (value.parts && value.parts.length > 0) {
            yield {
              content: value.parts as never,
            };
          }
        }
      },
    }),
    []
  );

  const runtime = useLocalRuntime(adapter);

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ServiceEstimatesToolUI />
      <AvailableSlotsToolUI />
      <BookingConfirmationToolUI />
      <JobCardStatusToolUI />

      {open ? (
        <div
          className={`fixed z-50 flex flex-col overflow-hidden border border-white/15 bg-[#090B0E] text-white shadow-2xl transition-all ${
            expanded
              ? "inset-x-0 bottom-0 h-[85vh] rounded-t-2xl sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[80vh] sm:w-[440px] sm:rounded-2xl"
              : "inset-x-0 bottom-0 h-[82vh] rounded-t-2xl sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[540px] sm:w-[380px] sm:rounded-2xl"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 bg-[#11151C] px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#00D2FF]" />
                <span className="text-sm font-bold">
                  AUTOCare Service Advisor
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Live Estimates • Bay Slots • Job Tracker
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                aria-label="Toggle size"
                className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white sm:block"
              >
                {expanded ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chatbot"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <AdvisorThread />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AUTOCare Service Advisor"
          className="fixed right-5 bottom-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-[#00D2FF]/40 bg-[#090B0E] text-[#00D2FF] shadow-[0_0_24px_rgba(0,210,255,0.35)] transition hover:scale-105 hover:bg-[#11151C]"
        >
          <MessageSquare className="h-5 w-5" />
        </button>
      )}
    </AssistantRuntimeProvider>
  );
}
