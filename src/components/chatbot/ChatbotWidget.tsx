"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  MessageSquare,
  X,
  Send,
  CalendarClock,
  PhoneCall,
  Maximize2,
  Minimize2,
  Loader2,
  ExternalLink,
} from "lucide-react";
import type { ChatMessage } from "@/types/database";

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    timestamp: new Date().toISOString(),
    content:
      "Hi! I'm your AUTOCare AI Service Advisor. Ask me about car symptoms, get ballpark estimates, book a bay slot, or check live job status (e.g. type KA03MW4092 or JC-2049).",
  },
];

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [lastJobLink, setLastJobLink] = useState<string | null>(null);

  // Quick conversational booking fields
  const [bkName, setBkName] = useState("");
  const [bkPhone, setBkPhone] = useState("");
  const [bkModel, setBkModel] = useState("");
  const [bkReg, setBkReg] = useState("");
  const [bkDate, setBkDate] = useState(
    () => new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [bkTime, setBkTime] = useState("10:30 AM");
  const [suggestedService, setSuggestedService] = useState("periodic-maintenance");

  const endRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);
    scrollToBottom();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg.content, history: nextHistory }),
      });
      const data = await res.json();
      if (data.suggestedServiceId) {
        setSuggestedService(data.suggestedServiceId);
      }
      if (data.jobCard?.job_number) {
        setLastJobLink(`/track/${data.jobCard.job_number}`);
      }
      if (data.reply) {
        setMessages((prev) => [...prev, data.reply]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          timestamp: new Date().toISOString(),
          content: "Connection issue. Please try again or call +91 80 4123 9876.",
        },
      ]);
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  };

  const handleChatBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_booking",
          history: messages,
          bookingPayload: {
            full_name: bkName,
            phone: bkPhone,
            reg_number: bkReg,
            make: bkModel.split(" ")[0] || "Car",
            model: bkModel || "Standard",
            fuel_type: "Petrol",
            segment: "Sedan",
            slot_date: bkDate,
            slot_time: bkTime,
            pickup_type: "dropoff",
            selected_services: [suggestedService],
            complaints: "Booked via AI Service Advisor Chatbot",
          },
        }),
      });
      const data = await res.json();
      if (data.reply) {
        setMessages((prev) => [...prev, data.reply]);
      }
      if (data.jobCard?.job_number) {
        setLastJobLink(`/track/${data.jobCard.job_number}`);
      }
      setShowBookingForm(false);
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  };

  const handleEscalate = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "escalate",
          phone: bkPhone || null,
          vehicleReg: bkReg || null,
          history: messages,
        }),
      });
      const data = await res.json();
      if (data.reply) setMessages((prev) => [...prev, data.reply]);
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  };

  return (
    <div className="fixed right-5 bottom-5 z-50">
      {open ? (
        <div
          className={`flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#090B0E] text-white shadow-2xl transition-all ${
            expanded
              ? "h-[82vh] w-[92vw] sm:w-[460px]"
              : "h-[520px] w-[92vw] sm:w-[380px]"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#11151C] px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#00D2FF]" />
                <span className="font-display text-sm font-bold">
                  AUTOCare AI Advisor
                </span>
              </div>
              <span className="text-[10px] text-slate-400">
                Triage • Live Status • Instant Slot Booking
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                aria-label="Toggle size"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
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

          {/* Quick Action Pills */}
          <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-[#090B0E] px-3 py-2">
            <button
              type="button"
              onClick={() => sendMessage("Squealing noise when braking")}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:border-[#00D2FF]/50"
            >
              Brake Squeal?
            </button>
            <button
              type="button"
              onClick={() => sendMessage("Status KA03MW4092")}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:border-[#00D2FF]/50"
            >
              Track KA03MW4092
            </button>
            <button
              type="button"
              onClick={() => setShowBookingForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#00D2FF]/15 px-2.5 py-1 text-[11px] font-semibold text-[#00D2FF]"
            >
              <CalendarClock className="h-3 w-3" /> Book via Chat
            </button>
            <button
              type="button"
              onClick={handleEscalate}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-[#F59E0B]"
            >
              <PhoneCall className="h-3 w-3" /> Human Advisor
            </button>
          </div>

          {/* Messages or Inline Booking Form */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-[#00D2FF] font-medium text-[#090B0E]"
                      : "border border-white/10 bg-[#11151C] text-slate-200"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {lastJobLink && (
              <Link
                href={lastJobLink}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/10 px-3 py-2 text-xs font-semibold text-[#00D2FF]"
              >
                <span>Open Live Tracker ({lastJobLink})</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}

            {showBookingForm && (
              <form
                onSubmit={handleChatBooking}
                className="space-y-2.5 rounded-xl border border-[#00D2FF]/30 bg-[#11151C] p-3.5"
              >
                <div className="font-semibold text-[#00D2FF]">
                  Quick Slot Reservation
                </div>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={bkName}
                  onChange={(e) => setBkName(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#090B0E] px-2.5 py-1.5 text-xs"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone (+91...)"
                  value={bkPhone}
                  onChange={(e) => setBkPhone(e.target.value)}
                  className="font-mono-num w-full rounded-lg border border-white/15 bg-[#090B0E] px-2.5 py-1.5 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Car (e.g. Creta)"
                    value={bkModel}
                    onChange={(e) => setBkModel(e.target.value)}
                    className="rounded-lg border border-white/15 bg-[#090B0E] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Reg (KA03...)"
                    value={bkReg}
                    onChange={(e) => setBkReg(e.target.value.toUpperCase())}
                    className="font-mono-num rounded-lg border border-white/15 bg-[#090B0E] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    required
                    value={bkDate}
                    onChange={(e) => setBkDate(e.target.value)}
                    className="font-mono-num rounded-lg border border-white/15 bg-[#090B0E] px-2.5 py-1.5 text-xs"
                  />
                  <select
                    value={bkTime}
                    onChange={(e) => setBkTime(e.target.value)}
                    className="font-mono-num rounded-lg border border-white/15 bg-[#090B0E] px-2.5 py-1.5 text-xs"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:30 AM">10:30 AM</option>
                    <option value="12:00 PM">12:00 PM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:30 PM">03:30 PM</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-[#00D2FF] py-2 text-xs font-bold text-[#090B0E]"
                >
                  Confirm Chat Booking
                </button>
              </form>
            )}

            {loading && (
              <div className="flex items-center gap-2 text-slate-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#00D2FF]" />
                <span>AUTOCare Advisor is thinking...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-white/10 bg-[#11151C] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe issue, Reg No., or ask pricing..."
              className="flex-1 rounded-xl border border-white/15 bg-[#090B0E] px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#00D2FF]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#00D2FF] text-[#090B0E] transition hover:bg-[#33DCFF] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AUTOCare AI Advisor"
          className="flex h-13 w-13 items-center justify-center rounded-full bg-[#00D2FF] text-[#090B0E] shadow-[0_0_24px_rgba(0,210,255,0.45)] transition hover:scale-105 hover:bg-[#33DCFF]"
        >
          <MessageSquare className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
